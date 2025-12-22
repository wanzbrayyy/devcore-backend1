const Post = require('../models/post');
const Story = require('../models/story');
const User = require('../models/user');

// --- FEED ---
exports.createPost = async (req, res) => {
    try {
        let mediaUrl = '';
        if(req.file && req.file.path) mediaUrl = req.file.path;
        
        let type = req.body.mediaType || 'image';
        if (req.file && req.file.mimetype.startsWith('video')) type = 'video';

        const post = await Post.create({
            author: req.user._id,
            caption: req.body.caption,
            mediaUrl,
            mediaType: type
        });
        res.json({ success: true, message: "Node Broadcasted", post });
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getFeed = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate('author', 'username avatarUrl role badges')
            // FIX: Tambahkan 'role' di populate comments.user agar badge muncul
            .populate('comments.user', 'username avatarUrl role') 
            .limit(50);
        res.json(posts);
    } catch (e) { res.json([]); }
};

exports.getUserPosts = async (req, res) => {
    try {
        const posts = await Post.find({ author: req.params.userId }).sort({ createdAt: -1 });
        res.json(posts);
    } catch (e) { res.json([]); }
};

// DELETE POST
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if(!post) return res.status(404).json({ message: "Not found" });
        
        // Cek Owner atau Admin
        if(post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Unauthorized" });
        }
        
        await Post.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Signal Terminated (Deleted)" });
    } catch(e) { res.status(500).json({ error: "Failed" }); }
};

exports.toggleUpvote = async (req, res) => {
    try {
        const post = await Post.findById(req.body.postId);
        const idx = post.likes.indexOf(req.user._id);
        if(idx === -1) post.likes.push(req.user._id);
        else post.likes.splice(idx, 1);
        await post.save();
        res.json({ success: true, likes: post.likes.length });
    } catch(e) { res.status(500).json({ error: "Failed" }); }
};

// FIX INJECT (COMMENT)
exports.injectComment = async (req, res) => {
    try {
        const post = await Post.findById(req.body.postId);
        if(!post) return res.status(404).json({error: "Post not found"});

        post.comments.push({ 
            user: req.user._id, 
            text: req.body.text,
            timestamp: new Date()
        });
        await post.save();
        
        // Populate lagi agar return data lengkap dengan role
        const populatedPost = await Post.findById(post._id).populate('comments.user', 'username avatarUrl role');
        const newComment = populatedPost.comments[populatedPost.comments.length - 1];

        res.json({ success: true, comment: newComment });
    } catch(e) { res.status(500).json({ error: e.message }); }
};

// --- STORY ---
exports.createStory = async (req, res) => {
    try {
        if(!req.file) return res.status(400).json({ message: "Media required" });
        
        let type = req.body.mediaType || 'image';
        if (req.file.mimetype.startsWith('video')) type = 'video';

        await Story.create({
            author: req.user._id,
            mediaUrl: req.file.path,
            mediaType: type
        });
        res.json({ success: true, message: "Ephemeral Log Created" });
    } catch(e) { res.status(500).json({ error: e.message }); }
};

exports.getStories = async (req, res) => {
    try {
        const stories = await Story.find({ 
            createdAt: { $gt: new Date(Date.now() - 24*60*60*1000) } 
        })
        .populate('author', 'username avatarUrl role')
        .sort({ createdAt: -1 });
        res.json(stories);
    } catch(e) { res.json([]); }
};

exports.deleteStory = async (req, res) => {
    try {
        const story = await Story.findById(req.params.id);
        if(!story) return res.status(404).json({ message: "Not found" });

        if(story.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Unauthorized" });
        }
        
        await Story.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Story Purged" });
    } catch(e) { res.status(500).json({ error: "Failed" }); }
};

// --- NETWORK ---
exports.toggleConnect = async (req, res) => {
    try {
        const targetId = req.body.targetId;
        if(targetId == req.user._id) return res.status(400).json({ message: "Cannot connect self" });

        const me = await User.findById(req.user._id);
        const target = await User.findById(targetId);

        const isFollowing = me.following.includes(targetId);

        if(isFollowing) {
            me.following = me.following.filter(id => id.toString() !== targetId);
            target.followers = target.followers.filter(id => id.toString() !== me._id.toString());
        } else {
            me.following.push(targetId);
            target.followers.push(me._id);
        }

        await me.save();
        await target.save();
        
        res.json({ 
            success: true, 
            isConnected: !isFollowing,
            followerCount: target.followers.length 
        });
    } catch(e) { res.status(500).json({ error: "Connection Error" }); }
};

const Clan = require('../models/clan');
const User = require('../models/user');
const ClanMessage = require('../models/clanMessage');

// CREATE CLAN (GRATIS & AUTO AVATAR)
exports.createClan = async (req, res) => {
    const { name, description } = req.body;
    
    if (req.user.clan) {
        return res.status(400).json({ message: "You are already in a squad." });
    }

    try {
        const exists = await Clan.findOne({ name });
        if (exists) return res.status(400).json({ message: "Squad name taken." });

        // Auto Generate Clan Logo (Identicon style)
        const avatarUrl = `https://api.dicebear.com/7.x/identicon/svg?seed=${name}`;

        const clan = await Clan.create({
            name, 
            description: description || "We are legion.", 
            leader: req.user._id, 
            members: [req.user._id],
            avatarUrl: avatarUrl
        });
        
        req.user.clan = clan._id;
        await req.user.save();
        
        res.json({ success: true, message: "Squad Established!", clan });
    } catch (e) { 
        res.status(500).json({ message: "System Error" }); 
    }
};

// JOIN CLAN
exports.joinClan = async (req, res) => {
    const { clanId } = req.body;
    if (req.user.clan) return res.status(400).json({ message: "Leave current squad first." });

    try {
        const clan = await Clan.findById(clanId);
        if(!clan) return res.status(404).json({ message: "Squad not found." });
        
        if (clan.members.includes(req.user._id)) return res.status(400).json({ message: "Already joined." });

        clan.members.push(req.user._id);
        clan.totalTokens += (req.user.tokenUsage || 0);
        await clan.save();

        req.user.clan = clan._id;
        await req.user.save();
        
        res.json({ success: true, message: `Joined ${clan.name}` });
    } catch(e) { res.status(500).json({ message: "Failed to join." }); }
};

// LEAVE CLAN
exports.leaveClan = async (req, res) => {
    if (!req.user.clan) return res.status(400).json({ message: "No clan." });
    
    try {
        const clan = await Clan.findById(req.user.clan);
        if(!clan) {
            req.user.clan = null;
            await req.user.save();
            return res.json({ success: true, message: "Left clan." });
        }

        if (clan.leader.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: "Leader cannot leave. Disband instead." });
        }

        clan.members = clan.members.filter(m => m.toString() !== req.user._id.toString());
        await clan.save();

        req.user.clan = null;
        await req.user.save();

        res.json({ success: true, message: "Left squad." });
    } catch (e) { res.status(500).json({ message: "Error leaving." }); }
};

// UPDATE CLAN (LOGO & DESC)
exports.updateClan = async (req, res) => {
    const { description } = req.body;
    if(!req.user.clan) return res.status(400).json({ message: "No Clan" });
    
    try {
        const clan = await Clan.findById(req.user.clan);
        if(clan.leader.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Leader only." });
        }

        if(description) clan.description = description;
        if(req.file) {
            const baseUrl = `${req.protocol}://${req.get('host')}`;
            clan.avatarUrl = `${baseUrl}/uploads/clans/${req.file.filename}`;
        }

        await clan.save();
        res.json({ success: true, message: "Squad Updated", clan });
    } catch (e) { res.status(500).json({ message: "Update failed" }); }
};

exports.getMyClan = async (req, res) => {
    if(!req.user.clan) return res.json(null);
    try {
        const clan = await Clan.findById(req.user.clan)
            .populate('members', 'username role tokenUsage avatarUrl');
        res.json(clan);
    } catch (e) { res.json(null); }
};

exports.listClans = async (req, res) => {
    try {
        // Return avatarUrl agar bisa ditampilkan di list
        const clans = await Clan.find()
            .sort({ totalTokens: -1, wins: -1 })
            .limit(50)
            .select('name description avatarUrl members hp wins totalTokens');
        res.json(clans);
    } catch (e) { res.json([]); }
};

exports.getMessages = async (req, res) => {
    if(!req.user.clan) return res.status(403).json([]);
    const msgs = await ClanMessage.find({ clan: req.user.clan }).sort({ createdAt: -1 }).limit(50);
    res.json(msgs.reverse());
};

exports.sendMessage = async (req, res) => {
    if(!req.user.clan) return res.status(403).json({message:"No Clan"});
    await ClanMessage.create({
        clan: req.user.clan, user: req.user._id, username: req.user.username,
        role: req.user.role, content: req.body.content
    });
    res.json({ success: true });
};

exports.attackClan = async (req, res) => {
    if(!req.user.clan) return res.status(400).json({ message: "No Squad." });
    const { targetClanId } = req.body;
    
    if(targetClanId == req.user.clan) return res.status(400).json({ message: "Friendly fire!" });

    try {
        const target = await Clan.findById(targetClanId);
        const myClan = await Clan.findById(req.user.clan);
        
        if(!target) return res.status(404).json({ message: "Target lost." });

        const dmg = Math.floor(Math.random() * 40) + 10;
        target.hp = Math.max(0, target.hp - dmg);

        let msg = `HIT! -${dmg} HP`;
        let loot = 0;

        if(target.hp <= 0) {
            target.hp = 1000; // Reset musuh
            myClan.wins += 1;
            loot = 250;
            myClan.totalTokens += loot;
            msg = `DESTROYED ${target.name}! Looted ${loot} Tokens!`;
            await myClan.save();
        }

        await target.save();
        res.json({ success: true, message: msg, damage: dmg, loot, newHp: target.hp });
    } catch(e) { res.status(500).json({ message: "Attack failed." }); }
};

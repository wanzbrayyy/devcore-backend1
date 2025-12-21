const Bounty = require('../models/bounty');
const User = require('../models/user');
const Notification = require('../models/notification');

// 1. CREATE BOUNTY
exports.createBounty = async (req, res) => {
    const { description, reward } = req.body;
    const coins = parseInt(reward);

    if (req.user.coins < coins) return res.status(400).json({ message: "Insufficient Coins" });

    try {
        // Potong Koin Creator (Escrow)
        req.user.coins -= coins;
        await req.user.save();

        let imageUrl = '';
        if(req.file && req.file.path) imageUrl = req.file.path;

        const bounty = await Bounty.create({
            creator: req.user._id,
            description,
            reward: coins,
            imageUrl
        });

        res.json({ success: true, message: "Bounty Posted!", bounty });
    } catch (e) { res.status(500).json({ message: "Error creating bounty" }); }
};

// 2. GET BOUNTIES
exports.getBounties = async (req, res) => {
    try {
        const bounties = await Bounty.find()
            .sort({ createdAt: -1 })
            .populate('creator', 'username avatarUrl badges role')
            .limit(50);
        res.json(bounties);
    } catch (e) { res.json([]); }
};

// 3. GET SINGLE BOUNTY
exports.getBountyDetail = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id)
            .populate('creator', 'username avatarUrl')
            .populate('solutions.solver', 'username avatarUrl');
        
        if (!bounty) return res.status(404).json({ message: "Not found" });
        res.json(bounty);
    } catch (e) { res.status(404).json({ message: "Not found" }); }
};

// 4. SUBMIT SOLUTION
exports.submitSolution = async (req, res) => {
    const { bountyId, solutionText } = req.body;
    try {
        const bounty = await Bounty.findById(bountyId);
        if(!bounty) return res.status(404).json({ message: "Bounty not found" });
        if(bounty.status === 'SOLVED') return res.status(400).json({ message: "Bounty already solved" });
        if(bounty.creator.toString() === req.user._id.toString()) return res.status(400).json({ message: "Cannot solve own bounty" });

        bounty.solutions.push({
            solver: req.user._id,
            solutionText
        });
        await bounty.save();

        // Notify Creator
        await Notification.create({
            user: bounty.creator,
            message: `New solution submitted for your bounty: "${bounty.description.substring(0, 20)}..."`,
            type: 'info'
        });

        res.json({ success: true, message: "Solution Submitted" });
    } catch (e) { res.status(500).json({ message: "Error" }); }
};

// 5. ACCEPT SOLUTION (P2P TRANSFER)
exports.acceptSolution = async (req, res) => {
    const { bountyId, solutionId } = req.body;
    try {
        const bounty = await Bounty.findById(bountyId);
        if(bounty.creator.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not your bounty" });
        if(bounty.status === 'SOLVED') return res.status(400).json({ message: "Already solved" });

        const solution = bounty.solutions.id(solutionId);
        if(!solution) return res.status(404).json({ message: "Solution not found" });

        // Mark as Accepted & Solved
        solution.isAccepted = true;
        bounty.status = 'SOLVED';
        await bounty.save();

        // Transfer Coin ke Solver
        const solver = await User.findById(solution.solver);
        solver.coins += bounty.reward;
        await solver.save();

        // Notify Solver
        await Notification.create({
            user: solver._id,
            message: `BOUNTY ACCEPTED! You received ${bounty.reward} Coins.`,
            type: 'success'
        });

        res.json({ success: true, message: "Solution Accepted! Coins Transferred." });
    } catch (e) { res.status(500).json({ message: "Error" }); }
};

// 6. DELETE BOUNTY (REFUND SYSTEM)
exports.deleteBounty = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id);
        if(!bounty) return res.status(404).json({ message: "Not found" });
        
        // Cek Owner
        if(bounty.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Unauthorized" });
        }

        // Jika belum solved, kembalikan koin ke creator (Refund)
        if(bounty.status === 'OPEN') {
            const creator = await User.findById(bounty.creator);
            creator.coins += bounty.reward;
            await creator.save();
        }

        await Bounty.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Bounty Deleted & Coins Refunded" });
    } catch (e) {
        res.status(500).json({ message: "Delete failed" });
    }
};

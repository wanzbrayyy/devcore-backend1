const MarketItem = require('../models/marketItem');
const User = require('../models/user');

exports.seedItems = async (req, res) => {
    await MarketItem.deleteMany({});
    
    const items = [
        { name: "Badge: VETERAN", type: "badge", price: 500, data: "VETERAN", icon: "medal" },
        { name: "Badge: ELITE", type: "badge", price: 1000, data: "ELITE", icon: "crown" },
        { name: "Badge: CYBORG", type: "badge", price: 2000, data: "CYBORG", icon: "robot" },
        { name: "Limit: +1000 Token", type: "limit", price: 200, data: "1000", icon: "battery-full" },
        { name: "Limit: +5000 Token", type: "limit", price: 800, data: "5000", icon: "battery-full" },
        // NEW ITEM
        { name: "Health Potion (FULL)", type: "buff", price: 500, data: "health_full", icon: "heart-pulse" },
        { name: "XP Boost (24h)", type: "buff", price: 300, data: "xp_boost", icon: "arrow-up" }
    ];

    await MarketItem.insertMany(items);
    res.json({ message: "Market Seeded" });
};

exports.getItems = async (req, res) => {
    try { const items = await MarketItem.find(); res.json(items); } catch(e){ res.json([]); }
};

exports.buyItem = async (req, res) => {
    const { itemId } = req.body;
    const user = await User.findById(req.user._id);
    const item = await MarketItem.findById(itemId);

    if(!item) return res.status(404).json({ message: "Item not found." });
    if(user.coins < item.price) return res.status(400).json({ message: "Insufficient Coins." });

    user.coins -= item.price;
    
    if(item.type === 'limit') {
        user.tokenLimit += parseInt(item.data);
    } 
    else if (item.type === 'badge') {
        if(!user.badges.includes(item.data)) user.badges.push(item.data);
    } 
    else if (item.type === 'buff' && item.data === 'health_full') {
        // HEALTH REGEN LOGIC
        user.healthPoints = 100;
        user.healthStatus = "100% (HEALTHY)";
    }
    else {
        user.inventory.push({ itemName: item.name, type: item.type, data: item.data });
    }

    await user.save();
    res.json({ success: true, message: `Purchased ${item.name}`, newCoins: user.coins });
};

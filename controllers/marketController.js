const MarketItem = require('../models/marketItem');
const User = require('../models/user');

exports.seedItems = async (req, res) => {
    await MarketItem.deleteMany({});
    
    const items = [
        { name: "Badge: VETERAN", type: "badge", price: 500, data: "VETERAN", icon: "medal" },
        { name: "Badge: ELITE", type: "badge", price: 1000, data: "ELITE", icon: "crown" },
        { name: "Badge: CYBORG", type: "badge", price: 2000, data: "CYBORG", icon: "robot" },
        { name: "Badge: GHOST", type: "badge", price: 3000, data: "GHOST", icon: "ghost" },
        { name: "Badge: TERMINATOR", type: "badge", price: 5000, data: "TERMINATOR", icon: "skull" },
        
        { name: "Prompt: WiFi Killer", type: "prompt", price: 150, data: "Script Python deauth wifi", icon: "wifi" },
        { name: "Prompt: SQL Injector", type: "prompt", price: 300, data: "Advanced SQL Injection Payload", icon: "database" },
        
        { name: "Limit: +1000 Token", type: "limit", price: 200, data: "1000", icon: "battery-full" },
        { name: "Limit: +10000 Token", type: "limit", price: 1500, data: "10000", icon: "battery-full" },
        
        { name: "Health Potion (+20)", type: "buff", price: 100, data: "health_20", icon: "heart" },
        { name: "Anti-Ban Shield", type: "buff", price: 5000, data: "shield", icon: "shield-alt" }
    ];

    await MarketItem.insertMany(items);
    res.json({ message: "Market Seeded" });
};

exports.getItems = async (req, res) => {
    try {
        const items = await MarketItem.find();
        res.json(items);
    } catch(e) { res.json([]); }
};

exports.buyItem = async (req, res) => {
    const { itemId } = req.body;
    const user = await User.findById(req.user._id);
    const item = await MarketItem.findById(itemId);

    if(!item) return res.status(404).json({ message: "Item not found." });
    if(user.coins < item.price) return res.status(400).json({ message: "Insufficient Coins." });

    // Deduct
    user.coins -= item.price;
    
    // Logic Item
    if(item.type === 'limit') {
        user.tokenLimit += parseInt(item.data);
    } 
    else if (item.type === 'badge') {
        // Cek duplicate badge
        if(!user.badges.includes(item.data)) {
            user.badges.push(item.data);
        } else {
            return res.status(400).json({ message: "You already own this badge!" });
        }
    } 
    else if (item.type === 'buff' && item.data === 'health_20') {
        user.healthPoints = Math.min(100, user.healthPoints + 20);
    }
    else {
        // Masukkan ke Inventory
        user.inventory.push({ 
            itemName: item.name, 
            type: item.type, 
            data: item.data,
            purchasedAt: new Date()
        });
    }

    await user.save();
    res.json({ success: true, message: `Purchased ${item.name}`, newCoins: user.coins });
};

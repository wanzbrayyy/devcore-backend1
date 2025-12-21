const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const runSetup = require('./utils/initialSetup');
const path = require('path');
const fs = require('fs');

const dirs = [
    path.join(__dirname, 'public/uploads/avatars'),
    path.join(__dirname, 'public/uploads/clans'),
    path.join(__dirname, 'public/uploads/chat')
];
dirs.forEach(dir => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); });

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

connectDB().then(() => runSetup());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/system', require('./routes/systemRoutes'));
app.use('/api/v1', require('./routes/externalRoutes'));
app.use('/api/demon', require('./routes/demonRoutes'));
app.use('/api/game', require('./routes/gameRoutes'));
app.use('/api/github', require('./routes/githubRoutes'));
app.use('/api/clan', require('./routes/clanRoutes'));
app.use('/api/market', require('./routes/marketRoutes'));
app.use('/api/social', require('./routes/socialRoutes'));
app.use('/api/pm', require('./routes/pmRoutes')); // WAJIB ADA
app.use('/api/bounty', require('./routes/bountyRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));

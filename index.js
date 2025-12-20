const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const runSetup = require('./utils/initialSetup');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Cloudinary menangani file statis sekarang, jadi kita tidak perlu express.static untuk upload baru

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

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));

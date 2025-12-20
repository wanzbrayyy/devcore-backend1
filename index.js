const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const runSetup = require('./utils/initialSetup');

const app = express();

// Konfigurasi CORS agar bisa diakses dari HP/Web manapun
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
}));

app.use(express.json({ limit: '50mb' }));

// Connect Database
connectDB().then(() => runSetup());

// Routes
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

// Root Route (Cek Status)
app.get('/', (req, res) => {
    res.json({ status: "DevCORE Backend Online", platform: "Vercel" });
});

// Export app untuk Vercel (PENTING)
module.exports = app;

// Listen port hanya jika dijalankan lokal (bukan di Vercel)
if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

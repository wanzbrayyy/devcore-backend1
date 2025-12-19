const axios = require('axios');
const User = require('../models/user');

const CLIENT_ID = 'Ov23liFgQ3UjNeWZLFf8'; // Dari data kamu
const CLIENT_SECRET = 'f678e7390e15b089af26e84247f1cbda092e47dc'; // Dari data kamu

// 1. Redirect user ke halaman Login GitHub
exports.auth = (req, res) => {
    const redirectUri = `http://152.42.248.5:5000/api/github/callback?userId=${req.query.userId}`;
    const url = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&scope=repo&redirect_uri=${redirectUri}`;
    res.redirect(url);
};

// 2. Callback dari GitHub (Simpan Token)
exports.callback = async (req, res) => {
    const { code, userId } = req.query;
    try {
        // Tukar Code dengan Access Token
        const response = await axios.post('https://github.com/login/oauth/access_token', {
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            code
        }, { headers: { Accept: 'application/json' } });

        const accessToken = response.data.access_token;
        if (!accessToken) throw new Error("No token received");

        // Simpan ke User
        await User.findByIdAndUpdate(userId, { githubAccessToken: accessToken });

        // Redirect balik ke Frontend (Web / App)
        // Kita arahkan ke halaman sukses sederhana yang menutup dirinya atau redirect ke app
        res.send(`
            <html>
            <body style="background:#000; color:#0f0; font-family:monospace; text-align:center; padding-top:50px;">
                <h1>GITHUB CONNECTED</h1>
                <p>Access Token Secured.</p>
                <p>You can close this window and refresh your profile.</p>
                <script>
                    // Coba redirect ke app scheme jika ada, atau close window
                    setTimeout(() => { window.close(); }, 3000);
                </script>
            </body>
            </html>
        `);
    } catch (error) {
        res.status(500).send("GitHub Auth Failed: " + error.message);
    }
};

// 3. List Repositories (Pakai Token User)
exports.listRepos = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user.githubAccessToken) return res.status(400).json({ error: "Not connected to GitHub" });

        const response = await axios.get('https://api.github.com/user/repos?sort=updated&per_page=100', {
            headers: { Authorization: `token ${user.githubAccessToken}` }
        });
        
        const repos = response.data.map(r => ({
            id: r.id,
            name: r.name,
            full_name: r.full_name,
            private: r.private,
            owner: r.owner.login
        }));
        
        res.json(repos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch repos. Token might be expired." });
    }
};

// 4. Get Repo Content (List Files)
exports.getRepoContent = async (req, res) => {
    const { owner, repo, path = '' } = req.body;
    const user = await User.findById(req.user._id);
    if (!user.githubAccessToken) return res.status(400).json({ error: "No Token" });

    try {
        const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
        const response = await axios.get(url, {
            headers: { 
                'Authorization': `token ${user.githubAccessToken}`,
                'Accept': 'application/vnd.github.v3+json' 
            }
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch files." });
    }
};

// 5. Get Raw File
exports.getFileRaw = async (req, res) => {
    const { downloadUrl } = req.body;
    const user = await User.findById(req.user._id);
    try {
        const response = await axios.get(downloadUrl, { 
            responseType: 'text',
            headers: { Authorization: `token ${user.githubAccessToken}` }
        });
        res.send(response.data);
    } catch (error) {
        res.status(500).json({ error: "Failed to read file." });
    }
};

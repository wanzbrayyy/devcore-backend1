const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// KONFIGURASI SESUAI DATA KAMU
cloudinary.config({
  cloud_name: 'dsscjvm0x',
  api_key: '692423778197494',
  api_secret: '7uYbS0LDw4oHDUpidPnHJGw7b-s'
});

// SETUP STORAGE ENGINE
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'devcore_uploads', // Nama folder di Cloudinary
    allowed_formats: ['jpg', 'png', 'jpeg', 'gif', 'webp'], // Format yang diizinkan
    // transformation: [{ width: 500, height: 500, crop: 'limit' }] // Opsional: Resize otomatis
  },
});

const upload = multer({ storage: storage });

module.exports = { upload, cloudinary };

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Konfigurasi Akun Cloudinary Kamu
cloudinary.config({
  cloud_name: 'dsscjvm0x',
  api_key: '692423778197494',
  api_secret: '7uYbS0LDw4oHDUpidPnHJGw7b-s'
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'devcore_avatars', // Folder di Cloudinary
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }] // Resize otomatis biar ringan
  },
});

const upload = multer({ storage: storage });

module.exports = { upload, cloudinary };

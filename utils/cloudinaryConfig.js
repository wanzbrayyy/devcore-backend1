const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: 'dsscjvm0x',
  api_key: '692423778197494',
  api_secret: '7uYbS0LDw4oHDUpidPnHJGw7b-s'
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'devcore_uploads',
    resource_type: 'auto', // PENTING: Agar bisa deteksi image/video
    allowed_formats: ['jpg', 'png', 'jpeg', 'gif', 'webp', 'mp4', 'mov', 'avi', 'mkv'],
  },
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // Naikkan limit jadi 50MB buat video
});

module.exports = { upload, cloudinary };

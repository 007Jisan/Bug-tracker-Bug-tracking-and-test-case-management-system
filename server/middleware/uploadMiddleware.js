const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary with your .env credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Setup Cloudinary Storage for Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'bugtracker_proofs', // Cloudinary তে এই নামে ফোল্ডার তৈরি হবে
    allowed_formats: ['jpg', 'png', 'jpeg', 'gif', 'webp'],
    resource_type: 'auto'
  },
});

const upload = multer({ storage: storage });

module.exports = upload;
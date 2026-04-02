const cloudinary = require('../config/cloudinary');
const multer = require('multer');
const { Readable } = require('stream');

// Multer setup - store in memory (best for Cloudinary)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit (adjust as needed)
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images and videos are allowed!'), false);
    }
  }
});

// Main upload function
const uploadToCloudinary = async (fileBuffer, originalname, resourceType = 'auto') => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: process.env.CLOUDINARY_FOLDER || 'social-scheduler',
      resource_type: resourceType,   // 'image', 'video', or 'auto'
      public_id: `post_${Date.now()}_${originalname.split('.')[0]}`,
      overwrite: true,
      // Optional: Good settings for social media
      eager: resourceType === 'video' ? [{ streaming_profile: 'hd', format: 'mp4' }] : null,
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return reject(error);
        }
        resolve({
          url: result.secure_url,           // Use secure_url always
          public_id: result.public_id,
          resource_type: result.resource_type,
          format: result.format,
          duration: result.duration,        // useful for videos
        });
      }
    );

    // Convert buffer to stream and pipe
    const bufferStream = new Readable();
    bufferStream.push(fileBuffer);
    bufferStream.push(null);
    bufferStream.pipe(uploadStream);
  });
};

// For very large videos (>100MB), use this instead
const uploadLargeToCloudinary = async (fileBuffer, originalname) => {
  // Cloudinary upload_large works with streams too, but for simplicity we use upload first
  // You can switch to upload_large if needed for >100MB files
  return uploadToCloudinary(fileBuffer, originalname, 'video');
};

module.exports = {
  upload,
  uploadToCloudinary,
  uploadLargeToCloudinary
};
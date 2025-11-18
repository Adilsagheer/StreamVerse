const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const verifyFirebaseToken = require('../middleware/auth');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  }
});

// Upload video to Cloudinary
router.post('/video', verifyFirebaseToken, upload.single('video'), async (req, res) => {
  console.log('\n🎬 ===== CLOUDINARY VIDEO UPLOAD =====');
  console.log('👤 User UID:', req.user?.uid);
  console.log('📁 File info:', {
    originalname: req.file?.originalname,
    mimetype: req.file?.mimetype,
    size: req.file?.size
  });

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file provided' });
    }

    // Upload to Cloudinary
    console.log('☁️ Uploading to Cloudinary...');
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: `streamverse/videos/${req.user.uid}`,
          public_id: `${Date.now()}_${req.file.originalname}`,
          quality: 'auto',
          format: 'mp4'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    console.log('✅ Video uploaded successfully!');
    console.log('  - URL:', result.secure_url);
    console.log('  - Duration:', result.duration);
    console.log('===== END VIDEO UPLOAD =====\n');

    res.json({
      message: 'Video uploaded successfully',
      url: result.secure_url,
      public_id: result.public_id,
      duration: result.duration,
      format: result.format,
      width: result.width,
      height: result.height
    });
  } catch (error) {
    console.error('\n❌ ===== VIDEO UPLOAD ERROR =====');
    console.error('Error:', error.message);
    console.error('===== END ERROR =====\n');
    
    res.status(500).json({ 
      error: 'Failed to upload video',
      details: error.message 
    });
  }
});

// Upload image/thumbnail to Cloudinary
router.post('/image', verifyFirebaseToken, upload.single('image'), async (req, res) => {
  console.log('\n🖼️ ===== CLOUDINARY IMAGE UPLOAD =====');
  console.log('👤 User UID:', req.user?.uid);
  console.log('📁 File info:', {
    originalname: req.file?.originalname,
    mimetype: req.file?.mimetype,
    size: req.file?.size
  });

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Upload to Cloudinary
    console.log('☁️ Uploading to Cloudinary...');
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: `streamverse/thumbnails/${req.user.uid}`,
          public_id: `${Date.now()}_${req.file.originalname}`,
          quality: 'auto',
          format: 'jpg'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    console.log('✅ Image uploaded successfully!');
    console.log('  - URL:', result.secure_url);
    console.log('===== END IMAGE UPLOAD =====\n');

    res.json({
      message: 'Image uploaded successfully',
      url: result.secure_url,
      public_id: result.public_id,
      format: result.format,
      width: result.width,
      height: result.height
    });
  } catch (error) {
    console.error('\n❌ ===== IMAGE UPLOAD ERROR =====');
    console.error('Error:', error.message);
    console.error('===== END ERROR =====\n');
    
    res.status(500).json({ 
      error: 'Failed to upload image',
      details: error.message 
    });
  }
});

module.exports = router;

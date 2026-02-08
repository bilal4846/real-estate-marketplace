// routes/upload.mjs
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import asyncHandler from 'express-async-handler';

const router = express.Router();

// Cloudinary Config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB for videos
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/webm'];
    cb(null, allowed.includes(file.mimetype));
  }
});

// routes/upload.mjs
// routes/upload.mjs - BACKWARDS COMPATIBLE VERSION
router.post(
  '/',
  // ✅ Dono fields accept karega: 'files' (multiple) aur 'file' (single)
  upload.fields([
    { name: 'files', maxCount: 13 },  // AddProperty ke liye
    { name: 'file', maxCount: 1 }    // Profile photo ke liye
  ]),
  asyncHandler(async (req, res) => {
    // ✅ Dono fields se files collect karo
    const files = [...(req.files['files'] || []), ...(req.files['file'] || [])];
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    console.log(`Uploading ${files.length} files...`); // Debug

    const uploadPromises = files.map(async (file) => {
      const isVideo = file.mimetype.startsWith('video/');
      const publicId = `real-estate/${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const uploadOptions = {
        folder: 'real-estate',
        public_id: publicId,
        resource_type: isVideo ? 'video' : 'image',
        ...(isVideo && {
          quality: 'auto:low',
          fetch_format: 'mp4',
          eager: [{ width: 400, height: 300, crop: 'fill', format: 'jpg' }],
          eager_async: true,
        }),
        ...(!isVideo && { quality: 'auto:good' }),
      };

      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) {
              console.error('Cloudinary error:', error);
              return reject(error);
            }
            if (isVideo) {
              resolve({
                url: result.secure_url,
                thumbnail: result.eager?.[0]?.secure_url || null,
              });
            } else {
              resolve({
                url: result.secure_url,
              });
            }
          }
        );
        stream.end(file.buffer);
      });
    });

    try {
      const results = await Promise.all(uploadPromises);
      
      // Separate images/videos
      const images = results.filter(r => !r.thumbnail).map(r => r.url);
      const videos = results.filter(r => r.thumbnail !== undefined).map(r => ({
        url: r.url,
        thumbnail: r.thumbnail,
      }));

      res.json({ 
        success: true, 
        images, 
        videos 
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Upload failed: ' + error.message });
    }
  })
);
export default router;
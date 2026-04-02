const express = require('express');
const router = express.Router();
const postQueue = require('../queues/postQueue');
const ScheduledPost = require('../models/ScheduledPost');
const { uploadToS3 } = require('../utils/uploadToS3'); // your multer + S3 logic

router.post('/schedule', async (req, res) => {
  try {
    const { caption, platforms, scheduledTime, mediaType } = req.body;
    const file = req.files?.media; // if using express-fileupload or multer

    // 1. Upload media to S3/Cloudinary first
    let mediaUrl = null;
    if (file) {
      mediaUrl = await uploadToS3(file);
    }

    // 2. Save to DB
    const newPost = await ScheduledPost.create({
      userId: req.user.id,
      platforms,
      mediaUrl,
      mediaType,
      caption,
      scheduledTime: new Date(scheduledTime)
    });

    // 3. Add delayed job to BullMQ
    await postQueue.add('publishPost', 
      { postId: newPost._id },
      { 
        delay: new Date(scheduledTime).getTime() - Date.now()   // milliseconds delay
      }
    );

    res.status(201).json({ message: 'Post scheduled successfully', postId: newPost._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
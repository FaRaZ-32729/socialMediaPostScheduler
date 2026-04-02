const mongoose = require('mongoose');

const scheduledPostSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    platforms: [{ type: String, enum: ['facebook', 'instagram', 'youtube', 'linkedin', 'tiktok'] }],
    mediaUrl: String,            // after upload to S3/Cloudinary
    mediaType: { type: String, enum: ['image', 'video', 'short'] },
    caption: String,
    scheduledTime: { type: Date, required: true },
    status: {
        type: String,
        enum: ['pending', 'processing', 'posted', 'failed'],
        default: 'pending'
    },
    postIds: {                   // store returned post IDs per platform
        facebook: String,
        instagram: String,
        // ...
    },
    errorLogs: [String]
}, { timestamps: true });

const scheduledPostModel = mongoose.model('ScheduledPost', scheduledPostSchema);

module.exports = scheduledPostModel;
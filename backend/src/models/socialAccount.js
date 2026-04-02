const mongoose = require('mongoose');

const socialAccountSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    platform: {
        type: String,
        enum: ['facebook', 'instagram', 'youtube', 'linkedin', 'tiktok'],
        required: true
    },
    accountId: String,           // page_id / ig_user_id / channelId etc.
    accessToken: { type: String, required: true },
    refreshToken: String,        // if available (YouTube, LinkedIn etc.)
    expiresAt: Date,
    name: String,                // page name / username
    isConnected: { type: Boolean, default: true }
}, { timestamps: true });


const socilAccoutModel = mongoose.model('SocialAccount', socialAccountSchema);

module.exports = socilAccoutModel;
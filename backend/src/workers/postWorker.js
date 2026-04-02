const { Worker } = require('bullmq');
const connection = require('../config/redis'); // same as above
const ScheduledPost = require('../models/ScheduledPost');
const { postToMeta, postToYouTube, postToLinkedIn, postToTikTok } = require('../services/...');

const worker = new Worker('socialPosts', async (job) => {
  const { postId } = job.data;
  const post = await ScheduledPost.findById(postId).populate('userId');

  if (!post || post.status !== 'pending') return;

  await post.updateOne({ status: 'processing' });

  const results = {};

  for (const platform of post.platforms) {
    try {
      let result;
      switch (platform) {
        case 'facebook':
        case 'instagram':
          result = await postToMeta(post, platform);
          break;
        case 'youtube':
          result = await postToYouTube(post);
          break;
        case 'linkedin':
          result = await postToLinkedIn(post);
          break;
        case 'tiktok':
          result = await postToTikTok(post);
          break;
      }
      results[platform] = result.id || 'success';
    } catch (err) {
      results[platform] = 'failed';
      console.error(`Failed ${platform}:`, err.message);
      // log error
    }
  }

  await post.updateOne({ 
    status: Object.values(results).some(r => r === 'failed') ? 'failed' : 'posted',
    postIds: results 
  });

}, { connection });

worker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
});
const axios = require('axios');
const SocialAccount = require('../models/SocialAccount');

const GRAPH_VERSION = 'v25.0'; // update as needed

async function postToMeta(post, platform) {
  const account = await SocialAccount.findOne({ 
    userId: post.userId, 
    platform: platform === 'facebook' ? 'facebook' : 'instagram' 
  });

  if (!account) throw new Error('Account not connected');

  const isInstagram = platform === 'instagram';
  const targetId = isInstagram ? account.accountId : account.accountId; // for FB use page_id

  // For simple image/video (Instagram Reels need special handling)
  const data = {
    caption: post.caption,
    access_token: account.accessToken
  };

  if (post.mediaType === 'image') {
    data.image_url = post.mediaUrl;
    data.media_type = 'IMAGE';
  } else {
    data.video_url = post.mediaUrl;
    data.media_type = isInstagram ? 'REELS' : 'VIDEO';
  }

  // Step 1: Create container
  const containerRes = await axios.post(
    `https://graph.facebook.com/${GRAPH_VERSION}/${targetId}/media`,
    data
  );

  const creationId = containerRes.data.id;

  // Step 2: Publish (for Instagram especially)
  if (isInstagram) {
    await axios.post(
      `https://graph.facebook.com/${GRAPH_VERSION}/${targetId}/media_publish`,
      { creation_id: creationId, access_token: account.accessToken }
    );
  } else {
    // Facebook can use scheduled_publish_time if you want native scheduling
  }

  return { id: creationId };
}

module.exports = { postToMeta };
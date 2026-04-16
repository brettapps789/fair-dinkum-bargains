const { IgApiClient } = require('instagram-private-api');
const fs = require('fs');

const ig = new IgApiClient();

async function login(username, password) {
  ig.state.generateDevice(username);
  await ig.simulate.preLoginFlow();
  const loggedInUser = await ig.account.login(username, password);
  process.nextTick(async () => await ig.simulate.postLoginFlow());
  return loggedInUser;
}

async function publishReel(username, password, videoPath, caption) {
  await login(username, password);
  
  const videoBuffer = fs.readFileSync(videoPath);
  
  // Note: For a real production agent, you'd generate a cover image from the video.
  // For this version, we'll use a placeholder or the first frame if the API supports it.
  
  console.log('Uploading Reel...');
  const publishResult = await ig.publish.video({
    video: videoBuffer,
    caption: caption,
  });
  
  return publishResult;
}

module.exports = { publishReel };

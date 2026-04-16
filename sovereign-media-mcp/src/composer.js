const ffmpeg = require('fluent-ffmpeg');
const path = require('path');

/**
 * Composes a TikTok-ready 9:16 video from a single image and an audio file.
 */
function composeVideo(imagePath, audioPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(imagePath)
      .loop() // Loop the image
      .input(audioPath)
      .audioCodec('aac')
      .videoCodec('libx264')
      .outputOptions([
        '-pix_fmt yuv420p',
        '-shortest', // End when audio ends
        '-vf scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920' // 9:16 Vertical crop
      ])
      .on('start', (commandLine) => {
        console.log('Spawned Ffmpeg with command: ' + commandLine);
      })
      .on('error', (err) => {
        console.error('An error occurred: ' + err.message);
        reject(err);
      })
      .on('end', () => {
        console.log('Processing finished !');
        resolve(outputPath);
      })
      .save(outputPath);
  });
}

/**
 * Returns basic media metadata.
 */
function getMetadata(filePath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) reject(err);
      else resolve(metadata);
    });
  });
}

module.exports = { composeVideo, getMetadata };

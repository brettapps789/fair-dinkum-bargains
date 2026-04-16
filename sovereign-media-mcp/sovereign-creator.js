const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
const { composeVideo } = require('./src/composer');

// Initialize OpenAI with your API Key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function createSovereignVideo(topic) {
  console.log(`\x1b[34m[Sovereign Creator] Starting production for: ${topic}\x1b[0m`);

  try {
    // 1. Generate Script and DALL-E Prompt
    console.log('[1/4] Generating script and visual prompt...');
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { 
          role: "system", 
          content: "You are the Sovereign Aussie Agent. Write a 15-second TikTok script (approx 40 words) and a matching DALL-E 3 prompt. The style is professional, high-ticket, and Australian. You must return your response in a valid JSON format with keys 'script' and 'dalle_prompt'." 
        },
        { role: "user", content: `Topic: ${topic}` }
      ],
      response_format: { type: "json_object" }
    });

    const data = JSON.parse(completion.choices[0].message.content);
    const script = data.script;
    const visualPrompt = data.dalle_prompt;

    // 2. Generate Image (DALL-E 3)
    console.log('[2/4] Generating high-end visual (DALL-E 3)...');
    const imageResponse = await openai.images.generate({
      model: "dall-e-3",
      prompt: visualPrompt,
      n: 1,
      size: "1024x1792", // Vertical-friendly
    });
    const imageUrl = imageResponse.data[0].url;
    const imagePath = path.resolve(__dirname, 'temp_image.png');
    
    // Download image
    const imgResult = await fetch(imageUrl);
    const imgBuffer = await imgResult.arrayBuffer();
    fs.writeFileSync(imagePath, Buffer.from(imgBuffer));

    // 3. Generate Audio (TTS)
    console.log('[3/4] Generating authoritative Aussie voiceover...');
    const audioPath = path.resolve(__dirname, 'temp_audio.mp3');
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: "onyx", // Authoritative voice
      input: script,
    });
    const buffer = Buffer.from(await mp3.arrayBuffer());
    fs.writeFileSync(audioPath, buffer);

    // 4. Compose Video
    console.log('[4/4] Composing final 9:16 TikTok video...');
    const outputFileName = `sovereign_${Date.now()}.mp4`;
    const outputPath = path.resolve(__dirname, outputFileName);
    
    await composeVideo(imagePath, audioPath, outputPath);

    console.log(`\x1b[32m[Success] Video created: ${outputPath}\x1b[0m`);
    
    // Cleanup temp files
    fs.unlinkSync(imagePath);
    fs.unlinkSync(audioPath);

  } catch (error) {
    console.error('\x1b[31m[Error] Production failed:\x1b[0m', error.message);
  }
}

// Get topic from command line
const topicArg = process.argv.slice(2).join(' ') || "Why AI Agents are the new Aussie Fair Go";
createSovereignVideo(topicArg);

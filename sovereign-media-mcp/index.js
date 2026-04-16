#!/usr/bin/env node
const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const { composeVideo, getMetadata } = require("./src/composer.js");
const path = require('path');

const server = new Server(
  {
    name: "sovereign-media-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "compose_tiktok_video",
        description: "Combine an image and an audio file into a 9:16 vertical TikTok video.",
        inputSchema: {
          type: "OBJECT",
          properties: {
            imagePath: { type: "string", description: "Absolute path to the source image (DALL-E 3 output)." },
            audioPath: { type: "string", description: "Absolute path to the source audio (TTS/ElevenLabs output)." },
            outputFileName: { type: "string", description: "Name of the output file (e.g. video1.mp4)." }
          },
          required: ["imagePath", "audioPath", "outputFileName"]
        }
      },
      {
        name: "get_media_info",
        description: "Get metadata (duration, resolution, etc.) for a media file.",
        inputSchema: {
          type: "OBJECT",
          properties: {
            filePath: { type: "string" }
          },
          required: ["filePath"]
        }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "compose_tiktok_video") {
      const fullOutputPath = path.resolve(process.cwd(), args.outputFileName);
      await composeVideo(args.imagePath, args.audioPath, fullOutputPath);
      return {
        content: [{ type: "text", text: `Video successfully composed at: ${fullOutputPath}` }]
      };
    }

    if (name === "get_media_info") {
      const info = await getMetadata(args.filePath);
      return {
        content: [{ type: "text", text: JSON.stringify(info, null, 2) }]
      };
    }

    throw new Error(`Tool not found: ${name}`);
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true
    };
  }
});

const transport = new StdioServerTransport();
server.connect(transport).catch(console.error);

#!/usr/bin/env node
const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const { publishReel } = require("./src/publisher.js");

const server = new Server(
  {
    name: "sovereign-instagram-mcp",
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
        name: "publish_instagram_reel",
        description: "Upload and publish a video file as a Reel on Instagram.",
        inputSchema: {
          type: "OBJECT",
          properties: {
            username: { type: "string" },
            password: { type: "string" },
            videoPath: { type: "string" },
            caption: { type: "string" }
          },
          required: ["username", "password", "videoPath", "caption"]
        }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "publish_instagram_reel") {
      const result = await publishReel(args.username, args.password, args.videoPath, args.caption);
      return {
        content: [{ type: "text", text: `Reel successfully published! Media ID: ${result.media.id}` }]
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

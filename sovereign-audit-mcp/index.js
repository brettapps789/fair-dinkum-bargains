#!/usr/bin/env node
const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const { scoreLead, storeLead, listLeads } = require("./src/utils.js");
const { generateLeakReport } = require("./src/templates.js");

const server = new Server(
  {
    name: "sovereign-audit-mcp",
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
        name: "process_audit_intake",
        description: "Process a new Sovereign Audit intake submission. Scores the lead and stores it.",
        inputSchema: {
          type: "OBJECT",
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            revenue: { type: "string", enum: ["Under $5k", "$5k-$15k", "$15k-$50k", "$50k+"] },
            hoursWasted: { type: "string", enum: ["0-5", "5-10", "10-20", "20+"] },
            manualTask: { type: "string" }
          },
          required: ["name", "email", "revenue", "hoursWasted"]
        }
      },
      {
        name: "generate_audit_leak_report",
        description: "Generate a professional Markdown Leak Report for a Sovereign Audit client.",
        inputSchema: {
          type: "OBJECT",
          properties: {
            clientName: { type: "string" },
            auditNotes: { type: "array", items: { type: "string" } }
          },
          required: ["clientName", "auditNotes"]
        }
      },
      {
        name: "list_sovereign_leads",
        description: "List all leads stored in the Sovereign Audit system.",
        inputSchema: { type: "OBJECT", properties: {} }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "process_audit_intake") {
      const priority = scoreLead(args.revenue, args.hoursWasted);
      const lead = storeLead({ ...args, priority });
      return {
        content: [{ type: "text", text: `Lead processed successfully. Priority: ${priority}. Lead ID: ${lead.id}` }]
      };
    }

    if (name === "generate_audit_leak_report") {
      const report = generateLeakReport(args.clientName, args.auditNotes);
      return {
        content: [{ type: "text", text: report }]
      };
    }

    if (name === "list_sovereign_leads") {
      const leads = listLeads();
      return {
        content: [{ type: "text", text: JSON.stringify(leads, null, 2) }]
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

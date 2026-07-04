import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { promises as fs } from "fs";
import path from "path";
import { getMandiPrices } from "../src/lib/mandi.js";

// Initialize MCP Server
const server = new Server(
  {
    name: "mandi-prices-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define tool schemas with zod for parsing incoming arguments
const GetMandiPricesSchema = z.object({
  crop: z.string().describe("Name of the crop to look up prices for (e.g. wheat, paddy, onion, tomato, potato, cotton)"),
});

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_mandi_prices",
        description: "Returns mandi (market) prices for the specified crop, sorted best-first (highest price first).",
        inputSchema: {
          type: "object",
          properties: {
            crop: {
              type: "string",
              description: "Name of the crop to look up prices for (e.g. wheat, paddy, onion, tomato, potato, cotton)",
            },
          },
          required: ["crop"],
        },
      },
      {
        name: "list_available_crops",
        description: "Lists all available crops in the mandi database.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "get_mandi_prices") {
      const parsedArgs = GetMandiPricesSchema.safeParse(args);
      if (!parsedArgs.success) {
        throw new Error(`Invalid arguments for get_mandi_prices: ${parsedArgs.error.message}`);
      }

      const { crop } = parsedArgs.data;
      const prices = await getMandiPrices(crop);
      
      // Sort best-first (highest price first)
      const sortedPrices = [...prices].sort((a, b) => b.pricePerQuintal - a.pricePerQuintal);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(sortedPrices, null, 2),
          },
        ],
      };
    } 
    
    if (name === "list_available_crops") {
      const filePath = path.join(process.cwd(), "data", "mandi_prices.json");
      const fileContent = await fs.readFile(filePath, "utf8");
      const data = JSON.parse(fileContent);
      const crops = Object.keys(data);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(crops, null, 2),
          },
        ],
      };
    }

    throw new Error(`Tool not found: ${name}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: errorMessage,
        },
      ],
    };
  }
});

// Main execution function
async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Mandi Prices MCP Server running on stdio");
}

run().catch((error) => {
  console.error("Fatal error in Mandi Prices MCP Server:", error);
  process.exit(1);
});

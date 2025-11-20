#!/usr/bin/env node

/**
 * StartOS SDK MCP Server
 *
 * Model Context Protocol server providing tools and resources for StartOS service development.
 *
 * IMPORTANT: This server uses STDIO transport, so all logging goes to stderr.
 * Never use console.log() or write to stdout - it will corrupt the JSON-RPC protocol.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { logger } from './utils/logger.js';
import { RESOURCES, readResource } from './resources.js';

/**
 * Server configuration
 */
const SERVER_INFO = {
  name: 'startos-sdk-mcp',
  version: '0.1.0',
};

/**
 * Create and configure the MCP server
 */
function createServer(): Server {
  const server = new Server(SERVER_INFO, {
    capabilities: {
      resources: {},
      tools: {},
    },
  });

  /**
   * Handler: List available resources
   */
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    logger.info('Listing resources');
    return {
      resources: RESOURCES,
    };
  });

  /**
   * Handler: Read a resource
   */
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri;
    logger.info('Reading resource', { uri });

    try {
      const { mimeType, text } = await readResource(uri);
      return {
        contents: [
          {
            uri,
            mimeType,
            text,
          },
        ],
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error('Resource read failed', { uri, error: message });
      throw error;
    }
  });

  /**
   * Handler: List available tools
   */
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    logger.info('Listing tools');
    return {
      tools: [
        {
          name: 'list-examples',
          description: 'List all available example services with descriptions',
          inputSchema: {
            type: 'object',
            properties: {},
            required: [],
          },
        },
        {
          name: 'search-patterns',
          description: 'Search for specific patterns across documentation and examples',
          inputSchema: {
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'Search query (e.g., "union types", "health check", "dependencies")',
              },
              scope: {
                type: 'string',
                enum: ['docs', 'examples', 'all'],
                description: 'Where to search',
                default: 'all',
              },
            },
            required: ['query'],
          },
        },
      ],
    };
  });

  /**
   * Handler: Execute a tool
   */
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    logger.info('Tool called', { name, args });

    try {
      switch (name) {
        case 'list-examples': {
          const { text } = await readResource('startos://examples/list');
          return {
            content: [
              {
                type: 'text',
                text: `# Example Services\n\n${text}`,
              },
            ],
          };
        }

        case 'search-patterns': {
          const query = (args as { query?: string }).query;
          if (!query) {
            throw new Error('Missing required parameter: query');
          }

          // Simple implementation: search in API reference and patterns
          const apiRef = await readResource('startos://docs/api-reference');
          const patterns = await readResource('startos://docs/common-patterns');

          const results: string[] = [];
          const searchContent = (content: string, docName: string) => {
            const lines = content.split('\n');
            lines.forEach((line, idx) => {
              if (line.toLowerCase().includes(query.toLowerCase())) {
                results.push(`${docName}:${idx + 1}: ${line.trim()}`);
              }
            });
          };

          searchContent(apiRef.text, 'API Reference');
          searchContent(patterns.text, 'Common Patterns');

          const resultText =
            results.length > 0
              ? `Found ${results.length} matches for "${query}":\n\n${results.slice(0, 20).join('\n')}`
              : `No matches found for "${query}"`;

          return {
            content: [
              {
                type: 'text',
                text: resultText,
              },
            ],
          };
        }

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error('Tool execution failed', { name, error: message });
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${message}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

/**
 * Main entry point
 */
async function main() {
  logger.info('Starting StartOS SDK MCP server', SERVER_INFO);

  try {
    const server = createServer();
    const transport = new StdioServerTransport();

    logger.info('Connecting to STDIO transport');
    await server.connect(transport);

    logger.info('Server running and ready');

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Received SIGINT, shutting down gracefully');
      await server.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('Received SIGTERM, shutting down gracefully');
      await server.close();
      process.exit(0);
    });
  } catch (error) {
    logger.error('Server failed to start', { error });
    process.exit(1);
  }
}

// Run the server
main().catch((error) => {
  logger.error('Fatal error', { error });
  process.exit(1);
});

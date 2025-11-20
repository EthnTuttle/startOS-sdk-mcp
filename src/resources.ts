/**
 * Resource handlers for StartOS SDK MCP server
 *
 * Provides read-only access to documentation, patterns, and examples.
 */

import { readFile, readdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { logger } from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = join(__dirname, '..');

/**
 * Resource definition
 */
export interface Resource {
  uri: string;
  name: string;
  mimeType: string;
  description: string;
}

/**
 * List of all available resources
 */
export const RESOURCES: Resource[] = [
  {
    uri: 'startos://docs/api-reference',
    name: 'StartOS SDK API Reference',
    mimeType: 'text/markdown',
    description: 'Complete API documentation for StartOS SDK v0.4.0',
  },
  {
    uri: 'startos://docs/common-patterns',
    name: 'Common Patterns',
    mimeType: 'text/markdown',
    description: 'Battle-tested patterns from 21+ production services',
  },
  {
    uri: 'startos://docs/agent-guide',
    name: 'Agent Instructions',
    mimeType: 'text/markdown',
    description: 'Guidelines for AI-assisted development',
  },
  {
    uri: 'startos://docs/implementation-plan',
    name: 'MCP Implementation Plan',
    mimeType: 'text/markdown',
    description: 'Detailed specification for MCP server development',
  },
  {
    uri: 'startos://docs/summary',
    name: 'Project Summary',
    mimeType: 'text/markdown',
    description: 'Overview of the repository and its contents',
  },
  {
    uri: 'startos://examples/list',
    name: 'Example Services List',
    mimeType: 'application/json',
    description: 'List of all available example services',
  },
];

/**
 * Map URI to file path
 */
function uriToFilePath(uri: string): string | null {
  const mapping: Record<string, string> = {
    'startos://docs/api-reference': 'SDK_API_REFERENCE.md',
    'startos://docs/common-patterns': 'COMMON_PATTERNS.md',
    'startos://docs/agent-guide': 'AGENT.md',
    'startos://docs/implementation-plan': 'MCP_IMPLEMENTATION_PLAN.md',
    'startos://docs/summary': 'SUMMARY.md',
  };

  return mapping[uri] || null;
}

/**
 * Read a documentation resource
 */
export async function readDocResource(uri: string): Promise<string> {
  const filePath = uriToFilePath(uri);
  if (!filePath) {
    throw new Error(`Unknown resource URI: ${uri}`);
  }

  const fullPath = join(ROOT_DIR, filePath);
  logger.debug('Reading resource', { uri, path: fullPath });

  try {
    const content = await readFile(fullPath, 'utf-8');
    logger.info('Resource read successfully', { uri, size: content.length });
    return content;
  } catch (error) {
    logger.error('Failed to read resource', { uri, error });
    throw new Error(`Failed to read resource ${uri}: ${error}`);
  }
}

/**
 * List example services
 */
export async function listExampleServices(): Promise<string> {
  const servicesDir = join(ROOT_DIR, 'services');
  logger.debug('Listing example services', { dir: servicesDir });

  try {
    const entries = await readdir(servicesDir, { withFileTypes: true });
    const services = entries
      .filter((entry) => entry.isDirectory() && entry.name.endsWith('-startos'))
      .map((entry) => entry.name)
      .sort();

    const result = {
      count: services.length,
      services: services.map((name) => ({
        name,
        path: `services/${name}`,
        description: `Example service: ${name.replace('-startos', '')}`,
      })),
    };

    logger.info('Example services listed', { count: services.length });
    return JSON.stringify(result, null, 2);
  } catch (error) {
    logger.error('Failed to list example services', { error });
    throw new Error(`Failed to list example services: ${error}`);
  }
}

/**
 * Read a resource by URI
 */
export async function readResource(uri: string): Promise<{ mimeType: string; text: string }> {
  if (uri === 'startos://examples/list') {
    return {
      mimeType: 'application/json',
      text: await listExampleServices(),
    };
  }

  if (uri.startsWith('startos://docs/')) {
    return {
      mimeType: 'text/markdown',
      text: await readDocResource(uri),
    };
  }

  throw new Error(`Unsupported resource URI: ${uri}`);
}

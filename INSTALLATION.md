# StartOS SDK MCP Server - Installation & Usage Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Build the Server

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory and makes the server executable.

### 3. Test with MCP Inspector

Before integrating with Claude Desktop, test the server:

```bash
npm run inspect
```

This opens the MCP Inspector where you can:
- View available resources
- Test resource reading
- Execute tools
- Monitor logs

## Integration with Claude Desktop

### Step 1: Build the Server

Make sure the server is built:

```bash
cd /home/ethan/code/startOS-sdk-mcp
npm run build
```

### Step 2: Configure Claude Desktop

Find your Claude Desktop config file:

**macOS:**
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Linux:**
```bash
~/.config/Claude/claude_desktop_config.json
```

**Windows:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

### Step 3: Add Server Configuration

Edit the config file and add the StartOS SDK server:

```json
{
  "mcpServers": {
    "startos-sdk": {
      "command": "node",
      "args": [
        "/home/ethan/code/startOS-sdk-mcp/dist/index.js"
      ],
      "env": {
        "LOG_LEVEL": "INFO"
      }
    }
  }
}
```

**IMPORTANT:** Use the **absolute path** to `dist/index.js` on your system!

### Step 4: Restart Claude Desktop

**Completely quit** Claude Desktop (not just close the window):

**macOS:**
- Right-click Claude in dock → Quit
- Or: Cmd+Q

**Linux:**
- Close all windows and check no Claude processes remain

**Windows:**
- File → Exit
- Or check Task Manager

Then reopen Claude Desktop.

### Step 5: Verify Connection

In Claude Desktop, type:

```
Can you list the available StartOS SDK resources?
```

Claude should be able to access:
- StartOS SDK API Reference
- Common Patterns documentation
- Agent Instructions
- MCP Implementation Plan
- Example services list

## Available Resources

The MCP server provides these resources:

| URI | Description |
|-----|-------------|
| `startos://docs/api-reference` | Complete SDK API documentation |
| `startos://docs/common-patterns` | Patterns from 21+ services |
| `startos://docs/agent-guide` | AI development guidelines |
| `startos://docs/implementation-plan` | MCP server roadmap |
| `startos://docs/summary` | Project overview |
| `startos://examples/list` | List of example services |

## Available Tools

### list-examples

Lists all available example services with descriptions.

**Usage in Claude:**
```
Show me the example services
```

### search-patterns

Search for patterns across documentation.

**Usage in Claude:**
```
Search for "union types" in the StartOS SDK docs
```

```
Find examples of "health checks" in the patterns
```

## Development

### Watch Mode

For development, use watch mode to automatically rebuild on changes:

```bash
npm run watch
```

In another terminal, restart the MCP Inspector:

```bash
npm run inspect
```

### Logging

The server logs to **stderr only** (never stdout, which would corrupt the JSON-RPC protocol).

Set log level via environment variable:

```json
{
  "env": {
    "LOG_LEVEL": "DEBUG"
  }
}
```

Available levels: `ERROR`, `WARN`, `INFO`, `DEBUG`

**View logs:**

The logs appear in Claude Desktop's logs or the MCP Inspector console.

**macOS logs location:**
```bash
~/Library/Logs/Claude/mcp*.log
```

**Linux logs location:**
```bash
~/.config/Claude/logs/mcp*.log
```

## Troubleshooting

### Server Not Connecting

**Check 1: Is it built?**
```bash
ls -la dist/index.js
```

If not found, run `npm run build`.

**Check 2: Is the path correct?**
The path in `claude_desktop_config.json` must be absolute, not relative.

**Check 3: Did you fully restart Claude?**
You must **completely quit** Claude Desktop, not just close windows.

### Resources Not Loading

**Check logs:**

Look at MCP logs for errors. On macOS:
```bash
tail -f ~/Library/Logs/Claude/mcp*.log
```

**Test with Inspector:**
```bash
npm run inspect
```

Try reading a resource to see the error.

### Tools Not Working

**Verify server is running:**

In Claude, ask: "What MCP servers are connected?"

**Test tools directly:**

Use the MCP Inspector to execute tools and see detailed error messages.

## Example Usage

### Starting a New Service

```
Claude, I want to create a new StartOS service for Nextcloud.
Can you help me get started using the StartOS SDK patterns?
```

Claude will:
1. Access the common patterns documentation
2. Reference the API documentation
3. Look at example services
4. Guide you through the process

### Finding Patterns

```
How do I implement optional dependencies in StartOS SDK?
```

Claude will:
1. Search the patterns documentation
2. Find relevant examples (like lnbits-startos)
3. Provide code examples

### Migrating Services

```
I need to migrate a v0.3.x service to v0.4.0. What's the process?
```

Claude will:
1. Reference the migration section in common patterns
2. Provide step-by-step guidance
3. Point to relevant example services

## Next Steps

Once the server is working:

1. **Explore Documentation** - Ask Claude to explain SDK concepts
2. **Study Examples** - Ask about specific example services
3. **Search Patterns** - Find implementation patterns
4. **Start Building** - Create your first service with guidance

## Getting Help

**Server Issues:**
- Check logs in `~/.config/Claude/logs/` (Linux) or `~/Library/Logs/Claude/` (macOS)
- Run `npm run inspect` to test outside of Claude Desktop
- Verify Node.js version: `node --version` (requires ≥18.0.0)

**Documentation Issues:**
- Create an issue in the repository
- Check that submodules are initialized: `git submodule update --init --recursive`

**StartOS SDK Questions:**
- Ask Claude with the MCP server connected
- Reference the SDK_API_REFERENCE.md directly
- Check example services in `services/`

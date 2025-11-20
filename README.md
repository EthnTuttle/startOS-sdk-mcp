# StartOS SDK MCP

Model Context Protocol (MCP) server and comprehensive documentation for StartOS service package development using the StartOS SDK v0.4.0.

## Overview

This repository provides AI-assisted development tools and comprehensive documentation for creating StartOS service packages. It includes:

- **MCP Server** - Working Model Context Protocol server for AI assistance
- **Complete API Reference** - Full documentation of StartOS SDK v0.4.0
- **Common Patterns** - Best practices from 21+ production services
- **Example Services** - Real-world implementations as git submodules
- **Agent Instructions** - Guidelines for AI-assisted development

## Quick Start

### Using the MCP Server with Claude Desktop

```bash
# 1. Install dependencies
npm install

# 2. Build the server
npm run build

# 3. Configure Claude Desktop (see INSTALLATION.md for details)
# Add this repo to your claude_desktop_config.json

# 4. Restart Claude Desktop completely

# 5. Start developing with AI assistance!
```

**See [INSTALLATION.md](INSTALLATION.md) for complete setup instructions.**

## Repository Structure

```
startOS-sdk-mcp/
├── README.md                      # This file
├── INSTALLATION.md                # Setup and usage guide
├── AGENT.md                       # Agent instructions
├── SDK_API_REFERENCE.md           # Complete SDK API documentation
├── COMMON_PATTERNS.md             # Patterns from production services
├── MCP_IMPLEMENTATION_PLAN.md     # MCP server implementation plan
├── package.json                   # MCP server dependencies
├── tsconfig.json                  # TypeScript configuration
├── src/                           # MCP server source code
│   ├── index.ts                   # Server entry point
│   ├── resources.ts               # Resource handlers
│   └── utils/
│       └── logger.ts              # Logging (stderr only)
└── services/                      # Example services (git submodules)
    ├── hello-world-startos/       # Simple example (SDK v0.4.0)
    ├── home-assistant-startos/    # Multi-volume example
    ├── bitcoin-core-startos/      # Complex blockchain node
    ├── cln-startos/               # Advanced configuration
    ├── mempool-startos/           # Multi-container service
    ├── lnd-startos/               # P2P service
    ├── electrs-startos/           # Service with dependencies
    ├── lnbits-startos/            # Optional dependencies
    ├── jellyfin-startos/          # Volume pointers
    ├── vaultwarden-startos/       # Password manager
    ├── ghost-startos/             # CMS with database
    ├── jam-startos/               # CoinJoin coordinator
    ├── nostr-rs-relay-startos/    # Nostr relay
    ├── albyhub-startos/           # Lightning wallet
    ├── searxng-startos/           # Meta search engine
    ├── nostrudel-startos/         # Nostr client
    ├── start9-pages-startos/      # Static site hosting
    ├── cal.com-startos/           # Scheduling platform
    ├── lightning-terminal-startos/ # Lightning terminal
    ├── ride-the-lightning-startos/ # Lightning management
    ├── fedimint-startos/          # Federated mint
    └── gitea-startos/             # Git hosting
```

## Documentation

### For Developers

**Start Here:**
1. Read [AGENT.md](AGENT.md) - Overview and usage guide
2. Review [SDK_API_REFERENCE.md](SDK_API_REFERENCE.md) - Complete API docs
3. Study [COMMON_PATTERNS.md](COMMON_PATTERNS.md) - Best practices

**Quick Start:**
```bash
# Clone with submodules
git clone --recursive https://github.com/your-org/startOS-sdk-mcp.git

# Or if already cloned
git submodule update --init --recursive

# Browse example services
cd services/hello-world-startos
```

### For AI Assistants

See [AGENT.md](AGENT.md) for:
- How to assist with service development
- Common tasks and patterns
- Code generation guidelines
- Troubleshooting workflows

## Key Features

### 📚 Comprehensive Documentation

- **SDK API Reference**: Every class, method, type, and pattern documented
- **Common Patterns**: Real-world patterns from 21+ production services
- **Code Examples**: Hundreds of examples from battle-tested services
- **Best Practices**: Recommendations based on systematic analysis

### 🔍 Example Services

All examples are available as git submodules for easy exploration:

**Simple Services** (great for learning):
- `hello-world-startos` - Minimal working example
- `home-assistant-startos` - Multi-volume service

**Advanced Services** (for complex patterns):
- `cln-startos` - 700+ lines of configuration
- `mempool-startos` - Multi-container architecture
- `bitcoin-core-startos` - Complex blockchain node

**Integration Services** (for dependencies):
- `electrs-startos` - Required dependency example
- `lnbits-startos` - Optional dependency patterns
- `jellyfin-startos` - Volume pointer integration

### 🛠️ MCP Implementation Plan

Detailed specification for building development tooling:

**Phase 1: Core Infrastructure**
- MCP server setup
- Resource endpoints
- Documentation access

**Phase 2: Scaffolding Tools**
- Service generation
- Config spec builder
- Dependency manager
- Interface configurator
- Action generator

**Phase 3: Validation Tools**
- Manifest validation
- Config spec validation
- Service linting

**Phase 4: Migration Tools**
- Legacy service analysis
- SDK v0.3.x → v0.4.0 migration
- Automated conversion

**Phase 5-7: Enhancement Tools**
- Code generation helpers
- Documentation generators
- Pattern search and comparison

See [MCP_IMPLEMENTATION_PLAN.md](MCP_IMPLEMENTATION_PLAN.md) for complete details.

## Usage

### For Human Developers

1. **Browse Documentation**
   ```bash
   # Read API reference
   cat SDK_API_REFERENCE.md

   # Study common patterns
   cat COMMON_PATTERNS.md

   # Follow agent guide
   cat AGENT.md
   ```

2. **Explore Examples**
   ```bash
   # Look at simple example
   cd services/hello-world-startos
   cat startos/index.ts

   # Study complex configuration
   cd services/cln-startos
   find startos -name "*.ts"
   ```

3. **Search for Patterns**
   ```bash
   # Find all services using unions
   grep -r "Value.union" services/

   # Find dependency examples
   grep -r "setupDependencies" services/
   ```

### For AI Assistants

When working with StartOS SDK:

1. **Consult Documentation First**
   - Check SDK_API_REFERENCE.md for API details
   - Review COMMON_PATTERNS.md for proven approaches
   - Reference example services for real implementations

2. **Generate Code**
   - Use templates from COMMON_PATTERNS.md
   - Follow file structure conventions
   - Apply type safety best practices

3. **Validate Approaches**
   - Compare with example services
   - Check against common patterns
   - Ensure best practices are followed

4. **Provide Context**
   - Reference specific files with line numbers
   - Point to relevant example services
   - Cite documentation sections

See [AGENT.md](AGENT.md) for detailed instructions.

## Analysis Methodology

This documentation was created through systematic analysis:

1. **SDK Source Analysis**
   - Complete examination of `~/code/start-os/sdk/` on branch v0.4.0-alpha.13
   - Documented all public APIs with source locations
   - Extracted type definitions and patterns

2. **Service Repository Review**
   - Analyzed 21 production services
   - Identified common patterns and variations
   - Cataloged best practices and anti-patterns
   - Found boilerplate candidates

3. **Pattern Extraction**
   - Compared implementation approaches
   - Identified frequently used patterns
   - Documented configuration strategies
   - Analyzed dependency management
   - Studied health check implementations
   - Examined backup/restore strategies

## Development Status

### ✅ Completed

- Repository setup
- Example service collection (21 services as submodules)
- SDK source code analysis
- Systematic service review
- API reference documentation
- Common patterns documentation
- Agent instructions
- MCP implementation plan
- **MCP server Phase 0: Foundation**
  - ✅ STDIO transport server
  - ✅ Proper logging (stderr only)
  - ✅ Resource endpoints (documentation access)
  - ✅ Basic tools (list-examples, search-patterns)

### 🚧 In Progress

- MCP server Phase 1-7: Advanced features (see MCP_IMPLEMENTATION_PLAN.md)
  - Scaffolding tools
  - Validation tools
  - Migration assistants

### 📋 Planned

- Code generation tools
- Validation tools
- Migration assistants
- Interactive scaffolding
- Pattern search tools

## Contributing

### Adding Examples

To add a new example service:

```bash
git submodule add https://github.com/Start9Labs/service-name-startos services/service-name-startos
git commit -m "Add service-name-startos example"
```

### Updating Documentation

When updating docs:
1. Maintain consistent formatting
2. Include code examples
3. Reference source locations
4. Test all code snippets
5. Update table of contents

### Reporting Issues

Found an error or have a suggestion?
1. Check existing issues
2. Create detailed bug report or feature request
3. Include relevant context and examples

## Resources

### Official Documentation

- [StartOS Documentation](https://docs.start9.com/)
- [StartOS GitHub](https://github.com/Start9Labs/start-os)
- [SDK Source](https://github.com/Start9Labs/start-os/tree/master/sdk)

### Example Repositories

All example services are from [Start9Labs GitHub](https://github.com/Start9Labs):
- Each service demonstrates different patterns
- All are production-ready implementations
- Cover wide range of complexity levels

### SDK Source Code

The SDK source is located at `~/code/start-os/sdk/` on branch `v0.4.0-alpha.13`:
- `sdk/base/` - Core SDK functionality
- `sdk/package/` - High-level package building APIs

## License

This documentation repository: MIT License

Individual service examples: See respective LICENSE files in each submodule.

StartOS SDK: See [Start9Labs/start-os LICENSE](https://github.com/Start9Labs/start-os/blob/master/LICENSE)

## Acknowledgments

- Start9Labs for creating StartOS and the SDK
- All contributors to the example services
- The StartOS community for feedback and testing

## Support

- Documentation issues: Create issue in this repository
- SDK issues: [Start9Labs/start-os issues](https://github.com/Start9Labs/start-os/issues)
- Community support: [Start9 Community](https://community.start9.com/)

---

**Version**: 0.1.0
**Last Updated**: 2025-11-18
**SDK Version**: v0.4.0-alpha.13

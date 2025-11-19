# StartOS SDK Development Assistant

This repository contains comprehensive documentation and patterns for developing StartOS service packages using the StartOS SDK v0.4.0.

## Purpose

This agent helps developers create, maintain, and migrate StartOS service packages by providing:

1. **API Reference** - Complete documentation of the StartOS SDK
2. **Common Patterns** - Battle-tested patterns from 21+ production services
3. **Code Generation** - Templates and scaffolding for new services
4. **Migration Assistance** - Tools to upgrade from SDK v0.3.x to v0.4.0
5. **Best Practices** - Recommendations based on analysis of existing services

## Key Resources

### Documentation Files

- **SDK_API_REFERENCE.md** - Comprehensive API documentation for StartOS SDK v0.4.0
  - All SDK classes and methods
  - Type definitions and signatures
  - Usage examples
  - Location references to source code

- **COMMON_PATTERNS.md** - Patterns observed across 21+ service repositories
  - Project structure templates
  - Configuration patterns
  - Dependency management
  - Health check strategies
  - Backup/restore approaches
  - Version management
  - Boilerplate code
  - Best practices and anti-patterns

- **MCP_IMPLEMENTATION_PLAN.md** - Detailed plan for MCP tooling
  - Tool specifications
  - Implementation priorities
  - Architecture design
  - Development roadmap

### Example Services

All example services are available in the `services/` directory as git submodules:

**Simple Services** (good starting points):
- `services/hello-world-startos/` - Minimal example with SDK v0.4.0
- `services/home-assistant-startos/` - Simple service with 2 volumes

**Complex Services** (advanced patterns):
- `services/bitcoin-core-startos/` - Blockchain node with complex health checks
- `services/cln-startos/` - Lightning node with 700+ lines of config
- `services/mempool-startos/` - Multi-container service with dependencies
- `services/lnd-startos/` - P2P service with custom backups

**Integration Services** (dependency patterns):
- `services/electrs-startos/` - Requires bitcoind
- `services/lnbits-startos/` - Optional dependencies on lnd/cln
- `services/jellyfin-startos/` - Optional volume pointers

## How to Use This Agent

### For New Service Development

1. **Start with boilerplate**
   ```
   "Create a new StartOS service for [service-name]"
   ```
   The agent will generate:
   - Standard `package.json`
   - Directory structure
   - Basic manifest
   - Boilerplate files (sdk.ts, index.ts, etc.)

2. **Define your manifest**
   ```
   "Help me configure the manifest for [service-name]"
   ```
   Provide: service name, description, upstream URL, ports, volumes

3. **Setup configuration**
   ```
   "Create a config spec with [list requirements]"
   ```
   The agent will suggest appropriate Value types and patterns

4. **Configure networking**
   ```
   "Setup interfaces for HTTP UI on port 8080 and API on port 8081"
   ```

5. **Add dependencies**
   ```
   "Add a required dependency on bitcoind"
   ```

6. **Implement health checks**
   ```
   "Add health check for port 8080"
   ```

7. **Setup backups**
   ```
   "Configure backup for volumes: main, config"
   ```

### For Migrating Services

1. **Analyze existing service**
   ```
   "Analyze the legacy service at [path] and create migration plan"
   ```

2. **Generate new structure**
   ```
   "Migrate this v0.3.x service to v0.4.0 SDK"
   ```

3. **Convert manifest**
   ```
   "Convert this manifest.yaml to TypeScript setupManifest()"
   ```

4. **Migrate procedures**
   ```
   "Convert these script-based procedures to SDK functions"
   ```

### For Maintenance Tasks

1. **Version bumping**
   ```
   "Bump version to 1.2.0 with release notes"
   ```

2. **Add new features**
   ```
   "Add a new action to reset the password"
   ```

3. **Update dependencies**
   ```
   "Update bitcoind dependency version range to >=24.0.0"
   ```

4. **Troubleshooting**
   ```
   "Why is my health check failing?"
   "How do I debug dependency configuration?"
   ```

## Common Tasks

### Creating Input Specifications

**Password field:**
```typescript
password: Value.text({
  name: 'Password',
  required: true,
  masked: true,
  default: { charset: 'a-zA-Z0-9', len: 22 }
})
```

**Port number:**
```typescript
port: Value.number({
  name: 'Port',
  required: true,
  integer: true,
  default: 8080,
  min: 1024,
  max: 65535
})
```

**Union type (conditional config):**
```typescript
mode: Value.union({
  name: 'Mode',
  default: 'simple',
  variants: Variants.of({
    simple: {
      name: 'Simple',
      spec: InputSpec.of({})
    },
    advanced: {
      name: 'Advanced',
      spec: InputSpec.of({
        /* advanced fields */
      })
    }
  })
})
```

**Dependency pointer:**
```typescript
{
  'bitcoin-rpc-url': {
    type: 'pointer',
    subtype: 'package',
    'package-id': 'bitcoind',
    target: 'tor-address',
    interface: 'rpc'
  }
}
```

### Setting Up Daemons

**Basic daemon:**
```typescript
return sdk.Daemons.of({ effects, started })
  .addDaemon('app', {
    subcontainer: await sdk.SubContainer.of(
      effects,
      { imageId: 'main' },
      sdk.Mounts.of().addVolume('main', '/data'),
      'app-container'
    ),
    exec: {
      command: ['app', '--config', '/data/config.json']
    },
    ready: {
      display: 'Application',
      fn: () => sdk.healthCheck.checkPortListening(effects, 8080, {
        successMessage: 'App is ready',
        errorMessage: 'App not responding'
      })
    },
    requires: []
  })
```

### Configuring Backups

**Simple:**
```typescript
export const { createBackup, restoreBackup } = sdk.setupBackups(
  async () => sdk.Backups.ofVolumes('main')
)
```

**With exclusions:**
```typescript
return sdk.Backups.ofVolumes('main', 'config')
  .setOptions({
    exclude: ['cache/', '*.log', 'tmp/']
  })
```

**With hooks:**
```typescript
return sdk.Backups.ofVolumes('main')
  .setPreBackup(async (effects) => {
    // Stop writes, flush buffers
  })
  .setPostBackup(async (effects) => {
    // Resume operations
  })
```

## Architecture Overview

### SDK v0.4.0 Structure

```
@start9labs/start-sdk
├── StartSdk (main class)
│   ├── setupManifest()
│   ├── setupMain()
│   ├── setupInterfaces()
│   ├── setupDependencies()
│   ├── setupBackups()
│   ├── setupInit()
│   ├── setupUninit()
│   ├── Actions
│   │   ├── Action.withInput()
│   │   └── Action.withoutInput()
│   ├── InputSpec
│   │   ├── Value.*
│   │   └── List.*
│   ├── Daemons
│   │   ├── addDaemon()
│   │   ├── addHealthCheck()
│   │   └── addOneshot()
│   ├── SubContainer
│   │   ├── of()
│   │   ├── withTemp()
│   │   ├── exec()
│   │   └── execFail()
│   ├── VersionGraph
│   │   └── VersionInfo
│   └── Effects (OS capabilities)
```

### Service Package Structure

```
startos/
├── index.ts              # Exports all components
├── sdk.ts                # SDK initialization
├── manifest.ts           # Service metadata
├── main.ts               # Daemon configuration
├── interfaces.ts         # Network interfaces
├── dependencies.ts       # Service dependencies
├── backups.ts            # Backup/restore
├── utils.ts              # Shared constants
├── actions/
│   └── index.ts          # Custom actions
├── init/
│   └── index.ts          # Initialization
└── install/
    ├── versionGraph.ts   # Version management
    └── versions/
        ├── index.ts
        └── v*.ts         # Version definitions
```

## Development Workflow

### 1. Initialize Project

```bash
npm init
npm install @start9labs/start-sdk
npm install -D @types/node @vercel/ncc prettier typescript
```

### 2. Create File Structure

```bash
mkdir -p startos/{actions,init,install/versions}
touch startos/{index,sdk,manifest,main,interfaces,dependencies,backups,utils}.ts
touch startos/actions/index.ts
touch startos/init/index.ts
touch startos/install/{versionGraph,versions/index,versions/v0.4.0.0}.ts
```

### 3. Implement Components

Follow the order:
1. **manifest.ts** - Service metadata
2. **install/versions/v*.ts** - Version definition
3. **install/versionGraph.ts** - Version graph
4. **sdk.ts** - SDK initialization
5. **dependencies.ts** - Dependencies
6. **interfaces.ts** - Network interfaces
7. **actions/index.ts** - Actions
8. **main.ts** - Daemon setup
9. **backups.ts** - Backup strategy
10. **init/index.ts** - Init script
11. **index.ts** - Export all

### 4. Build

```bash
npm run build
```

This compiles TypeScript and bundles with ncc into `javascript/` directory.

### 5. Package

```bash
make
```

Creates `.s9pk` package file.

### 6. Test

Install package on StartOS device and test:
- Installation
- Configuration
- Service startup
- Health checks
- Actions
- Backup/restore
- Upgrade path

## Tips for Success

### 1. Start Simple
- Begin with hello-world-startos as template
- Add complexity incrementally
- Test each component before moving to next

### 2. Use Type Safety
- Let TypeScript catch errors at compile time
- Use SDK builder patterns for type inference
- Define types for complex configurations

### 3. Follow Patterns
- Reference COMMON_PATTERNS.md for proven approaches
- Look at similar services for inspiration
- Don't reinvent the wheel

### 4. Test Thoroughly
- Test fresh install
- Test upgrades from previous versions
- Test backup and restore
- Test with and without dependencies
- Test health checks under various conditions

### 5. Document Well
- Write clear release notes
- Document configuration options
- Provide helpful error messages
- Include warnings for destructive actions

## Troubleshooting

### Build Errors

**"Cannot find module '@start9labs/start-sdk'"**
- Run `npm install`
- Check package.json has correct dependency version

**TypeScript compilation errors**
- Run `npm run check` to see all errors
- Ensure tsconfig.json is properly configured
- Check import paths are correct

### Runtime Errors

**Service won't start**
- Check health checks are passing
- Verify container image is accessible
- Check volume mounts are correct
- Look at service logs

**Dependency issues**
- Verify dependency is installed and running
- Check version range is compatible
- Ensure required health checks exist
- Test dependency configuration

**Network issues**
- Verify port is not already in use
- Check interface configuration
- Ensure MultiHost IDs are unique
- Test with both Tor and LAN addresses

### Common Mistakes

1. **Forgetting to export from index.ts**
   - Must export: manifest, main, init, uninit, createBackup, actions

2. **Not initializing SDK**
   - Must call `StartSdk.of().withManifest(manifest).build(true)`

3. **Missing health checks**
   - All daemons should have health checks
   - Use appropriate check type for your service

4. **Incorrect volume paths**
   - Verify paths match between manifest and code
   - Check mount points in SubContainer

5. **Dependency configuration**
   - Manifest must list all dependencies
   - setupDependencies must return all runtime dependencies
   - Version ranges should be appropriate

## Getting Help

### Documentation Priority

1. Check **SDK_API_REFERENCE.md** for API documentation
2. Review **COMMON_PATTERNS.md** for examples
3. Look at **services/** for real implementations
4. Ask the agent specific questions

### Example Questions

- "How do I implement [specific feature]?"
- "Show me an example of [pattern] from existing services"
- "What's the best way to [task]?"
- "Why isn't [component] working?"
- "How do services like [example-service] handle [scenario]?"

### Source Code References

The agent can point you to specific locations:
- SDK source: `~/code/start-os/sdk/`
- Example services: `/home/ethan/code/startOS-sdk-mcp/services/`
- Specific files with line numbers for precise reference

## Advanced Topics

### Custom Migrations

Complex version upgrades may require custom migration logic. See:
- `COMMON_PATTERNS.md` - Version Management section
- `services/bitcoin-core-startos/` - Migration examples

### Complex Configuration

Services with many options may need:
- Deeply nested objects
- Union types for conditional config
- List of objects with validation
- Custom validation logic

See `services/cln-startos/` for advanced configuration patterns.

### Multi-Container Services

Services requiring multiple containers:
- Define multiple images in manifest
- Create SubContainer for each
- Coordinate with daemon dependencies
- Chain health checks appropriately

See `services/mempool-startos/` for multi-container architecture.

### Integration Patterns

Services integrating with others:
- Use pointers for configuration sharing
- Implement dependency checks
- Support auto-configuration
- Provide helpful error messages

See `services/electrs-startos/`, `services/lnbits-startos/` for integration patterns.

## Contributing

When adding new patterns or examples:

1. Update relevant documentation files
2. Add clear examples with explanations
3. Reference source code locations
4. Test patterns in real services
5. Document any gotchas or edge cases

## References

- StartOS Documentation: https://docs.start9.com/
- StartOS GitHub: https://github.com/Start9Labs/start-os
- SDK Source: ~/code/start-os/sdk/
- Example Services: /home/ethan/code/startOS-sdk-mcp/services/

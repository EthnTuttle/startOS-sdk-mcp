# StartOS SDK MCP Implementation Plan

## Overview

This document outlines the implementation plan for an MCP (Model Context Protocol) server that provides tooling and assistance for StartOS service package development.

## Goals

1. **Reduce Boilerplate** - Automate repetitive code generation
2. **Guide Best Practices** - Suggest proven patterns from existing services
3. **Accelerate Development** - Provide quick scaffolding and templates
4. **Simplify Migration** - Assist with SDK version upgrades
5. **Improve Quality** - Validate configurations and catch common mistakes

## MCP Server Architecture

### Server Type: Tools + Resources

The MCP server will provide:
- **Tools** - Executable functions for code generation, validation, etc.
- **Resources** - Access to documentation, patterns, and examples
- **Prompts** - Templated workflows for common tasks

### Technology Stack

- **Runtime**: Node.js (TypeScript)
- **Framework**: @modelcontextprotocol/sdk
- **Code Generation**: Template engine (Handlebars or EJS)
- **Validation**: JSON Schema + custom validators
- **File System**: Node fs/promises for reading examples

## Implementation Phases

### Phase 1: Core Infrastructure (Priority: HIGH)

#### 1.1 MCP Server Setup

**Files:**
```
src/
├── index.ts              # MCP server entry point
├── server.ts             # Server implementation
├── tools/                # Tool implementations
├── resources/            # Resource handlers
├── prompts/              # Prompt templates
├── templates/            # Code templates
├── validators/           # Validation logic
└── utils/                # Shared utilities
```

**Configuration:**
```json
{
  "name": "startos-sdk",
  "version": "0.1.0",
  "mcpServers": {
    "startos-sdk": {
      "command": "node",
      "args": ["dist/index.js"]
    }
  }
}
```

#### 1.2 Resource Endpoints

Provide read-only access to documentation and examples:

**Resources:**
- `startos://docs/api-reference` - SDK API documentation
- `startos://docs/patterns` - Common patterns
- `startos://docs/agent` - Agent instructions
- `startos://examples/list` - List of example services
- `startos://examples/{service-name}` - Specific service code
- `startos://examples/{service-name}/manifest` - Service manifest
- `startos://examples/{service-name}/actions` - Service actions
- `startos://sdk/source/{module}` - SDK source code

**Implementation:**
```typescript
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'startos://docs/api-reference',
        name: 'StartOS SDK API Reference',
        mimeType: 'text/markdown'
      },
      // ... more resources
    ]
  }
})

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri
  // Parse URI and return content
})
```

### Phase 2: Scaffolding Tools (Priority: HIGH)

#### 2.1 Tool: scaffold-service

Create complete service structure from scratch.

**Input Schema:**
```typescript
{
  serviceName: string,           // e.g., "my-service"
  upstreamUrl: string,           // e.g., "https://github.com/project/repo"
  shortDescription: string,      // Max 80 chars
  longDescription: string,       // Max 500 chars
  license: string,               // e.g., "MIT"
  initialVersion: string,        // e.g., "0.1.0"
  dockerImage?: string,          // e.g., "myorg/myservice:latest"
  ports?: number[],              // e.g., [8080, 8081]
  volumes?: string[],            // e.g., ["main", "config"]
  requiresDependencies?: string[] // e.g., ["bitcoind"]
}
```

**Output:**
- Complete directory structure
- All boilerplate files with customized content
- package.json
- tsconfig.json
- Dockerfile template
- Makefile
- README.md

**Implementation:**
```typescript
tools.push({
  name: 'scaffold-service',
  description: 'Generate complete service package structure',
  inputSchema: {
    type: 'object',
    properties: {
      serviceName: { type: 'string' },
      upstreamUrl: { type: 'string', format: 'uri' },
      // ... more properties
    },
    required: ['serviceName', 'upstreamUrl', ...]
  }
})

async function scaffoldService(params: ScaffoldParams): Promise<string> {
  const serviceId = kebabCase(params.serviceName)
  const outputDir = path.join(process.cwd(), `${serviceId}-startos`)

  // Create directory structure
  await createDirectories(outputDir)

  // Generate files from templates
  await generatePackageJson(outputDir, params)
  await generateManifest(outputDir, params)
  await generateSdk(outputDir, params)
  // ... more files

  return `Created service package at ${outputDir}`
}
```

#### 2.2 Tool: generate-config-spec

Interactive config specification builder.

**Input Schema:**
```typescript
{
  fields: Array<{
    name: string,
    type: 'text' | 'number' | 'toggle' | 'select' | 'textarea' | 'object' | 'union' | 'list',
    required?: boolean,
    default?: any,
    description?: string,
    // Type-specific options
    options?: {
      // For number
      min?: number,
      max?: number,
      integer?: boolean,
      units?: string,

      // For text
      masked?: boolean,
      patterns?: Array<{ regex: string, description: string }>,
      generate?: { charset: string, len: number },

      // For select/multiselect
      values?: Record<string, string>,

      // For object
      spec?: ConfigSpec,

      // For union
      variants?: Record<string, { name: string, spec: ConfigSpec }>,

      // For list
      itemType?: string,
      itemSpec?: ConfigSpec
    }
  }>
}
```

**Output:**
- TypeScript code for InputSpec.of()
- Fully typed and formatted

**Example:**
```typescript
// Input
{
  fields: [
    {
      name: 'port',
      type: 'number',
      required: true,
      default: 8080,
      description: 'HTTP port',
      options: { min: 1024, max: 65535, integer: true }
    },
    {
      name: 'password',
      type: 'text',
      required: true,
      description: 'Admin password',
      options: {
        masked: true,
        generate: { charset: 'a-zA-Z0-9', len: 22 }
      }
    }
  ]
}

// Output
const inputSpec = sdk.InputSpec.of({
  port: Value.number({
    name: 'HTTP Port',
    required: true,
    integer: true,
    default: 8080,
    min: 1024,
    max: 65535,
    description: 'HTTP port'
  }),
  password: Value.text({
    name: 'Admin password',
    required: true,
    masked: true,
    default: {
      charset: 'a-zA-Z0-9',
      len: 22
    },
    description: 'Admin password'
  })
})
```

#### 2.3 Tool: add-dependency

Add a dependency to an existing service.

**Input Schema:**
```typescript
{
  packageId: string,             // e.g., "bitcoind"
  packageName: string,           // e.g., "Bitcoin Core"
  kind: 'running' | 'exists',
  versionRange: string,          // e.g., ">=23.0.0"
  healthChecks?: string[],       // For 'running' kind
  optional: boolean | 'opt-in' | 'opt-out',
  description: string
}
```

**Output:**
- Updates `startos/dependencies.ts`
- Updates `startos/manifest.ts`
- Formatted code

#### 2.4 Tool: add-interface

Add a network interface to a service.

**Input Schema:**
```typescript
{
  id: string,                    // e.g., "ui"
  name: string,                  // e.g., "Web UI"
  description: string,
  type: 'ui' | 'api' | 'p2p',
  port: number,
  protocol: 'http' | 'https' | 'tcp',
  path?: string,
  masked?: boolean
}
```

**Output:**
- Updates `startos/interfaces.ts`
- Generates MultiHost and interface code

#### 2.5 Tool: add-action

Generate action boilerplate.

**Input Schema:**
```typescript
{
  id: string,                    // e.g., "reset-password"
  name: string,                  // e.g., "Reset Password"
  description: string,
  hasInput: boolean,
  inputSpec?: ConfigSpec,
  allowedStatuses?: 'any' | 'running' | 'stopped',
  group?: string
}
```

**Output:**
- Creates `startos/actions/{action-id}.ts`
- Updates `startos/actions/index.ts`
- Fully formatted code

### Phase 3: Validation Tools (Priority: MEDIUM)

#### 3.1 Tool: validate-manifest

Validate manifest structure and content.

**Input Schema:**
```typescript
{
  manifestPath?: string          // Path to manifest file, default: startos/manifest.ts
}
```

**Checks:**
- Required fields present
- Valid semantic version
- Valid URLs
- Description length limits
- Volume references
- Dependency references
- Hardware requirements

**Output:**
```typescript
{
  valid: boolean,
  errors: Array<{
    field: string,
    message: string,
    severity: 'error' | 'warning'
  }>
}
```

#### 3.2 Tool: validate-config-spec

Validate input specification.

**Input Schema:**
```typescript
{
  configPath?: string            // Path to config file
}
```

**Checks:**
- Valid field types
- Required vs optional consistency
- Default values match types
- Pattern regexes are valid
- Min/max constraints make sense
- Union variants are valid
- List constraints are reasonable

#### 3.3 Tool: lint-service

Comprehensive service linting.

**Checks:**
- All exports present in index.ts
- Manifest matches package.json version
- Dependencies in manifest match setupDependencies
- Interface IDs are unique
- Volume IDs in manifest match mounts
- Health checks reference valid daemons
- Backup volumes exist in manifest

### Phase 4: Migration Tools (Priority: MEDIUM)

#### 4.1 Tool: analyze-legacy-service

Analyze v0.3.x service for migration.

**Input Schema:**
```typescript
{
  servicePath: string            // Path to legacy service
}
```

**Output:**
```typescript
{
  manifest: {
    format: 'yaml' | 'json',
    location: string,
    parsed: any
  },
  procedures: Array<{
    name: string,
    type: string,
    location: string
  }>,
  dependencies: string[],
  healthChecks: string[],
  volumes: string[],
  images: string[],
  migrationComplexity: 'simple' | 'moderate' | 'complex',
  recommendations: string[]
}
```

#### 4.2 Tool: migrate-to-v4

Migrate service to SDK v0.4.0.

**Input Schema:**
```typescript
{
  sourcePath: string,            // Path to v0.3.x service
  targetPath: string,            // Output directory
  preserveGitHistory?: boolean
}
```

**Process:**
1. Analyze legacy service
2. Convert manifest (YAML/JSON → TypeScript)
3. Generate new directory structure
4. Convert procedures to SDK functions
5. Map health checks to new format
6. Generate version graph
7. Create migration scripts
8. Generate README with migration notes

**Output:**
- Complete v0.4.0 service structure
- Migration report with manual steps

### Phase 5: Code Generation Tools (Priority: LOW)

#### 5.1 Tool: generate-dockerfile

Generate Dockerfile template.

**Input Schema:**
```typescript
{
  baseImage: string,             // e.g., "node:18-alpine"
  serviceName: string,
  entrypoint: string[],
  ports: number[],
  volumes: string[]
}
```

#### 5.2 Tool: generate-health-check

Generate health check code.

**Input Schema:**
```typescript
{
  type: 'port' | 'http' | 'custom',
  port?: number,
  url?: string,
  customScript?: string
}
```

#### 5.3 Tool: generate-backup-config

Generate backup configuration.

**Input Schema:**
```typescript
{
  volumes: string[],
  excludes?: string[],
  hooks?: {
    preBackup?: boolean,
    postBackup?: boolean,
    preRestore?: boolean,
    postRestore?: boolean
  }
}
```

### Phase 6: Documentation Tools (Priority: LOW)

#### 6.1 Tool: generate-docs

Generate user documentation from manifest and config.

**Output:**
- instructions.md
- Configuration reference
- Action descriptions
- Dependency requirements

#### 6.2 Tool: generate-release-notes

Generate release notes template.

**Input Schema:**
```typescript
{
  version: string,
  changes: Array<{
    type: 'feature' | 'fix' | 'breaking' | 'docs',
    description: string
  }>
}
```

### Phase 7: Query Tools (Priority: MEDIUM)

#### 7.1 Tool: find-examples

Search example services by criteria.

**Input Schema:**
```typescript
{
  hasFeature?: 'multi-container' | 'complex-config' | 'migrations' | 'p2p' | 'optional-deps',
  usesDependency?: string,
  hasVolumes?: number,
  hasInterfaces?: number
}
```

**Output:**
- List of matching services with descriptions
- Links to relevant files

#### 7.2 Tool: search-patterns

Search for specific patterns across services.

**Input Schema:**
```typescript
{
  pattern: string,               // e.g., "union types", "pointer config", "custom health check"
  limit?: number
}
```

**Output:**
- Services using this pattern
- Code snippets
- File locations

#### 7.3 Tool: compare-services

Compare implementation approaches.

**Input Schema:**
```typescript
{
  services: string[],            // e.g., ["lnd", "cln"]
  aspect: 'config' | 'dependencies' | 'health-checks' | 'backups' | 'all'
}
```

**Output:**
- Side-by-side comparison
- Differences highlighted
- Recommendations

## Prompt Templates

### Prompt: new-service

Interactive service creation workflow.

**Steps:**
1. Gather basic info (name, description, upstream)
2. Configure manifest (ports, volumes, images)
3. Define dependencies
4. Setup interfaces
5. Configure actions
6. Setup health checks
7. Configure backups
8. Generate all files

### Prompt: add-feature

Add a feature to existing service.

**Options:**
- Add action
- Add dependency
- Add interface
- Add volume
- Update configuration

### Prompt: troubleshoot

Diagnostic workflow for common issues.

**Categories:**
- Build errors
- Runtime errors
- Health check failures
- Dependency issues
- Network problems

## Template Library

### Template Structure

```
templates/
├── service/
│   ├── package.json.hbs
│   ├── tsconfig.json.hbs
│   ├── Makefile.hbs
│   ├── Dockerfile.hbs
│   └── startos/
│       ├── index.ts.hbs
│       ├── sdk.ts.hbs
│       ├── manifest.ts.hbs
│       ├── main.ts.hbs
│       ├── interfaces.ts.hbs
│       ├── dependencies.ts.hbs
│       ├── backups.ts.hbs
│       ├── utils.ts.hbs
│       ├── actions/
│       │   └── index.ts.hbs
│       ├── init/
│       │   └── index.ts.hbs
│       └── install/
│           ├── versionGraph.ts.hbs
│           └── versions/
│               ├── index.ts.hbs
│               └── version.ts.hbs
├── actions/
│   ├── with-input.ts.hbs
│   └── without-input.ts.hbs
├── config/
│   ├── text-field.ts.hbs
│   ├── number-field.ts.hbs
│   ├── select-field.ts.hbs
│   ├── union-field.ts.hbs
│   └── list-field.ts.hbs
├── health-checks/
│   ├── port-listening.ts.hbs
│   ├── http-endpoint.ts.hbs
│   └── custom-script.ts.hbs
└── migrations/
    ├── version-info.ts.hbs
    └── migration-script.ts.hbs
```

### Template Variables

Common variables available in all templates:

```typescript
{
  serviceName: string,           // Human-readable
  serviceId: string,             // kebab-case
  serviceTitle: string,          // Title Case
  version: string,
  timestamp: string,
  author: string,
  // ... context-specific variables
}
```

## Testing Strategy

### Unit Tests

Test each tool independently:
- Input validation
- Template rendering
- Code generation
- File operations

### Integration Tests

Test complete workflows:
- Scaffold service → validate → build
- Add dependency → validate
- Migrate service → validate

### Validation Tests

Test against real services:
- Generate service from template
- Compare with hand-written service
- Validate generated service

### Example Tests

```typescript
describe('scaffold-service', () => {
  it('generates valid package.json', async () => {
    const result = await scaffoldService({
      serviceName: 'test-service',
      upstreamUrl: 'https://github.com/test/repo',
      // ... params
    })

    const pkgJson = await fs.readFile(
      path.join(result.path, 'package.json'),
      'utf-8'
    )
    const pkg = JSON.parse(pkgJson)

    expect(pkg.name).toBe('test-service-startos')
    expect(pkg.dependencies).toHaveProperty('@start9labs/start-sdk')
  })

  it('generates valid manifest', async () => {
    // ... test
  })

  it('creates all required files', async () => {
    // ... test
  })
})
```

## Development Roadmap

### Milestone 1: Foundation (Week 1-2)
- ✅ Repository setup
- ✅ Documentation complete
- ✅ Example services gathered
- [ ] MCP server infrastructure
- [ ] Resource endpoints
- [ ] Template library structure

### Milestone 2: Core Tools (Week 3-4)
- [ ] scaffold-service tool
- [ ] generate-config-spec tool
- [ ] add-dependency tool
- [ ] add-interface tool
- [ ] add-action tool
- [ ] Basic templates

### Milestone 3: Validation (Week 5-6)
- [ ] validate-manifest tool
- [ ] validate-config-spec tool
- [ ] lint-service tool
- [ ] Integration with scaffolding

### Milestone 4: Migration (Week 7-8)
- [ ] analyze-legacy-service tool
- [ ] migrate-to-v4 tool
- [ ] Migration templates
- [ ] Test with real services

### Milestone 5: Enhancement (Week 9-10)
- [ ] Query tools (find-examples, search-patterns)
- [ ] Documentation generators
- [ ] Prompt templates
- [ ] Polish and optimization

### Milestone 6: Release (Week 11-12)
- [ ] Comprehensive testing
- [ ] Documentation
- [ ] Example workflows
- [ ] Release v1.0.0

## Usage Examples

### Example 1: Create New Service

```bash
# Using Claude with MCP
Claude: Create a new StartOS service for Nextcloud

Agent:
1. Calls scaffold-service tool
2. Generates complete structure
3. Shows next steps

User: Add a config option for admin password

Agent:
1. Calls generate-config-spec
2. Adds password field to actions/config.ts
3. Formats code

User: Add dependency on filebrowser (optional, opt-in)

Agent:
1. Calls add-dependency
2. Updates dependencies.ts and manifest.ts
3. Shows configuration
```

### Example 2: Migrate Legacy Service

```bash
Claude: Migrate the bitcoind service at ./bitcoin-core-startos to SDK v0.4.0

Agent:
1. Calls analyze-legacy-service
2. Shows migration complexity: "Complex"
3. Lists findings and recommendations

User: Proceed with migration

Agent:
1. Calls migrate-to-v4
2. Generates new structure
3. Lists manual steps required
4. Creates migration checklist
```

### Example 3: Add Feature

```bash
Claude: Add a "reset password" action to my service

Agent:
1. Calls add-action tool
2. Generates action boilerplate
3. Creates action file
4. Updates actions/index.ts
5. Shows implementation TODO
```

## Security Considerations

### File System Access

- Limit write operations to current directory or specified output
- Validate all paths (no directory traversal)
- Confirm before overwriting files

### Code Generation

- Sanitize all template inputs
- Escape special characters
- Validate generated code syntax

### Dependency Management

- Only reference official SDK packages
- Validate dependency versions
- Warn about outdated versions

## Performance Considerations

### Caching

- Cache template compilation
- Cache parsed example services
- Cache SDK source analysis

### Lazy Loading

- Load example services on-demand
- Stream large files
- Paginate search results

### Optimization

- Use async I/O throughout
- Parallel operations where possible
- Minimize redundant parsing

## Future Enhancements

### Visual Service Builder

- Web UI for service creation
- Drag-and-drop interface configuration
- Visual dependency graph
- Real-time validation

### Testing Integration

- Generate test suites
- Mock StartOS environment
- Integration test helpers
- CI/CD templates

### Marketplace Integration

- Validate against marketplace requirements
- Generate marketplace metadata
- Submission checklist
- Version compatibility checking

### IDE Extensions

- VS Code extension
- Real-time validation
- IntelliSense for SDK
- Quick actions

## Conclusion

This MCP implementation will significantly reduce the barrier to entry for StartOS service development by:

1. **Eliminating boilerplate** through intelligent scaffolding
2. **Guiding developers** with proven patterns and examples
3. **Preventing errors** through validation and linting
4. **Accelerating migration** from legacy SDK versions
5. **Improving quality** through automated best practices

The phased approach ensures core functionality is delivered early while allowing for iterative enhancement based on developer feedback.

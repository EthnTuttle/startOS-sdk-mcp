# StartOS SDK Common Patterns

This document describes common patterns observed across StartOS service packages, based on analysis of 21 service repositories.

## Table of Contents

1. [Project Structure](#project-structure)
2. [Manifest Patterns](#manifest-patterns)
3. [Configuration Patterns](#configuration-patterns)
4. [Dependency Patterns](#dependency-patterns)
5. [Interface Patterns](#interface-patterns)
6. [Health Check Patterns](#health-check-patterns)
7. [Backup Patterns](#backup-patterns)
8. [Version Management](#version-management)
9. [Boilerplate Code](#boilerplate-code)

---

## Project Structure

### New SDK (v0.4.0) Services

**Standard Directory Layout:**

```
project-root/
├── Dockerfile                  # Service container image
├── Makefile                   # Build automation
├── package.json               # Node.js dependencies
├── tsconfig.json              # TypeScript configuration
├── startos/                   # StartOS package definition
│   ├── index.ts              # Main exports
│   ├── sdk.ts                # SDK initialization
│   ├── manifest.ts           # Service metadata
│   ├── main.ts               # Daemon configuration
│   ├── interfaces.ts         # Network interfaces
│   ├── dependencies.ts       # Service dependencies
│   ├── backups.ts            # Backup/restore
│   ├── utils.ts              # Shared constants
│   ├── actions/
│   │   └── index.ts          # Custom actions
│   ├── init/
│   │   └── index.ts          # Initialization
│   └── install/
│       ├── versionGraph.ts
│       └── versions/
│           ├── index.ts
│           └── v0.4.0.0.ts
├── scripts/                   # Build/utility scripts
└── assets/                    # Static files (configs, icons)
```

**Example Services:**
- `services/hello-world-startos/`
- `services/home-assistant-startos/`

### Legacy SDK (v0.3.x) Services

**Directory Layout:**

```
project-root/
├── Dockerfile
├── Makefile
├── manifest.yaml              # Service metadata (YAML)
├── scripts/
│   ├── embassy.ts            # All procedures
│   ├── deps.ts               # SDK imports
│   ├── bundle.ts             # Build config
│   └── procedures/
│       ├── getConfig.ts
│       ├── setConfig.ts
│       ├── properties.ts
│       ├── dependencies.ts
│       ├── migrations.ts
│       └── healthChecks.ts
├── docker_entrypoint.sh
└── assets/
```

**Example Services:**
- `services/bitcoin-core-startos/`
- `services/cln-startos/`
- `services/mempool-startos/`

---

## Manifest Patterns

### Basic Manifest Template

```typescript
import { setupManifest } from '@start9labs/start-sdk'

export const manifest = setupManifest({
  id: 'my-service',
  title: 'My Service',
  version: '1.0.0',
  license: 'MIT',
  wrapperRepo: 'https://github.com/Start9Labs/my-service-startos',
  upstreamRepo: 'https://github.com/project/my-service',
  supportSite: 'https://github.com/Start9Labs/my-service-startos/issues',
  marketingSite: 'https://my-service.org',
  donationUrl: null,
  docsUrl: 'https://docs.my-service.org',

  description: {
    short: 'Brief one-line description (max 80 chars)',
    long: 'Detailed multi-line description explaining what the service does, ' +
          'its features, and benefits. (max 500 chars)'
  },

  images: {
    main: {
      source: {
        dockerTag: 'my-service:latest'
      }
    }
  },

  volumes: ['main'],

  dependencies: {},

  hardwareRequirements: {
    arch: ['x86_64', 'aarch64']
  }
})
```

### Multi-Image Pattern

For services requiring multiple containers:

```typescript
images: {
  main: {
    source: { dockerTag: 'my-service:latest' }
  },
  nginx: {
    source: { dockerTag: 'nginx:alpine' }
  },
  database: {
    source: { dockerTag: 'postgres:15' },
    sharedRun: false
  }
}
```

### Alert Messages

```typescript
alerts: {
  install: 'Welcome! Configure your service in the Config menu.',
  start: 'Service is starting. This may take a few minutes.',
  stop: 'Service stopped. Data is preserved.',
  uninstall: 'WARNING: This will delete all service data!'
}
```

---

## Configuration Patterns

### Password Generation

```typescript
password: Value.text({
  name: 'Password',
  required: true,
  masked: true,
  default: {
    charset: 'a-zA-Z0-9',
    len: 22
  }
})
```

### Port Configuration

```typescript
port: Value.number({
  name: 'Port',
  required: true,
  integer: true,
  default: 8080,
  min: 1024,
  max: 65535,
  description: 'The port for the web interface'
})
```

### Dependency Address Pointer

Get Tor/LAN address from another service:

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

### Union Type for Options

```typescript
backup: Value.union({
  name: 'Backup',
  default: 'disabled',
  variants: Variants.of({
    disabled: {
      name: 'Disabled',
      spec: InputSpec.of({})
    },
    enabled: {
      name: 'Enabled',
      spec: InputSpec.of({
        frequency: Value.select({
          name: 'Frequency',
          default: 'daily',
          values: {
            daily: 'Daily',
            weekly: 'Weekly',
            monthly: 'Monthly'
          }
        })
      })
    }
  })
})
```

### List of Text Items

```typescript
allowedIps: List.text(
  {
    name: 'Allowed IP Addresses',
    default: [],
    minLength: 0,
    maxLength: 50,
    description: 'IP addresses allowed to connect'
  },
  {
    placeholder: '192.168.1.1',
    patterns: [{
      regex: '^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$',
      description: 'Must be a valid IP address'
    }]
  }
)
```

### List of Objects

```typescript
users: List.obj(
  {
    name: 'Users',
    default: [],
    minLength: 1,
    description: 'User accounts'
  },
  {
    spec: InputSpec.of({
      username: Value.text({
        name: 'Username',
        required: true
      }),
      password: Value.text({
        name: 'Password',
        required: true,
        masked: true,
        generate: { charset: 'a-zA-Z0-9', len: 16 }
      })
    }),
    displayAs: '{{username}}',
    uniqueBy: 'username'
  }
)
```

---

## Dependency Patterns

### Required Dependency

Service cannot function without this dependency:

```typescript
export const setDependencies = sdk.setupDependencies(
  async ({ effects }) => {
    return {
      'bitcoind': {
        kind: 'running',
        versionRange: '>=23.0.0',
        healthChecks: ['rpc']
      }
    }
  }
)
```

**In manifest:**
```typescript
dependencies: {
  'bitcoind': {
    description: 'Used for blockchain data',
    optional: false,
    s9pk: 'Bitcoin Core'
  }
}
```

### Optional Dependency (Opt-in)

User must explicitly enable:

```typescript
dependencies: {
  'filebrowser': {
    description: 'For serving files from File Browser',
    optional: 'opt-in',
    s9pk: 'File Browser'
  }
}
```

### Optional Dependency (Opt-out)

Enabled by default, user can disable:

```typescript
dependencies: {
  'bitcoind': {
    description: 'Provides blockchain data. Can alternatively use Neutrino.',
    optional: 'opt-out',
    s9pk: 'Bitcoin Core'
  }
}
```

### Multiple Dependencies

```typescript
export const setDependencies = sdk.setupDependencies(
  async ({ effects }) => {
    return {
      'bitcoind': {
        kind: 'running',
        versionRange: '>=23.0.0',
        healthChecks: ['rpc']
      },
      'electrs': {
        kind: 'running',
        versionRange: '>=0.9.0',
        healthChecks: ['electrum']
      }
    }
  }
)
```

---

## Interface Patterns

### Single HTTP Interface

Most common pattern:

```typescript
export const setInterfaces = sdk.setupInterfaces(
  async ({ effects }) => {
    const uiMulti = sdk.MultiHost.of(effects, 'ui-multi')
    const uiMultiOrigin = await uiMulti.bindPort(uiPort, {
      protocol: 'http'
    })

    const ui = sdk.createInterface(effects, {
      name: 'Web UI',
      id: 'ui',
      description: 'The primary web interface',
      type: 'ui',
      masked: false,
      schemeOverride: null,
      username: null,
      path: '',
      query: {}
    })

    return [await uiMultiOrigin.export([ui])]
  }
)
```

### Multiple Interfaces (UI + API)

```typescript
export const setInterfaces = sdk.setupInterfaces(
  async ({ effects }) => {
    const uiMulti = sdk.MultiHost.of(effects, 'ui-multi')
    const uiOrigin = await uiMulti.bindPort(8080, { protocol: 'http' })

    const apiMulti = sdk.MultiHost.of(effects, 'api-multi')
    const apiOrigin = await apiMulti.bindPort(8081, { protocol: 'http' })

    const ui = sdk.createInterface(effects, {
      name: 'Web UI',
      id: 'ui',
      description: 'User interface',
      type: 'ui',
      masked: false,
      schemeOverride: null,
      username: null,
      path: '',
      query: {}
    })

    const api = sdk.createInterface(effects, {
      name: 'API',
      id: 'api',
      description: 'REST API',
      type: 'api',
      masked: false,
      schemeOverride: null,
      username: null,
      path: '/api',
      query: {}
    })

    return [
      await uiOrigin.export([ui]),
      await apiOrigin.export([api])
    ]
  }
)
```

### P2P Interface

For peer-to-peer connections:

```typescript
const p2pMulti = sdk.MultiHost.of(effects, 'p2p-multi')
const p2pOrigin = await p2pMulti.bindPort(9735, { protocol: 'tcp' })

const p2p = sdk.createInterface(effects, {
  name: 'P2P',
  id: 'p2p',
  description: 'Peer-to-peer network interface',
  type: 'p2p',
  masked: false,
  schemeOverride: null,
  username: null,
  path: '',
  query: {}
})
```

---

## Health Check Patterns

### Port Listening Check

```typescript
.addDaemon('web-server', {
  subcontainer,
  exec: { command: ['nginx', '-g', 'daemon off;'] },
  ready: {
    display: 'Web Server',
    fn: () => sdk.healthCheck.checkPortListening(effects, 80, {
      successMessage: 'Web server is ready',
      errorMessage: 'Web server not responding'
    }),
    gracePeriod: 5000
  },
  requires: []
})
```

### HTTP Endpoint Check

```typescript
ready: {
  display: 'API',
  fn: () => sdk.healthCheck.checkWebUrl(
    effects,
    'http://localhost:8080/health',
    {
      successMessage: 'API is healthy',
      errorMessage: 'API health check failed'
    }
  )
}
```

### Custom Script Check

```typescript
ready: {
  display: 'Database',
  fn: async () => {
    const result = await subcontainer.exec([
      'psql',
      '-U', 'postgres',
      '-c', 'SELECT 1'
    ])

    if (result.exitCode === 0) {
      return {
        result: 'running',
        message: 'Database is ready'
      }
    } else {
      return {
        result: 'starting',
        message: 'Database is initializing'
      }
    }
  }
}
```

### Multiple Health Checks

```typescript
return sdk.Daemons.of({ effects, started })
  .addDaemon('app', { ... })
  .addHealthCheck('database', {
    ready: {
      display: 'Database Connection',
      fn: () => checkDatabaseConnection()
    },
    requires: ['app']
  })
  .addHealthCheck('sync', {
    ready: {
      display: 'Sync Status',
      fn: () => checkSyncStatus()
    },
    requires: ['app', 'database']
  })
```

---

## Backup Patterns

### Simple Volume Backup

```typescript
export const { createBackup, restoreBackup } = sdk.setupBackups(
  async ({ effects }) => {
    return sdk.Backups.ofVolumes('main')
  }
)
```

### Multiple Volumes

```typescript
return sdk.Backups.ofVolumes('main', 'config', 'data')
```

### With Exclusions

```typescript
return sdk.Backups.ofVolumes('main')
  .setOptions({
    exclude: ['cache/', '*.log', 'tmp/']
  })
```

### With Pre/Post Hooks

```typescript
return sdk.Backups.ofVolumes('main')
  .setPreBackup(async (effects) => {
    // Stop database writes
    await subcontainer.exec(['pg_ctl', 'stop'])
  })
  .setPostBackup(async (effects) => {
    // Resume database
    await subcontainer.exec(['pg_ctl', 'start'])
  })
  .setPreRestore(async (effects) => {
    // Clear existing data
    await subcontainer.exec(['rm', '-rf', '/data/*'])
  })
  .setPostRestore(async (effects) => {
    // Verify restored data
    await subcontainer.exec(['verify-data.sh'])
  })
```

### Custom Sync Paths

```typescript
return sdk.Backups.ofSyncs(
  {
    dataPath: '/media/startos/volumes/main/data',
    backupPath: '/media/startos/backup/main/data',
    options: { delete: true, exclude: ['cache/'] }
  },
  {
    dataPath: '/media/startos/volumes/main/config',
    backupPath: '/media/startos/backup/main/config',
    backupOptions: { exclude: ['*.tmp'] },
    restoreOptions: { delete: false }
  }
)
```

---

## Version Management

### Initial Version

```typescript
import { VersionInfo, VersionGraph } from '@start9labs/start-sdk'

const v1_0_0 = VersionInfo.of({
  version: '1.0.0',
  releaseNotes: 'Initial release',
  migrations: {
    up: IMPOSSIBLE,    // No migration needed for first version
    down: IMPOSSIBLE
  }
})

export const versionGraph = VersionGraph.of({
  current: v1_0_0,
  other: []
})
```

### Version with Migration

```typescript
const v1_1_0 = VersionInfo.of({
  version: '1.1.0',
  releaseNotes: 'Added new features',
  migrations: {
    up: async ({ effects }) => {
      // Migrate from v1.0.0 to v1.1.0
      const subcontainer = await sdk.SubContainer.of(...)
      await subcontainer.exec(['migrate-script.sh'])
    },
    down: async ({ effects }) => {
      // Rollback from v1.1.0 to v1.0.0
      const subcontainer = await sdk.SubContainer.of(...)
      await subcontainer.exec(['rollback-script.sh'])
    }
  }
})

export const versionGraph = VersionGraph.of({
  current: v1_1_0,
  other: [v1_0_0]
})
```

### Custom Migration Path

```typescript
const v2_0_0 = VersionInfo.of({
  version: '2.0.0',
  releaseNotes: 'Major update with breaking changes',
  migrations: {
    up: async ({ effects }) => {
      // Default migration from v1.x.x
    },
    down: IMPOSSIBLE,  // Can't downgrade from v2.0.0

    other: {
      // Special migration from v1.5.x
      '>=1.5.0 <1.6.0': {
        up: async ({ effects }) => {
          // Custom migration for v1.5.x users
        }
      }
    }
  }
})
```

### Pre-install Hook

```typescript
export const versionGraph = VersionGraph.of({
  current: v1_0_0,
  other: [],

  preInstall: async (effects, kind) => {
    if (kind === 'install') {
      // Only runs on fresh install
      const subcontainer = await sdk.SubContainer.of(...)
      await subcontainer.exec(['init-db.sh'])
    }
  }
})
```

### Uninstall Hook

```typescript
export const versionGraph = VersionGraph.of({
  current: v1_0_0,
  other: [],

  uninstall: async (effects, target) => {
    if (target === 'remove') {
      // Only runs on actual uninstall (not on update)
      const subcontainer = await sdk.SubContainer.of(...)
      await subcontainer.exec(['cleanup.sh'])
    }
  }
})
```

---

## Boilerplate Code

### Standard package.json

```json
{
  "scripts": {
    "build": "rm -rf ./javascript && ncc build startos/index.ts -o ./javascript",
    "prettier": "prettier --write startos",
    "check": "tsc --noEmit"
  },
  "dependencies": {
    "@start9labs/start-sdk": "^0.4.0-beta.43"
  },
  "devDependencies": {
    "@types/node": "^22.19.0",
    "@vercel/ncc": "^0.38.4",
    "prettier": "^3.6.2",
    "typescript": "^5.9.3"
  },
  "prettier": {
    "trailingComma": "all",
    "tabWidth": 2,
    "semi": false,
    "singleQuote": true
  }
}
```

### SDK Initialization (sdk.ts)

```typescript
import { StartSdk } from '@start9labs/start-sdk'
import { manifest } from './manifest'

export const sdk = StartSdk.of().withManifest(manifest).build(true)
```

### Index File (index.ts)

```typescript
export { manifest } from './manifest'
export { main } from './main'
export { createBackup, restoreInit } from './backups'
export { init } from './init'
export { uninit } from './install/versionGraph'
export { actions } from './actions'
```

### Utils File

```typescript
export const uiPort = 8080
export const apiPort = 8081
```

### Basic Dependencies

```typescript
import { sdk } from './sdk'

export const setDependencies = sdk.setupDependencies(
  async ({ effects }) => ({})
)
```

### Basic Actions

```typescript
import { sdk } from '../sdk'

export const actions = sdk.Actions.of()
```

### Basic Init

```typescript
import { sdk } from '../sdk'
import { versionGraph } from '../install/versionGraph'
import { setDependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { actions } from '../actions'

export const init = sdk.setupInit(
  versionGraph,
  setDependencies,
  setInterfaces,
  actions
)
```

---

## Best Practices

### 1. Separation of Concerns
- Keep manifest metadata separate from runtime logic
- Organize code by feature (interfaces, dependencies, actions)
- Use dedicated files for complex configurations

### 2. Type Safety
- Leverage TypeScript for compile-time checking
- Use SDK builder patterns for type inference
- Define custom types for complex configurations

### 3. Progressive Complexity
- Start with minimal boilerplate
- Add features incrementally
- Keep simple services simple

### 4. Configuration
- Generate secure defaults (passwords, API keys)
- Validate user input with patterns
- Provide helpful descriptions and warnings
- Use pointers for inter-service configuration

### 5. Health Checks
- Start with simple port checks
- Add custom checks for critical functionality
- Use grace periods for slow-starting services
- Chain dependent health checks with `requires`

### 6. Backups
- Start with simple volume backups
- Add exclusions for cache/temp files
- Use hooks for database consistency
- Test restore process

### 7. Versioning
- Write clear release notes
- Test migrations thoroughly
- Support both up and down migrations
- Use custom migration paths for complex changes

### 8. Dependencies
- Specify exact health checks required
- Provide helpful error messages
- Support auto-configuration where possible
- Document optional dependencies clearly

---

## Anti-Patterns to Avoid

### Don't: Hard-code Configuration
```typescript
// Bad
const rpcUrl = 'http://bitcoind:8332'

// Good
const config = await getConfig(effects)
const rpcUrl = config.bitcoinRpcUrl
```

### Don't: Skip Health Checks
```typescript
// Bad
.addDaemon('app', {
  subcontainer,
  exec: { command: ['app'] },
  ready: undefined,  // No health check!
  requires: []
})

// Good
.addDaemon('app', {
  subcontainer,
  exec: { command: ['app'] },
  ready: {
    display: 'Application',
    fn: () => sdk.healthCheck.checkPortListening(effects, 8080, ...)
  },
  requires: []
})
```

### Don't: Ignore Migration Errors
```typescript
// Bad
up: async ({ effects }) => {
  await runMigration().catch(() => {})  // Silently fail
}

// Good
up: async ({ effects }) => {
  const result = await runMigration()
  if (result.exitCode !== 0) {
    throw new Error(`Migration failed: ${result.stderr}`)
  }
}
```

### Don't: Over-complicate Backups
```typescript
// Bad (for simple services)
return sdk.Backups.ofSyncs(/* complex custom logic */)

// Good (for simple services)
return sdk.Backups.ofVolumes('main')
```

---

## References

- Example services: `/home/ethan/code/startOS-sdk-mcp/services/`
- SDK API Reference: `SDK_API_REFERENCE.md`
- StartOS Documentation: https://docs.start9.com/

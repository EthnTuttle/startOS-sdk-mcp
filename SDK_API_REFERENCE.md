# StartOS SDK API Reference

## Overview

This document provides a comprehensive reference for the StartOS SDK v0.4.0, a TypeScript library for packaging services for StartOS. The SDK is published as `@start9labs/start-sdk` on npm.

## Table of Contents

1. [SDK Structure](#sdk-structure)
2. [Main API Classes](#main-api-classes)
3. [Manifest Definition](#manifest-definition)
4. [Actions & Input Specifications](#actions--input-specifications)
5. [Dependencies](#dependencies)
6. [Service Interfaces](#service-interfaces)
7. [Health Checks & Daemons](#health-checks--daemons)
8. [Backup & Restore](#backup--restore)
9. [Version Management](#version-management)
10. [Lifecycle Hooks](#lifecycle-hooks)
11. [SubContainers](#subcontainers)
12. [Effects System](#effects-system)

---

## SDK Structure

The SDK consists of two packages:
- `@start9labs/start-sdk-base` - Core types and utilities
- `@start9labs/start-sdk` - High-level package building APIs

Location: `~/code/start-os/sdk/`

### Package Exports

```typescript
import {
  StartSdk,           // Main SDK class
  S9pk,              // Package format handler
  Version,           // Version utilities
  VersionRange,
  ExtendedVersion,
  inputSpec,         // Input specification builders
  ISB,               // Input Spec Builder namespace
  IST,               // Input Spec Types namespace
  types,             // Type definitions
  T,                 // Alias for types
  matches,           // Pattern matching (ts-matches)
  utils,             // Utility functions
  yaml,              // YAML parser
  toml,              // TOML parser
  Daemons,           // Daemon management
  SubContainer,      // Container utilities
  FileHelper,        // File operations
  setupManifest,     // Manifest builder
  buildManifest,     // Manifest finalizer
} from '@start9labs/start-sdk'
```

---

## Main API Classes

### StartSdk

**Location:** `~/code/start-os/sdk/package/lib/StartSdk.ts:1`

The primary entry point for building StartOS packages.

#### Initialization

```typescript
import { StartSdk } from '@start9labs/start-sdk'
import { manifest } from './manifest'

export const sdk = StartSdk.of()
  .withManifest(manifest)
  .build(isReady: boolean)
```

#### Key Methods

##### Manifest & Versioning
- `setupManifest<Manifest>(manifest)` - Define package metadata
- `buildManifest(versions, manifest)` - Build final manifest with version graph
- `getDataVersion(effects)` - Get current data version
- `setDataVersion(effects, version)` - Set data version

##### Actions
- `Action.withInput()` - Create action with form input
- `Action.withoutInput()` - Create action without form input
- `Actions.of()` - Create action collection

##### Service Interfaces
- `createInterface(effects, options)` - Define UI/API/P2P interfaces
- `MultiHost.of(effects, id)` - Create multi-host for binding ports
- `setupInterfaces(fn)` - Setup interface configuration

##### Dependencies
- `setupDependencies(fn)` - Define service dependencies
- `checkDependencies(effects, packageIds?)` - Check dependency status

##### Health Checks
- `healthCheck.checkPortListening()` - Check if port is listening
- `healthCheck.checkWebUrl()` - Check web endpoint health
- `healthCheck.runHealthScript()` - Run custom health script

##### Backup & Restore
- `setupBackups(options)` - Configure backup strategy
- `Backups.ofVolumes(...volumes)` - Backup specific volumes
- `Backups.ofSyncs(...syncs)` - Custom backup syncs

##### Daemons & Main Function
- `setupMain(fn)` - Define main container entrypoint
- `Daemons.of({ effects, started })` - Create daemon manager
- `Daemon.of()` - Create individual daemon

##### Init/Uninit Lifecycle
- `setupInit(...scripts)` - Define initialization scripts
- `setupUninit(...scripts)` - Define uninitialization scripts

##### SubContainers
- `SubContainer.of(effects, image, mounts, name)` - Create subcontainer
- `SubContainer.withTemp(effects, image, mounts, name, fn)` - Temporary subcontainer

---

## Manifest Definition

**Location:** `~/code/start-os/sdk/base/lib/types/ManifestTypes.ts:1`

### setupManifest()

```typescript
import { setupManifest } from '@start9labs/start-sdk'

export const manifest = setupManifest({
  id: string,                    // Unique package identifier (lowercase, hyphens)
  title: string,                 // Human readable name
  version: string,               // Semantic version
  license: string,               // SPDX license identifier
  wrapperRepo: string,           // Package repository URL
  upstreamRepo: string,          // Upstream project URL
  supportSite: string,           // Support URL
  marketingSite: string,         // Marketing URL
  donationUrl: string | null,    // Donation URL (optional)
  docsUrl: string,               // Documentation URL

  description: {
    short: string,               // Max 80 chars
    long: string                 // Max 500 chars
  },

  osVersion?: string,            // StartOS version requirement (e.g., '>=0.4.0')

  images: {
    [imageId: string]: {
      source: {
        dockerTag?: string,      // Docker image tag
        dockerfile?: string,     // Path to Dockerfile
        buildArgs?: Record<string, string>
      },
      sharedRun?: boolean        // Share /run directory with host
    }
  },

  volumes: string[],             // Data volume identifiers

  alerts?: {
    install?: string | null,     // Shown after install
    update?: string | null,      // Shown after update
    uninstall?: string | null,   // Shown before uninstall
    restore?: string | null,     // Shown after restore
    start?: string | null,       // Shown after start
    stop?: string | null         // Shown after stop
  },

  dependencies: {
    [packageId: string]: {
      description: string,       // Why this dependency is needed
      optional: boolean,         // Can service run without it?
      s9pk: string              // Package name
    }
  },

  hardwareRequirements?: {
    device?: DeviceFilter[],     // Specific hardware requirements
    ram?: number | null,         // RAM in MB
    arch?: string[] | null       // ['x86_64', 'aarch64']
  }
})
```

### buildManifest()

Combines manifest with version graph to create final manifest.

```typescript
import { buildManifest } from '@start9labs/start-sdk'
import { versionGraph } from './install'

export const finalManifest = buildManifest(versionGraph, manifest)
```

---

## Actions & Input Specifications

**Location:** `~/code/start-os/sdk/base/lib/actions/setupActions.ts:1`

Actions are user-invocable operations accessible from the StartOS UI.

### Action.withInput()

For actions that require user input via a form.

```typescript
const action = sdk.Action.withInput<Id, InputSpec>(
  id: Id,

  metadata: MaybeFn<ActionMetadata>,

  inputSpec: InputSpec,

  getInput: async (opts: {
    effects: Effects,
    input: unknown
  }) => Promise<DeepPartial<Input>>,

  run: async (opts: {
    effects: Effects,
    input: Input
  }) => Promise<ActionResult | null>
)
```

#### ActionMetadata

```typescript
{
  name: string,                  // Display name
  description: string,           // What the action does
  warning: string | null,        // Warning shown to user
  allowedStatuses: 'any' | 'running' | 'stopped' | 'not-running',
  group: string | null,          // Group actions together
  visibility: 'enabled' | 'disabled' | 'hidden'
}
```

#### ActionResult

```typescript
{
  version: "1",
  title: string,                 // Result title
  message: string,               // Description of result
  result?: {
    type: 'single' | 'multi',
    value: string | Record<string, ActionResultMember>,
    copyable?: boolean,          // Show copy button
    qr?: boolean,                // Show QR code
    masked?: boolean             // Hide value by default
  }
}
```

### Action.withoutInput()

For actions that don't require user input.

```typescript
const action = sdk.Action.withoutInput<Id>(
  id: Id,
  metadata: MaybeFn<ActionMetadata>,
  run: async (opts: { effects: Effects }) => Promise<ActionResult | null>
)
```

### Actions Collection

```typescript
export const actions = sdk.Actions.of()
  .addAction(configAction)
  .addAction(resetPasswordAction)
  .addAction(viewLogsAction)
```

### Input Specifications

**Location:** `~/code/start-os/sdk/base/lib/actions/input/builder/`

Build type-safe form specifications.

#### InputSpec.of()

```typescript
const inputSpec = sdk.InputSpec.of({
  fieldName: Value.type({ options })
})
```

#### Value Types

##### Value.text()

```typescript
Value.text({
  name: string,
  required: boolean,
  default: string | RandomString | null,
  description?: string,
  warning?: string,
  masked?: boolean,              // Password field
  placeholder?: string,
  minLength?: number,
  maxLength?: number,
  patterns?: Pattern[],          // Regex validation
  inputmode?: 'text' | 'email' | 'url' | 'tel' | 'search' | 'none',
  immutable?: boolean,           // Can't be changed after initial set
  generate?: RandomString        // Auto-generate random value
})
```

**RandomString:**
```typescript
{
  charset: string,               // e.g., 'a-zA-Z0-9'
  len: number                    // Length of generated string
}
```

##### Value.number()

```typescript
Value.number({
  name: string,
  required: boolean,
  default: number | null,
  integer: boolean,              // Must be integer
  description?: string,
  warning?: string,
  min?: number,
  max?: number,
  step?: number,                 // Increment amount
  units?: string,                // Display units (e.g., "MB", "seconds")
  placeholder?: string,
  immutable?: boolean
})
```

##### Value.toggle()

```typescript
Value.toggle({
  name: string,
  default: boolean,
  description?: string,
  warning?: string,
  immutable?: boolean
})
```

##### Value.select()

```typescript
Value.select({
  name: string,
  default: keyof Values & string,
  values: Record<string, string>,  // { key: 'Display Name' }
  description?: string,
  warning?: string,
  immutable?: boolean
})
```

##### Value.multiselect()

```typescript
Value.multiselect({
  name: string,
  default: string[],
  values: Record<string, string>,
  description?: string,
  warning?: string,
  minLength?: number,
  maxLength?: number,
  immutable?: boolean
})
```

##### Value.textarea()

```typescript
Value.textarea({
  name: string,
  required: boolean,
  default: string | null,
  description?: string,
  warning?: string,
  minLength?: number,
  maxLength?: number,
  minRows?: number,              // Default: 3
  maxRows?: number,              // Default: 6
  placeholder?: string,
  immutable?: boolean
})
```

##### Value.color()

```typescript
Value.color({
  name: string,
  required: boolean,
  default: string | null,        // Hex color
  description?: string,
  warning?: string,
  immutable?: boolean
})
```

##### Value.datetime()

```typescript
Value.datetime({
  name: string,
  required: boolean,
  default: string | null,        // ISO format
  description?: string,
  warning?: string,
  inputmode?: 'datetime-local' | 'date' | 'time' | 'month' | 'week',
  min?: string,
  max?: string,
  immutable?: boolean
})
```

##### Value.object()

Nest input specifications.

```typescript
Value.object(
  {
    name: string,
    description?: string
  },
  InputSpec.of({
    nestedField1: Value.text({ ... }),
    nestedField2: Value.number({ ... })
  })
)
```

##### Value.union()

Conditional forms based on user selection.

```typescript
Value.union({
  name: string,
  default: string,               // Default variant key
  variants: Variants.of({
    option1: {
      name: 'Option 1',
      spec: InputSpec.of({ /* fields */ })
    },
    option2: {
      name: 'Option 2',
      spec: InputSpec.of({ /* fields */ })
    }
  }),
  description?: string,
  warning?: string,
  immutable?: boolean
})
```

##### Value.file()

File upload input.

```typescript
Value.file({
  name: string,
  required: boolean,
  extensions: string[],          // e.g., ['.txt', '.json', '.pem']
  description?: string,
  warning?: string
})
```

#### List Types

##### List.text()

```typescript
List.text(
  {
    name: string,
    default?: string[],
    minLength?: number,
    maxLength?: number,
    description?: string,
    warning?: string
  },
  {
    masked?: boolean,
    placeholder?: string,
    minLength?: number,          // Per-item length
    maxLength?: number,
    patterns?: Pattern[],
    inputmode?: string,
    generate?: RandomString
  }
)
```

##### List.obj()

```typescript
List.obj(
  {
    name: string,
    default?: [],
    minLength?: number,
    maxLength?: number,
    description?: string,
    warning?: string
  },
  {
    spec: InputSpec.of({ /* fields */ }),
    displayAs?: string,          // Template for list item display
    uniqueBy?: UniqueBy          // Ensure uniqueness by field
  }
)
```

---

## Dependencies

**Location:** `~/code/start-os/sdk/base/lib/dependencies/setupDependencies.ts:1`

Define dependencies on other StartOS services.

### setupDependencies()

```typescript
export const setDependencies = sdk.setupDependencies(
  async ({ effects }) => {
    return {
      'package-id': {
        kind: 'running' | 'exists',
        versionRange: string,        // e.g., '>=1.0.0 <2.0.0'
        healthChecks: string[]       // For 'running' kind
      }
    }
  }
)
```

**Dependency Kinds:**
- `'running'` - Service must be running and healthy
- `'exists'` - Service must be installed (but not necessarily running)

### checkDependencies()

```typescript
const deps = await sdk.checkDependencies(
  effects,
  packageIds?: string[]          // Check specific packages, or all if omitted
)

// Returns: CheckDependenciesResult[]
type CheckDependenciesResult = {
  packageId: string,
  status: 'met' | 'unmet' | 'error',
  error?: string
}
```

---

## Service Interfaces

**Location:** `~/code/start-os/sdk/base/lib/interfaces/setupInterfaces.ts:1`

Service interfaces expose UIs, APIs, or P2P endpoints.

### setupInterfaces()

```typescript
export const setInterfaces = sdk.setupInterfaces(
  async ({ effects }) => {
    // Create multi-host for binding
    const multiHost = sdk.MultiHost.of(effects, 'ui-multi')

    // Bind port to host
    const origin = await multiHost.bindPort(port: number, {
      protocol: 'http' | 'https',
      ssl?: {
        certificate: string,     // Path to cert
        key: string             // Path to key
      }
    })

    // Create interface
    const ui = sdk.createInterface(effects, {
      name: string,              // Display name
      id: string,                // Unique ID
      description: string,       // What this interface provides
      type: 'ui' | 'api' | 'p2p',
      masked: boolean,           // Hide in UI by default
      schemeOverride: string | null,  // Override URL scheme
      username: string | null,   // HTTP auth username
      path: string,              // URL path
      query: Record<string, string>   // Query parameters
    })

    // Export interface
    const receipt = await origin.export([ui])

    return [receipt]
  }
)
```

**Interface Types:**
- `'ui'` - User interface (opens in browser)
- `'api'` - API endpoint (for programmatic access)
- `'p2p'` - Peer-to-peer connection

---

## Health Checks & Daemons

**Location:** `~/code/start-os/sdk/package/lib/mainFn/Daemons.ts:1`

Daemons are long-running processes that compose your service.

### setupMain()

```typescript
export const main = sdk.setupMain(
  async ({ effects, started }) => {
    const subcontainer = await sdk.SubContainer.of(
      effects,
      { imageId: 'main', sharedRun: false },
      mounts,
      'container-name'
    )

    return sdk.Daemons.of({ effects, started })
      .addDaemon(id, config)
      .addHealthCheck(id, config)
      .addOneshot(id, config)
  }
)
```

### Daemons.addDaemon()

```typescript
.addDaemon(id: string, {
  subcontainer: SubContainer,

  exec: {
    command: string[],           // Command to run
    env?: Record<string, string>,
    workdir?: string
  },

  ready: {
    display: string,             // Display name for health check
    fn: () => Promise<HealthCheckResult>,
    gracePeriod?: number,        // ms to wait before checking
    trigger?: Trigger            // When to run health check
  },

  requires: string[]             // Daemon IDs this depends on
})
```

### Daemons.addHealthCheck()

Add a health check without a daemon process.

```typescript
.addHealthCheck(id: string, {
  ready: {
    display: string,
    fn: () => Promise<HealthCheckResult>
  },
  requires: string[]
})
```

### Daemons.addOneshot()

Run a command once during startup.

```typescript
.addOneshot(id: string, {
  subcontainer: SubContainer,
  exec: {
    command: string[],
    env?: Record<string, string>,
    workdir?: string
  },
  requires: string[]
})
```

### Health Check Functions

#### checkPortListening()

```typescript
sdk.healthCheck.checkPortListening(
  effects,
  port: number,
  {
    successMessage: string,
    errorMessage: string
  }
)
```

#### checkWebUrl()

```typescript
sdk.healthCheck.checkWebUrl(
  effects,
  url: string,
  {
    successMessage: string,
    errorMessage?: string
  }
)
```

#### runHealthScript()

```typescript
sdk.healthCheck.runHealthScript(
  effects,
  script: () => Promise<HealthCheckResult>
)
```

#### HealthCheckResult

```typescript
{
  result: 'starting' | 'running' | 'stopping' | 'stopped',
  message: string
}
```

---

## Backup & Restore

**Location:** `~/code/start-os/sdk/package/lib/backup/Backups.ts:1`

Configure service backup and restore strategies.

### setupBackups()

#### Simple Volume Backup

```typescript
export const { createBackup, restoreBackup } = sdk.setupBackups(
  async ({ effects }) => {
    return sdk.Backups.ofVolumes('main', 'config', 'data')
  }
)
```

#### Backups with Options

```typescript
sdk.Backups.ofVolumes('main', 'data')
  .setOptions({
    delete: boolean,             // Delete files in target not in source
    exclude: string[]            // Patterns to exclude
  })
  .setBackupOptions({
    exclude: string[]            // Additional excludes for backup
  })
  .setRestoreOptions({
    delete: boolean,
    exclude: string[]
  })
```

#### Backups with Hooks

```typescript
sdk.Backups.ofVolumes('main')
  .setPreBackup(async (effects) => {
    // Stop services, flush databases, etc.
  })
  .setPostBackup(async (effects) => {
    // Resume services
  })
  .setPreRestore(async (effects) => {
    // Prepare for restore
  })
  .setPostRestore(async (effects) => {
    // Finalize restore, verify data
  })
```

#### Custom Backup Syncs

```typescript
sdk.Backups.ofSyncs(
  {
    dataPath: '/media/startos/volumes/main/data',
    backupPath: '/media/startos/backup/main/data',
    options: { delete: true, exclude: [] }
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

**Location:** `~/code/start-os/sdk/package/lib/version/VersionGraph.ts:1`

Manage service versions and migrations.

### VersionInfo.of()

```typescript
import { VersionInfo } from '@start9labs/start-sdk'

const v1_0_0 = VersionInfo.of({
  version: string,               // Semantic version
  releaseNotes: string,          // User-facing notes

  migrations: {
    up: async ({ effects }) => {
      // Migrate data to this version
    },

    down: async ({ effects }) => {
      // Rollback to previous version
    },

    other: {
      '>=0.3.0 <0.4.0': {
        up: async ({ effects }) => {
          // Custom migration from specific version range
        }
      }
    }
  }
})
```

### VersionGraph.of()

```typescript
import { VersionGraph } from '@start9labs/start-sdk'

export const versionGraph = VersionGraph.of({
  current: VersionInfo,          // Current version
  other: VersionInfo[],          // Previous versions

  preInstall: async (effects, kind: 'install' | 'update' | 'restore') => {
    // Runs only on fresh install (kind === 'install')
  },

  uninstall: async (effects, target: 'remove' | 'update') => {
    // Runs only on uninstall (target === 'remove')
  }
})
```

---

## Lifecycle Hooks

**Location:** `~/code/start-os/sdk/base/lib/inits/`

### Init

Runs on: service install, update, restore, and server boot

```typescript
export const init = sdk.setupInit(
  versionGraph,                  // Handles migrations
  setDependencies,               // Set dependency requirements
  setInterfaces,                 // Configure service interfaces
  actions,                       // Register actions
  customInitScript?              // Optional custom script
)
```

**Custom Init Script:**
```typescript
async ({ effects, kind }) => {
  // kind: 'install' | 'update' | 'restore' | null

  if (kind === 'install') {
    // First-time setup
  } else if (kind === 'update') {
    // Update tasks
  }
}
```

### Uninit

Runs on: service uninstall, update, and server shutdown

```typescript
export const uninit = sdk.setupUninit(
  versionGraph,
  customUninitScript?
)
```

**Custom Uninit Script:**
```typescript
async ({ effects, target }) => {
  // target: 'remove' | 'update' | null

  if (target === 'remove') {
    // Cleanup on uninstall
  }
}
```

---

## SubContainers

**Location:** `~/code/start-os/sdk/package/lib/util/SubContainer.ts:1`

SubContainers allow running additional container processes.

### SubContainer.of()

```typescript
const subcontainer = await sdk.SubContainer.of(
  effects,
  {
    imageId: string,             // Image from manifest.images
    sharedRun: boolean           // Share /run with host
  },
  mounts,
  'container-name'
)
```

### Mounts

```typescript
const mounts = sdk.Mounts.of<Manifest>()
  .addVolume('main', '/data')
  .addVolume('config', '/config', { readonly: false })
  .addBind('/host/path', '/container/path')
```

### SubContainer Methods

#### exec()

Execute command (doesn't throw on error).

```typescript
const result = await subcontainer.exec(
  command: string[],
  options?: {
    env?: Record<string, string>,
    workdir?: string,
    stdin?: string
  },
  timeout?: number,
  abort?: AbortSignal
)

// Result: { exitCode: number, stdout: string, stderr: string }
```

#### execFail()

Execute command (throws on non-zero exit).

```typescript
const result = await subcontainer.execFail(
  command: string[],
  options?,
  timeout?,
  abort?
)
```

#### launch()

Launch background process.

```typescript
const child = await subcontainer.launch(
  command: string[],
  options?: {
    env?: Record<string, string>,
    workdir?: string
  }
)
```

#### mount()

Mount additional volumes.

```typescript
await subcontainer.mount(
  sdk.Mounts.of()
    .addVolume('extra', '/extra')
)
```

#### destroy()

Clean up subcontainer.

```typescript
await subcontainer.destroy()
```

### SubContainer.withTemp()

Use a temporary subcontainer.

```typescript
await sdk.SubContainer.withTemp(
  effects,
  { imageId: 'main' },
  mounts,
  'temp-container',
  async (subcontainer) => {
    await subcontainer.exec(['migration-script.sh'])
  }
)
// Automatically cleaned up after callback
```

---

## Effects System

**Location:** `~/code/start-os/sdk/base/lib/Effects.ts:1`

The Effects object provides all OS-level capabilities.

### Control

```typescript
effects.restart()
effects.shutdown()
effects.getStatus({ packageId?, callback? })
effects.setMainStatus({ status })
```

### Actions

```typescript
effects.action.export({ id, metadata })
effects.action.clear({ except: string[] })
effects.action.getInput({ packageId?, actionId })
effects.action.run({ packageId?, actionId, input? })
effects.action.createTask(options)
effects.action.clearTasks(options)
```

### Dependencies

```typescript
effects.setDependencies({ dependencies })
effects.getDependencies()
effects.checkDependencies({ packageIds? })
effects.mount(options)
effects.getInstalledPackages()
```

### Health

```typescript
effects.setHealth({ id, result })
```

### Network & Interfaces

```typescript
effects.bind(options)
effects.getServicePortForward({ packageId?, hostId, internalPort })
effects.clearBindings({ except: string[] })
effects.getHostInfo({ packageId?, hostId, callback? })
effects.getContainerIp({ packageId?, callback? })
effects.getOsIp()
effects.exportServiceInterface(options)
effects.getServiceInterface({ packageId?, serviceInterfaceId, callback? })
effects.listServiceInterfaces({ packageId?, callback? })
effects.clearServiceInterfaces({ except: string[] })
```

### SSL

```typescript
effects.getSslCertificate({ hostnames, algorithm?, callback? })
effects.getSslKey({ hostnames, algorithm? })
```

### Data Version

```typescript
effects.setDataVersion({ version })
effects.getDataVersion()
```

### System

```typescript
effects.getSystemSmtp({ callback? })
```

### Utilities

```typescript
effects.child(name)
effects.onLeaveContext(fn)
effects.clearCallbacks(options)
```

---

## Common Patterns

### Standard File Structure

```
startos/
├── index.ts              # Exports: manifest, main, init, uninit, createBackup, actions
├── sdk.ts                # SDK initialization
├── manifest.ts           # Manifest definition
├── main.ts               # Main daemon setup
├── interfaces.ts         # Interface configuration
├── dependencies.ts       # Dependency definitions
├── backups.ts            # Backup/restore setup
├── actions/
│   └── index.ts          # Custom actions
├── init/
│   └── index.ts          # Init script
└── install/
    ├── versionGraph.ts
    └── versions/
        ├── index.ts
        └── v0.4.0.0.ts
```

### Example Service Structure

See `/home/ethan/code/startOS-sdk-mcp/services/hello-world-startos/` for a complete example.

---

## References

- SDK Source: `~/code/start-os/sdk/`
- Example Services: `/home/ethan/code/startOS-sdk-mcp/services/`
- StartOS Documentation: https://docs.start9.com/

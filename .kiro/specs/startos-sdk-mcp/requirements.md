# Requirements Document

## Introduction

This document specifies the requirements for a Model Context Protocol (MCP) server that provides tooling and assistance for StartOS service package development. The MCP server will reduce boilerplate, guide best practices, accelerate development, simplify SDK migrations, and improve code quality through automated scaffolding, validation, and code generation tools.

## Glossary

- **MCP Server**: A server implementing the Model Context Protocol that provides tools, resources, and prompts to AI assistants
- **StartOS**: An operating system for running self-hosted services
- **SDK**: Software Development Kit - the StartOS SDK v0.4.0 for building service packages
- **Service Package**: A containerized application packaged for StartOS with manifest, configuration, and lifecycle management
- **Manifest**: A TypeScript file describing service metadata, dependencies, interfaces, and configuration
- **InputSpec**: SDK type for defining user-configurable service parameters
- **Resource**: Read-only data exposed by the MCP server (documentation, examples, source code)
- **Tool**: Executable function exposed by the MCP server for code generation or validation
- **Scaffolding**: Automated generation of complete project structure and boilerplate code

## Requirements

### Requirement 1

**User Story:** As a StartOS service developer, I want to scaffold a new service package from scratch, so that I can quickly start development without writing boilerplate code.

#### Acceptance Criteria

1. WHEN a developer provides service metadata (name, description, upstream URL, version), THEN the MCP Server SHALL generate a complete directory structure with all required files
2. WHEN generating a service package, THEN the MCP Server SHALL create valid package.json, tsconfig.json, Makefile, and Dockerfile files customized with the provided metadata
3. WHEN generating a service package, THEN the MCP Server SHALL create all required TypeScript files in the startos directory including manifest.ts, main.ts, interfaces.ts, dependencies.ts, backups.ts, and index.ts
4. WHEN a developer specifies optional parameters (ports, volumes, dependencies), THEN the MCP Server SHALL include appropriate configuration for these elements in the generated files
5. WHEN scaffolding completes, THEN the MCP Server SHALL return the output directory path and a summary of generated files

### Requirement 2

**User Story:** As a StartOS service developer, I want to generate InputSpec configuration code, so that I can define user-configurable parameters without manually writing complex nested type definitions.

#### Acceptance Criteria

1. WHEN a developer specifies configuration fields with types (text, number, toggle, select, textarea, object, union, list), THEN the MCP Server SHALL generate valid TypeScript code using InputSpec.of() and Value types
2. WHEN a number field is specified with constraints (min, max, integer, units), THEN the MCP Server SHALL include these constraints in the generated Value.number() call
3. WHEN a text field is specified with masking or generation rules, THEN the MCP Server SHALL include masked and default generation properties in the generated Value.text() call
4. WHEN a select field is specified with options, THEN the MCP Server SHALL generate Value.select() with the provided key-value pairs
5. WHEN an object field is specified with nested fields, THEN the MCP Server SHALL recursively generate nested InputSpec structures
6. WHEN a union field is specified with variants, THEN the MCP Server SHALL generate Value.union() with properly typed variant specifications
7. WHEN a list field is specified with item type, THEN the MCP Server SHALL generate Value.list() with appropriate item specifications

### Requirement 3

**User Story:** As a StartOS service developer, I want to add dependencies to my service, so that I can declare requirements on other StartOS services.

#### Acceptance Criteria

1. WHEN a developer specifies a dependency (package ID, name, version range, kind), THEN the MCP Server SHALL update the dependencies.ts file with a new setupDependencies entry
2. WHEN a dependency kind is "running", THEN the MCP Server SHALL include health check requirements in the dependency configuration
3. WHEN a dependency is marked as optional with opt-in or opt-out, THEN the MCP Server SHALL configure the appropriate optional field in the dependency specification
4. WHEN adding a dependency, THEN the MCP Server SHALL update the manifest.ts file to include the dependency in the dependencies array
5. WHEN updating files, THEN the MCP Server SHALL preserve existing code formatting and structure

### Requirement 4

**User Story:** As a StartOS service developer, I want to add network interfaces to my service, so that I can expose web UIs, APIs, or P2P ports.

#### Acceptance Criteria

1. WHEN a developer specifies an interface (id, name, type, port, protocol), THEN the MCP Server SHALL update the interfaces.ts file with a new interface definition
2. WHEN an interface type is "ui", THEN the MCP Server SHALL generate appropriate UI interface configuration with optional path parameter
3. WHEN an interface requires masking, THEN the MCP Server SHALL include masked: true in the interface configuration
4. WHEN adding an interface, THEN the MCP Server SHALL generate or update the MultiHost configuration for the service
5. WHEN updating interfaces.ts, THEN the MCP Server SHALL maintain proper TypeScript types and SDK method calls

### Requirement 5

**User Story:** As a StartOS service developer, I want to add actions to my service, so that users can perform administrative tasks like password resets or data imports.

#### Acceptance Criteria

1. WHEN a developer specifies an action (id, name, description, allowed statuses), THEN the MCP Server SHALL create a new TypeScript file in the startos/actions directory
2. WHEN an action requires input, THEN the MCP Server SHALL generate an action with InputSpec parameter and input handling code
3. WHEN an action does not require input, THEN the MCP Server SHALL generate a simpler action function without input parameters
4. WHEN creating an action file, THEN the MCP Server SHALL include proper SDK imports and effect types
5. WHEN adding an action, THEN the MCP Server SHALL update the startos/actions/index.ts file to export the new action
6. WHEN an action specifies allowed statuses, THEN the MCP Server SHALL include appropriate status constraints in the action metadata

### Requirement 6

**User Story:** As a StartOS service developer, I want to validate my manifest file, so that I can catch configuration errors before building the package.

#### Acceptance Criteria

1. WHEN a developer requests manifest validation, THEN the MCP Server SHALL check that all required fields (id, version, title, description) are present
2. WHEN validating a manifest, THEN the MCP Server SHALL verify that the version field contains a valid semantic version string
3. WHEN validating a manifest, THEN the MCP Server SHALL verify that URLs (upstream, support, marketing) are valid HTTP/HTTPS URLs
4. WHEN validating a manifest, THEN the MCP Server SHALL check that description lengths comply with maximum character limits
5. WHEN validating a manifest, THEN the MCP Server SHALL verify that volume references in the manifest match declared volume IDs
6. WHEN validating a manifest, THEN the MCP Server SHALL verify that dependency references are properly formatted
7. WHEN validation completes, THEN the MCP Server SHALL return a structured report with errors and warnings including field names and severity levels

### Requirement 7

**User Story:** As a StartOS service developer, I want to access SDK documentation and examples through the MCP server, so that I can reference patterns and APIs without leaving my development environment.

#### Acceptance Criteria

1. WHEN an AI assistant requests available resources, THEN the MCP Server SHALL list all available documentation and example resources with URIs and descriptions
2. WHEN a resource URI for API documentation is requested, THEN the MCP Server SHALL return the SDK API reference content in markdown format
3. WHEN a resource URI for common patterns is requested, THEN the MCP Server SHALL return the patterns documentation in markdown format
4. WHEN a resource URI for example services list is requested, THEN the MCP Server SHALL return a list of available example service names and descriptions
5. WHEN a resource URI for a specific example service is requested, THEN the MCP Server SHALL return the relevant source code files for that service
6. WHEN a resource URI for SDK source code is requested, THEN the MCP Server SHALL return the requested SDK module source code

### Requirement 8

**User Story:** As a StartOS service developer, I want to search for examples by feature, so that I can find reference implementations for specific patterns I need to implement.

#### Acceptance Criteria

1. WHEN a developer searches for services with a specific feature (multi-container, complex-config, migrations, p2p, optional-deps), THEN the MCP Server SHALL return a list of matching service names with descriptions
2. WHEN a developer searches for services using a specific dependency, THEN the MCP Server SHALL return services that declare that dependency
3. WHEN a developer searches for services with a minimum number of volumes, THEN the MCP Server SHALL return services meeting that criteria
4. WHEN a developer searches for services with a minimum number of interfaces, THEN the MCP Server SHALL return services meeting that criteria
5. WHEN search results are returned, THEN the MCP Server SHALL include file paths to relevant implementation files for each matching service

### Requirement 9

**User Story:** As a StartOS service developer, I want to validate my InputSpec configuration, so that I can ensure my config specification is correct before testing.

#### Acceptance Criteria

1. WHEN a developer requests config validation, THEN the MCP Server SHALL verify that all field types are valid SDK types
2. WHEN validating config, THEN the MCP Server SHALL check that default values match their declared field types
3. WHEN validating config, THEN the MCP Server SHALL verify that pattern regexes are syntactically valid
4. WHEN validating config, THEN the MCP Server SHALL check that min/max constraints are logically consistent (min < max)
5. WHEN validating config, THEN the MCP Server SHALL verify that union variants have unique names and valid specifications
6. WHEN validation completes, THEN the MCP Server SHALL return a structured report with any errors or warnings

### Requirement 10

**User Story:** As an AI assistant, I want to execute MCP tools with structured inputs, so that I can help developers generate and validate StartOS service code.

#### Acceptance Criteria

1. WHEN the AI assistant requests available tools, THEN the MCP Server SHALL return a list of all tools with names, descriptions, and JSON schemas for input parameters
2. WHEN a tool is invoked with valid parameters, THEN the MCP Server SHALL execute the tool and return results in a structured format
3. WHEN a tool is invoked with invalid parameters, THEN the MCP Server SHALL return a validation error describing which parameters are invalid
4. WHEN a tool execution fails, THEN the MCP Server SHALL return an error message with details about the failure
5. WHEN a tool modifies files, THEN the MCP Server SHALL return a summary of files created or modified

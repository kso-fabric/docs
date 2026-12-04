# Development Guidelines

## Core Principles

- Do one thing and do it well.
- Prefer simplicity over unnecessary complexity.
- Design before implementation.
- Prefer maintainability over short-term convenience.
- Avoid premature optimization and abstraction.
- Automate repetitive tasks.
- Introduce new technologies only when they provide a clear benefit.

## Architecture

- Each service has a clearly defined responsibility.
- Services are independently buildable, deployable and versioned.
- Each service owns its data and database schema.
- Services communicate through explicitly defined interfaces.
- Direct access to another service's database is prohibited.
- Shared functionality belongs in reusable libraries when appropriate.
- Avoid circular dependencies between services.
- Prefer stateless services where possible.

## Development Lifecycle

Every major component or feature should follow the same development process.

```mermaid
flowchart TD
    A[Requirements] --> B[Technical Analysis]
    B --> C[Architecture and Data Model]
    C --> D[API Contract]
    D --> E[Implementation]
    E --> F[Testing]
    F --> G[Release]
    G --> H[Deployment]
    H --> I[Monitoring]
    I -. Feedback .-> B
```

### Analysis

Before implementation, define:

- Purpose and responsibilities
- Functional requirements
- Architecture
- Data model
- Processes
- External dependencies
- Security requirements
- Known limitations

The analysis should be maintained in the central documentation repository.

### Implementation

- Follow the agreed architecture and API contract.
- Update the analysis when architectural decisions change.
- Keep business logic independent of transport and persistence layers where practical.
- Use consistent terminology across APIs, database models and source code.

## Technology Stack

| Area | Preferred technology |
|---|---|
| Backend | Java 25 |
| Backend framework | Spring Boot |
| Build system | Maven |
| Database | PostgreSQL |
| SQL access | Hibernate |
| Database migrations | Liquibase |
| API specification | OpenAPI 3.1 |
| API code generation | OpenAPI Generator |
| Web frontend | Vue.js |
| Android applications | Java |
| Containerization | Docker |
| Container orchestration | Docker Compose |
| CI/CD | GitHub Actions |
| Reverse proxy | Nginx |
| Private networking | WireGuard |
| Documentation | Markdown and Mermaid |

Exceptions are allowed when justified by the requirements of a specific component.

## API Design

- Follow the contract-first approach.
- Maintain OpenAPI specifications in the central documentation repository.
- Generate API interfaces and clients from OpenAPI contracts where appropriate.
- Use consistent resource naming and HTTP semantics.
- Use UUIDs as resource identifiers where appropriate.
- Use UTC for timestamps exchanged between services.
- Return meaningful and consistent error responses.
- Maintain backward compatibility within compatible API versions.
- Never modify an already published API contract without incrementing its version.
- Prefer explicit API contract versions for reproducible builds.

## Versioning

Use Semantic Versioning:

`MAJOR.MINOR.PATCH`

| Component | Purpose |
|---|---|
| MAJOR | Incompatible changes |
| MINOR | Backward-compatible functionality |
| PATCH | Backward-compatible fixes |

- Application and API versions are managed independently.
- Published release versions are immutable.
- Git release tags use the `v` prefix.
- Maven projects should use the `${revision}` property where applicable.
- SNAPSHOT versions are intended for local development, not production releases.

## Source Control

- Each independently maintained component has its own Git repository.
- The `main` branch represents the stable development state.
- Service and library repositories should use pull requests and automated validation.
- Direct commits may be allowed in documentation repositories.
- Release tags are created by CI/CD workflows.
- Generated build artifacts and local configuration must not be committed unless explicitly required.

Published OpenAPI contracts are an intentional exception.

## Code Quality

- Follow the shared EditorConfig configuration.
- Use descriptive names and consistent terminology.
- Keep classes and methods focused on a single responsibility.
- Avoid unnecessary inheritance and abstraction.
- Prefer explicit dependencies and constructor injection.
- Avoid silently swallowing exceptions.
- Remove unused code and dependencies.
- Document architectural decisions rather than obvious implementation details.

## Testing

- Test business logic independently where possible.
- Use integration tests for database access and external interfaces.
- Cover critical authentication and authorization scenarios.
- Test failure conditions, not only successful operations.
- Execute automated tests before releasing a component.
- Add regression tests for significant defects.

## Security

- Apply the principle of least privilege.
- Never commit credentials, private keys or secrets.
- Use HTTPS for externally accessible interfaces.
- Use the Authentication Server for centralized authentication and authorization once available.
- Validate access permissions on the backend.
- Never rely exclusively on frontend authorization.
- Keep internal services inaccessible from the public network unless explicitly required.
- Avoid exposing sensitive information in logs and error responses.
- Use authenticated service-to-service communication where required.

## Configuration

- Separate application configuration from application code.
- Use environment variables for deployment-specific values and secrets.
- Provide sensible defaults for non-sensitive configuration.
- Document required configuration properties.
- Avoid hardcoded infrastructure addresses.
- Keep configuration consistent across environments where possible.

## Database Management

- Manage database schema changes through versioned migrations.
- Do not modify previously applied migrations.
- Define explicit constraints and relationships.
- Use transactions where data consistency requires them.
- Consider migration compatibility before deployment.
- Maintain backups of persistent data.
- Regularly verify backup restoration.

## CI/CD

- Prefer shared workflows over duplicated pipeline definitions.
- Validate projects before merging changes.
- Build and test components before publishing releases.
- Publish Maven artifacts to GitHub Packages.
- Publish container images to GitHub Container Registry.
- Use versioned container images for reproducible deployments.
- Maintain the `latest` tag for convenience.
- Keep deployment configuration separate from application implementation.

## Observability

- Provide consistent build metadata through the Service Info library.
- Provide health endpoints where applicable.
- Use consistent logging conventions.
- Include sufficient context for troubleshooting.
- Propagate correlation and trace identifiers between services where applicable.
- Avoid logging sensitive data.
- Support centralized log collection and monitoring.

## Documentation

The central documentation repository is the primary source of technical documentation.

- Keep documentation close to the current implementation.
- Update documentation alongside significant changes.
- Use Markdown for written documentation.
- Use Mermaid for architecture and process diagrams.
- Use OpenAPI for REST API contracts.
- Use concise descriptions and consistent terminology.
- Explicitly document limitations and unfinished functionality.

## Definition of Done

A feature is considered complete when:

- [ ] Requirements are satisfied.
- [ ] Implementation follows the agreed architecture.
- [ ] API contracts are updated where applicable.
- [ ] Relevant tests are implemented and passing.
- [ ] Security implications are considered.
- [ ] Configuration changes are documented.
- [ ] Technical documentation is updated.
- [ ] CI validation passes.
- [ ] Deployment implications are considered.

---

*Go far. Get uncomfortable. Come home.*

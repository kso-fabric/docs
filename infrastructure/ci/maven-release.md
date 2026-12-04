# Maven Release

Reusable workflow: `.github/workflows/maven-release.yml`

## Inputs

| Input | Type | Default |
| --- | --- | --- |
| `java-version` | string | `25` |
| `publish-maven` | boolean | `true` |
| `maven-modules` | string | empty (all modules) |
| `publish-docker` | boolean | `false` |
| `docker-platforms` | string | `linux/amd64,linux/arm64` |

## Process

```mermaid
flowchart TD
    A[Build and test] --> B[Resolve project version]
    B --> C{Release eligible?}
    C -->|No| D[Skip publication]
    C -->|Yes| E[Publish versioned Docker image if enabled]
    E --> F[Deploy Maven artifacts if enabled]
    F --> G[Update latest Docker tag if enabled]
    G --> H[Create and push Git tag]
```

Release eligibility:

- Only the `main` branch is eligible.
- Snapshot versions and existing release tags are skipped.
- Other invalid versions fail the workflow when checked on `main`.
- Eligible versions must match `MAJOR.MINOR.PATCH` with numeric components.

## Publication

- Maven: `https://maven.pkg.github.com/<owner>/<repository>`
- Docker: `ghcr.io/<owner>/<repository>:v<version>` and `:latest`
- Git: annotated tag `v<version>` pointing to the workflow commit.

When `maven-modules` is set, Maven deploys with `-pl <modules> -am`. The workflow creates a Git tag, not a GitHub Release object. It does not deploy containers to a runtime host.

## Usage

```yaml
name: Release

on:
  push:
    branches: [main]

permissions:
  contents: write
  packages: write

jobs:
  release:
    uses: kso-fabric/ci/.github/workflows/maven-release.yml@v1.1.0
    with:
      java-version: '25'
      publish-maven: true
      publish-docker: false
```

For container publication, enable `publish-docker` and provide a compatible Dockerfile at the repository root.

## Limitations

- Releases are serialized per repository without canceling an active release.
- Publication is not atomic across registries and Git. A failure before tagging may leave published artifacts or images behind.
- The workflow does not explicitly configure QEMU; cross-platform builds require a compatible build strategy.

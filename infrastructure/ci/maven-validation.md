# Maven Validation

Reusable workflow: `.github/workflows/maven-validate.yml`

## Inputs

| Input | Type | Default |
| --- | --- | --- |
| `java-version` | string | `25` |

## Process

1. Check out the repository with full history.
2. Configure Temurin Java and Maven caching.
3. Load shared Maven settings from CI version `v1.1.0`.
4. Execute `mvn -B clean verify`.
5. Resolve the root Maven project version.
6. Fetch Git tags and validate the release version.

Validation fails if the version does not match `MAJOR.MINOR.PATCH` (numeric components only) or the corresponding `v<version>` tag already exists. Snapshot versions are not accepted.

## Usage

```yaml
name: Validate

on:
  pull_request:
    branches: [main]

permissions:
  contents: read
  packages: read

jobs:
  validate:
    uses: kso-fabric/ci/.github/workflows/maven-validate.yml@v1.1.0
    with:
      java-version: '25'
```

For protected branches, configure the validation job as a required status check in the consuming repository.

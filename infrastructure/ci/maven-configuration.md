# Maven Configuration

Both reusable workflows copy the shared `settings.xml` from `kso-fabric/ci` at `v1.1.0` into `~/.m2/settings.xml`.

## Configuration

| Setting | Value |
| --- | --- |
| Active profile | `fabric` |
| Repository ID | `github` |
| Dependency repository | `https://maven.pkg.github.com/kso-fabric/*` |
| Plugin repository | `https://maven.pkg.github.com/kso-fabric/*` |
| Username | `GITHUB_ACTOR` environment variable |
| Password | `GITHUB_TOKEN` environment variable |

## Authentication

The workflows use the calling repository's GitHub Actions token. Validation requires package read access; release requires package write access and repository content write access for Git tagging.

Packages consumed from other repositories must grant the calling repository access where required. For local builds, configure equivalent Maven settings and provide credentials authorized to read the packages.

## Version management

Reusable workflow references are selected by the consuming repository. The shared settings checkout is independently pinned inside both workflows; update that reference when releasing changes to shared Maven configuration.

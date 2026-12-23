# README badges

## Convention

- Place the badges immediately below the main heading in repository READMEs and component documentation overviews.
- Use the flat Shields.io style and consistent labels: validation, release, version and API spec.
- Keep workflow and version badges linked to their source.
- Only display a workflow status if the workflow exists on the default branch and is configured to run.
- Use a development or unreleased status for projects without a published version.
- Do not display a fixed version as if it were the latest release.
- Technology badges describe the actual project configuration and must be updated when the build configuration changes.

## Examples

Validation (pull requests):

```markdown
[![Validation](https://img.shields.io/github/actions/workflow/status/kso-fabric/storage/validate.yml?event=pull_request&label=validation&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/storage/actions/workflows/validate.yml)
```

Release workflow (main branch):

```markdown
[![Release](https://img.shields.io/github/actions/workflow/status/kso-fabric/storage/release.yml?branch=main&label=release&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/storage/actions/workflows/release.yml)
```

Latest stable version from versioned Git tags:

```markdown
[![Release version](https://img.shields.io/github/v/tag/kso-fabric/storage?sort=semver&filter=v%2A.%2A.%2A&label=version&color=b91c1c&style=flat)](https://github.com/kso-fabric/storage/tags)
```

- The version badge uses Git tags, not GitHub Releases or the current POM.
- The API spec badge reads `info.version` from the OpenAPI source in the docs repository; it does not represent the version of a deployed service.
- A successful workflow run does not necessarily mean a new release was published.
- Dynamic badges may be cached by the badge provider and GitHub.
- Public badge providers cannot access private repositories without authorization; do not embed credentials in badge URLs.

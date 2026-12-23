from pathlib import Path
import re

import yaml


ROOT = Path(__file__).resolve().parents[1]
LABELS = {'java': 'Java', 'npm': 'npm', 'dotnet': '.NET', 'android': 'Android', 'python': 'Python'}


def version_badge(package):
    if package.get('status') == 'unreleased':
        return '![Unreleased](https://img.shields.io/badge/version-unreleased-64748b?style=flat)'

    repo = package.get('repository')
    if not isinstance(repo, str) or not re.fullmatch(r'[\w.-]+/[\w.-]+', repo):
        return '![Unknown version](https://img.shields.io/badge/version-unknown-64748b?style=flat)'

    url = (
        f'https://img.shields.io/github/v/tag/{repo}'
        '?sort=semver&filter=v%2A.%2A.%2A&label=version&color=b91c1c&style=flat'
    )
    return f'[![Latest version]({url})](https://github.com/{repo}/tags)'


def cell(value):
    return str(value).replace('|', r'\|').replace('\n', ' ')


def main():
    sections = ['# Libraries', '', 'Shared libraries for the Fabric ecosystem.', '']
    libraries = ROOT / 'libraries'

    for tech in sorted(libraries.iterdir()):
        if not tech.is_dir():
            continue

        rows = []
        for readme in sorted(tech.glob('*/README.md')):
            text = readme.read_text(encoding='utf-8-sig')
            match = re.match(r'\A---\s*\n(.*?)\n---\s*\n', text, re.S)
            if not match:
                raise ValueError(f'Missing metadata: {readme}')

            metadata = yaml.safe_load(match[1])
            name = metadata['name']
            description = cell(metadata.get('description', ''))
            link = readme.relative_to(libraries).as_posix()
            version = version_badge(metadata.get('package') or {})

            rows.append((name, f'| [{cell(name)}]({link}) | {description} | {version} |'))

        if not rows:
            continue

        sections.extend([
            f'## {LABELS.get(tech.name, tech.name.title())}',
            '',
            '| Library | Description | Version |',
            '| --- | --- | --- |',
            *(row for _, row in sorted(rows, key=lambda item: item[0].casefold())),
            '',
        ])

    sections.extend([
        'Version badges display the latest stable versioned Git tag, not a live package registry lookup.',
        'Unreleased libraries are identified by their catalog metadata. Badge values may be cached.',
        '',
    ])
    (libraries / 'README.md').write_text('\n'.join(sections), encoding='utf-8')


if __name__ == '__main__':
    main()

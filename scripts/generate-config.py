from pathlib import Path
import json
import re
import yaml

ROOT = Path(__file__).resolve().parents[1]
CATEGORIES = ('services', 'libraries', 'infrastructure', 'concepts')
ICONS = {'database': '▤', 'shield': '◇', 'bell': '◉', 'stars': '✧', 'code': '⌘', 'server': '▣'}


def relative(path):
    return path.relative_to(ROOT).as_posix()


def read_document(path):
    text = path.read_text(encoding='utf-8-sig')
    match = re.match(r'\A---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|$)', text, re.S)
    metadata = yaml.safe_load(match.group(1)) if match else {}
    if metadata is None:
        metadata = {}
    if not isinstance(metadata, dict):
        raise ValueError(f'{path}: metadata must be a mapping')
    return metadata, text[match.end():] if match else text


def title(path):
    if path.is_file():
        metadata, text = read_document(path)
        match = re.search(r'^#\s+(.+)$', text, re.M)
        return str(metadata.get('name') or (match.group(1).strip() if match else path.stem.replace('-', ' ').title()))
    return path.name.replace('-', ' ').title()


def scan(folder, skip_readme=False):
    nodes = []
    for path in sorted(folder.iterdir(), key=lambda p: (p.is_dir(), p.name.lower())):
        if path.name.startswith('.') or path.is_symlink():
            continue
        if path.is_dir():
            children = scan(path)
            if children:
                nodes.append(dict(name=title(path), children=children))
        elif path.suffix.lower() == '.md' and not (skip_readme and path.name.lower() == 'readme.md'):
            nodes.append(dict(name=title(path), path=relative(path)))
    return sorted(nodes, key=lambda n: (not bool(n.get("children")), n["name"].casefold()))


def api_config(identifier):
    folder = ROOT / 'openapi' / identifier
    versions = sorted((p for p in folder.glob('*/openapi.yaml') if re.fullmatch(r'\d+\.\d+\.\d+', p.parent.name)), key=lambda p: tuple(map(int, p.parent.name.split('.'))), reverse=True)
    latest = folder / 'latest' / 'openapi.yaml'
    default = latest if latest.is_file() else (versions[0] if versions else None)
    return {'openapi': relative(default), 'versions': [{'version': p.parent.name, 'url': relative(p)} for p in versions]} if default else {}


def main():
    general = [{'id': 'home', 'name': 'Overview'}]
    seen = {'home', 'doc'}
    for path in sorted(ROOT.glob('*.md')):
        if path.name.lower() == 'readme.md':
            continue
        if path.stem in seen:
            raise ValueError(f'Duplicate or reserved ID: {path.stem}')
        seen.add(path.stem)
        general.append(dict(id=path.stem, name=title(path), markdown=relative(path)))
    groups = [dict(group='General', items=general)]
    tree = {}
    for category in CATEGORIES:
        entries = []
        if category == 'libraries':
            catalog = dict(id='libraries-overview', name='Overview', markdown='libraries/README.md')
            if catalog['id'] in seen:
                raise ValueError('Duplicate library catalog ID')
            seen.add(catalog['id'])
            technologies = []
            for tech in sorted((ROOT / category).iterdir()):
                if not tech.is_dir() or tech.is_symlink(): continue
                libraries = []
                for readme in sorted(tech.glob('*/README.md')):
                    identifier = f'library-{tech.name}-{readme.parent.name}'
                    if identifier in seen: raise ValueError(f'Duplicate ID: {identifier}')
                    seen.add(identifier)
                    metadata, _ = read_document(readme)
                    item = dict(id=identifier, name=title(readme), markdown=relative(readme), description=metadata.get('description', ''))
                    tree[identifier] = scan(readme.parent, True)
                    libraries.append(item)
                if libraries:
                    name = {'java':'Java','npm':'npm','dotnet':'.NET'}.get(tech.name, tech.name.title())
                    technologies.append(dict(name=name, anchor=re.sub(r'[^\w\s_-]', '', name.lower()).replace(' ', '-'), children=sorted(libraries,key=lambda i:(not bool(tree[i['id']]),i['name'].casefold()))))
            groups.append(dict(group='Libraries', items=[catalog], categories=technologies))
            continue
        for path in sorted((ROOT / category).glob('*')):
            if path.name.startswith('.') or path.is_symlink():
                continue
            readme = path / 'README.md' if path.is_dir() else path
            if not readme.is_file() or readme.suffix.lower() != '.md':
                continue
            identifier = path.name if path.is_dir() else path.stem
            if category == 'concepts':
                identifier = f'concepts-{identifier}'
            if identifier in seen:
                raise ValueError(f'Duplicate or reserved ID: {identifier}')
            seen.add(identifier)
            metadata, _ = read_document(readme)
            icon = str(metadata.get('icon', '◇'))
            item = dict(id=identifier, name=title(readme), description=str(metadata.get('description', '')), icon=ICONS.get(icon, icon), markdown=relative(readme))
            if category == 'services':
                item.update(api_config(identifier))
            entries.append((int(metadata.get('order', 1000)), item))
            if path.is_dir():
                tree[identifier] = scan(path, True)
        groups.append(dict(group=category.title(), items=[item for _, item in sorted(entries, key=lambda e: (e[0], e[1]['name'].casefold()))]))
    output = '// Generated by scripts/generate-config.py. Do not edit.\n'
    output += 'window.FABRIC_DOCS = ' + json.dumps(groups, ensure_ascii=False, indent=2) + ';\n'
    output += 'window.FABRIC_TREE = ' + json.dumps(tree, ensure_ascii=False, indent=2) + ';\n'
    (ROOT / 'assets').mkdir(exist_ok=True)
    (ROOT / 'assets/config.js').write_text(output, encoding='utf-8')
    print('Generated assets/config.js')


if __name__ == '__main__':
    main()

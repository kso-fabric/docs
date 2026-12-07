from pathlib import Path
import os, re, base64, urllib.request, xml.etree.ElementTree as ET
import yaml
ROOT = Path(__file__).resolve().parents[1]

def maven(p):
    token = os.environ.get('PACKAGES_READ_TOKEN')
    if not token: return 'Unknown'
    repo, group, artifact = (p[k] for k in ('repository','group-id','artifact-id'))
    if not re.fullmatch(r'[\w.-]+/[\w.-]+', repo) or not all(re.fullmatch(r'[\w.-]+', x) for x in (group,artifact)):
        raise ValueError('Invalid Maven coordinates')
    url = f'https://maven.pkg.github.com/{repo}/{group.replace(".","/")}/{artifact}/maven-metadata.xml'
    auth = base64.b64encode(f'{os.environ.get("PACKAGES_READ_USER", "x-access-token")}:{token}'.encode()).decode()
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs): return None
    with urllib.request.build_opener(NoRedirect()).open(urllib.request.Request(url,headers={'Authorization':'Basic '+auth}),timeout=15) as response:
        versions = [v.text for v in ET.fromstring(response.read()).findall('./versioning/versions/version')]
    stable = [v for v in versions if v and re.fullmatch(r'\d+\.\d+\.\d+',v)]
    return max(stable,key=lambda v:tuple(map(int,v.split('.')))) if stable else 'Unreleased'

RESOLVERS = {('github-packages','maven'):maven}
def version(p):
    if p.get('status') == 'unreleased': return 'Unreleased'
    try: return RESOLVERS[(p['registry'],p['type'])](p)
    except Exception: return 'Unknown'

def cell(s): return str(s).replace('|',r'\|').replace('\n',' ')
def label(s): return {'java':'Java','npm':'npm','dotnet':'.NET','android':'Android','python':'Python'}.get(s,s.title())
def main():
    sections = ['# Libraries','','Shared libraries for the Fabric ecosystem.','']
    for tech in sorted((ROOT/'libraries').iterdir()):
        if not tech.is_dir(): continue
        rows=[]
        for readme in sorted(tech.glob('*/README.md')):
            match=re.match(r'\A---\s*\n(.*?)\n---\s*\n',readme.read_text(encoding='utf-8-sig'),re.S)
            if not match: raise ValueError(f'Missing metadata: {readme}')
            m=yaml.safe_load(match[1]); name=m['name']; v=version(m.get('package',{}))
            rows.append((name,f'| [{cell(name)}]({readme.relative_to(ROOT/"libraries").as_posix()}) | {cell(m.get("description",""))} | {v} |'))
        if rows: sections += [f'## {label(tech.name)}','','| Library | Description | Version |','| --- | --- | --- |',*[r for _,r in sorted(rows,key=lambda x:x[0].casefold())],'']
    sections += ['`Unreleased`: no stable release yet. `Unknown`: registry lookup unavailable.','']
    (ROOT/'libraries/README.md').write_text('\n'.join(sections),encoding='utf-8')
if __name__=='__main__': main()

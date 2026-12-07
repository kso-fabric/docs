const groups = window.FABRIC_DOCS, items = groups.flatMap(g => [...g.items, ...(g.categories || []).flatMap(c => c.children)]), content = document.querySelector('#content'),
    sidebar = document.querySelector('#sidebar');
const esc = s => String(s ?? '').replace(/[&<>"']/g,
                                         c => ({
                                             '&': '&amp;',
                                             '<': '&lt;',
                                             '>': '&gt;',
                                             '"': '&quot;',
                                             "'": '&#39;'
                                         }[c]));
const route = (id, mode = 'docs') => `#/${id}${mode === 'api' ? '/api' : ''}`;
const root = new URL('.', document.baseURI);
const markdownRoute = (url) => '#/doc/' + url.pathname.slice(root.pathname.length) + (url.hash ? '?anchor=' + encodeURIComponent(
    url.hash.slice(1)) : '');

function isLocalMarkdown(url) {
    return url.origin === root.origin && url.pathname.startsWith(root.pathname) && /\.md$/i.test(url.pathname);
}

function scrollToAnchor(anchor) {
    if (!anchor) return;
    document.getElementById(anchor)?.scrollIntoView();
}

let generation = 0;
const tree = window.FABRIC_TREE || {};

function docLink(path) {
    return markdownRoute(new URL(path, root));
}

function folder(name, href, children) {
    return `<div class="nav-folder"><div class="nav-row"><button class="nav-toggle" aria-expanded="false" aria-label="Toggle ${esc(name)}">▸</button>${href ? `<a href="${esc(href)}">${esc(name)}</a>` : `<span>${esc(name)}</span>`}</div><div class="tree-children" hidden>${children}</div></div>`;
}
function branch(nodes) {
    return nodes.map(n => n.children ? folder(n.name, null, branch(n.children)) : `<a href="${esc(docLink(n.path))}">${esc(n.name)}</a>`).join('');
}
function navItem(i) {
    const href = i.id === 'home' ? '#/' : route(i.id);
    const children = branch(tree[i.id] || []) + (i.openapi ? `<a href="${route(i.id,'api')}">OpenAPI</a>` : '');
    return children ? folder(i.name, href, children) : `<a href="${href}">${esc(i.name)}</a>`;
}
sidebar.innerHTML = groups.map(g => `
    <section>
        <h2>${esc(g.group)}</h2>
        ${g.items.map(navItem).join('')}
        ${(g.categories || []).map(c =>
            folder(
                c.name,
                null,
                c.children.map(navItem).join('')
            )
        ).join('')}
    </section>
`).join('');
function expand(folder, open) {
    const button = folder.querySelector(':scope > .nav-row > button');
    button.setAttribute('aria-expanded', String(open)); button.textContent = open ? '▾' : '▸';
    folder.querySelector(':scope > .tree-children').hidden = !open;
}
sidebar.addEventListener('click', e => {
    const button = e.target.closest('.nav-toggle');
    if (button) expand(button.closest('.nav-folder'), button.getAttribute('aria-expanded') !== 'true');
});
function breadcrumbs(item, owner, id, mode) {
    const group = groups.find(g => g.items.includes(owner || item) || (g.categories || []).some(c => c.children.includes(owner || item)));
    if (!group) return '';
    const crumbs = [{name:group.group, href:group.group === 'Libraries' ? route('libraries-overview') : '#/'}];
    const category = (group.categories || []).find(c => c.children.includes(owner || item));
    if (category) crumbs.push({name:category.name,href:docLink('libraries/README.md')+'?anchor='+encodeURIComponent(category.anchor)});
    if (owner && id === 'doc' && new URL(owner.markdown,root).pathname !== new URL(item.markdown,root).pathname) {
        crumbs.push({name:owner.name,href:route(owner.id)});
        const find = (nodes) => { for (const n of nodes) { if(n.path && new URL(n.path,root).pathname === new URL(item.markdown,root).pathname) return [n]; if(n.children) { const result=find(n.children); if(result) return [n,...result]; } } };
        const nodes=find(tree[owner.id] || []) || [];
        nodes.forEach((n,i)=>crumbs.push({name:n.name,href:i===nodes.length-1?null:route(owner.id)}));
    } else { crumbs.push({name:item.name,href:mode==='api'?route(item.id):null}); if(mode==='api') crumbs.push({name:'OpenAPI'}); }
    return `<nav class="breadcrumbs">${crumbs.map((c,i)=>i===crumbs.length-1?`<span>${esc(c.name)}</span>`:`<a href="${esc(c.href)}">${esc(c.name)}</a>`).join('<span class="crumb-separator"> / </span>')}</nav>`;
}

function stripFrontMatter(markdown) {
    return markdown.replace(
        /^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/,
        ''
    ).trimStart();
}

async function renderDiagrams(target, current) {
    for (const [i, code] of [...target.querySelectorAll('pre > code.language-mermaid')].entries()) {
        if (current !== generation) return;
        try {
            if (!window.fabricMermaid) throw Error('Mermaid unavailable');
            const mermaid = await window.fabricMermaid;
            const result = await mermaid.render(`diagram-${current}-${i}`, code.textContent);
            if (current !== generation) return;
            const wrapper = document.createElement('div');
            wrapper.className = 'mermaid-diagram';
            wrapper.innerHTML = result.svg;
            code.parentElement.replaceWith(wrapper);
        } catch (e) {
            console.warn('Mermaid rendering failed', e);
        }
    }
}

function parentLink(url, owner) {
    const relative = url.pathname.slice(root.pathname.length);
    const parts = relative.split('/');
    const parent = parts.slice(0, -1).join('/');
    const known = tree[owner?.id] || [];
    const paths = nodes => nodes.flatMap(n => n.children ? paths(n.children) : [n.path]);
    const candidate = parent + '/README.md';
    if (candidate !== relative && paths(known).includes(candidate)) return docLink(candidate);
    return owner?.id ? route(owner.id) : '#/';
}

function home() {
    content.innerHTML = `<div class="eyebrow">KSO / DOCUMENTATION</div><h1>Fabric Docs</h1><p class="motto">Go far. Get uncomfortable. Come home.</p><hr><h2>Services</h2><div class="cards">${groups.find(
        g => g.group === 'Services').items.map(i => `<article><div class="card-title"><span class="service-icon">${esc(i.icon)}</span><h3>${esc(
        i.name)}</h3></div><p>${esc(i.description)}</p><div class="links"><a href="${route(i.id)}">Documentation ↗</a>${i.openapi ? `<a href="${route(
        i.id,
        'api')}">OpenAPI ↗</a>` : ''}</div></article>`).join('')}</div>`;
}

async function render() {
    const current = ++generation;
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, query = ''] = raw.split('?');
    const [id = 'home', mode] = path.split('/');
    const anchor = new URLSearchParams(query).get('anchor');
    let owner;
    let item = items.find(i => i.id === (id || 'home'));
    if (id === 'doc') {
        const url = new URL(path.slice(4), root);
        if (!isLocalMarkdown(url)) {
            content.textContent = 'Invalid document path.';
            return;
        }
        owner = items.filter(i => i.markdown && i.markdown.includes('/') && url.pathname.startsWith(new URL('.',new URL(i.markdown,root)).pathname)).sort((a,b)=>b.markdown.length-a.markdown.length)[0];
        item = {...owner, id: owner?.id || 'document', name: owner?.name || 'Documentation', markdown: url.href};
    }
    const activeHref = id === 'doc' && owner && new URL(owner.markdown,root).pathname === new URL(item.markdown,root).pathname ? route(owner.id) : id === 'doc' ? docLink(item.markdown) : route(item?.id || 'home',mode);
    sidebar.querySelectorAll('a').forEach(a => {
        const active = a.getAttribute('href') === activeHref || (item?.id === 'home' && a.getAttribute('href') === '#/');
        a.classList.toggle('active',active);
        if(active) for(let p=a.parentElement;p && p!==sidebar;p=p.parentElement) if(p.classList.contains('nav-folder')) expand(p,true);
    });
    sidebar.classList.remove('open');
    if (!item) {
        content.textContent = 'Page not found.';
        return;
    }
    if (item.id === 'home') {
        home();
        return;
    }
    content.innerHTML = `${breadcrumbs(item, owner, id, mode)}<div class="eyebrow">FABRIC / ${esc(
        item.name.toUpperCase())}</div><h1>${esc(item.name)}</h1><nav class="tabs"><a class="${mode !== 'api' ? 'selected' : ''}" href="${route(
        item.id)}">Documentation</a>${item.openapi ? `<a class="${mode === 'api' ? 'selected' : ''}" href="${route(item.id,
                                                                                                                   'api')}">OpenAPI</a>` : ''}</nav><div id="document"></div>`;
    const target = document.querySelector('#document');
    if (mode === 'api' && item.openapi) {
        target.innerHTML = `
        <div class="api-toolbar">
            <label for="api-version">API version</label>
            <select id="api-version">
                <option value="${esc(item.openapi)}">Latest</option>
                ${(item.versions || []).map(version => `
                    <option value="${esc(version.url)}">
                        ${esc(version.version)}
                    </option>
                `).join('')}
            </select>
        </div>
        <div id="swagger"></div>
    `;

        const selector = target.querySelector('#api-version');
        const swagger = target.querySelector('#swagger');

        function loadApi(url) {
            swagger.innerHTML = '';

            SwaggerUIBundle({
                                url: new URL(url, document.baseURI).href,
                                domNode: swagger,
                                deepLinking: false,
                                validatorUrl: null,
                                supportedSubmitMethods: []
                            });
        }

        selector.addEventListener('change', () => {
            loadApi(selector.value);
        });

        loadApi(selector.value);
        return;
    }
    if (!item.markdown) {
        target.textContent = 'No documentation configured.';
        return;
    }
    target.textContent = 'Loading…';
    try {
        const url = new URL(item.markdown, document.baseURI);
        const response = await fetch(url);
        if (!response.ok) throw Error(`HTTP ${response.status}`);
        const markdown = await response.text();
        if (current !== generation) return;
        target.className = 'markdown';
        target.innerHTML = DOMPurify.sanitize(marked.parse(stripFrontMatter(markdown)));
        const usedIds = new Set();
        target.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => {
            const base = h.textContent.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
            let slug = base, n = 1;
            while (usedIds.has(slug)) slug = base + '-' + n++;
            usedIds.add(slug);
            h.id = slug;
        });
        target.querySelectorAll('img[src],a[href]').forEach(el => {
            const attr = el.tagName === 'IMG' ? 'src' : 'href', value = el.getAttribute(attr);
            if (!value) return;
            const resolved = new URL(value, url);
            if (!['http:', 'https:', 'mailto:'].includes(resolved.protocol)) return;
            const match = items.find(i => i.markdown && new URL(i.markdown, document.baseURI).href === resolved.href);
            el.setAttribute(attr,
                            attr === 'href' && isLocalMarkdown(resolved) ? markdownRoute(resolved) : resolved.href);
        });
        await renderDiagrams(target, current);

        if (current !== generation) return;

        if (window.hljs) {
            target.querySelectorAll('pre > code:not(.language-mermaid)')
                .forEach(block => hljs.highlightElement(block));
        }

        if (current === generation) scrollToAnchor(anchor);
    } catch (e) {
        if (current === generation) target.textContent = `Unable to load ${item.markdown}: ${e.message}`;
    }
}

window.addEventListener('hashchange', () => {
    window.scrollTo(0, 0);
    render();
});
document.querySelector('#menu').onclick = () => sidebar.classList.toggle('open');
render();

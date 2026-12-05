const groups = window.FABRIC_DOCS, items = groups.flatMap(g => g.items), content = document.querySelector('#content'),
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
sidebar.innerHTML = groups.map(g => `<section><h2>${esc(g.group)}</h2>${g.items.map(i => `<a data-id="${esc(i.id)}" href="${i.id === 'home' ? '#/' : route(
    i.id)}">${esc(i.name)}</a>`).join('')}</section>`).join('');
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

function branch(nodes) {
    return nodes.map(n => n.children ? `<details><summary>${esc(n.name)}</summary><div class="tree-children">${branch(n.children)}</div></details>` : `<a data-path="${esc(
        n.path)}" href="${esc(docLink(n.path))}">${esc(n.name)}</a>`).join('');
}

for (const item of items) {
    if (!tree[item.id]?.length) continue;
    const link = [...sidebar.querySelectorAll('a')].find(a => a.dataset.id === item.id);
    if (!link) continue;
    const details = document.createElement('details');
    details.className = 'service-tree';
    details.innerHTML = `<summary>${esc(item.name)}</summary><div class="tree-children"><a data-id="${esc(item.id)}" href="${route(
        item.id)}">Overview</a>${branch(tree[item.id])}${item.openapi ? `<a href="${route(item.id,
                                                                                          'api')}">OpenAPI</a>` : ''}</div>`;
    link.replaceWith(details);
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
        owner = items.find(i => i.markdown && url.pathname.startsWith(new URL('.',
                                                                              new URL(i.markdown,
                                                                                      root)).pathname) && i.markdown.includes(
            '/'));
        item = {...owner, id: owner?.id || 'document', name: owner?.name || 'Documentation', markdown: url.href};
    }
    sidebar.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.dataset.id === item?.id));
    sidebar.querySelectorAll('a[data-path]').forEach(a => {
        const active = id === 'doc' && new URL(a.dataset.path, root).pathname === new URL(item.markdown, root).pathname;
        a.classList.toggle('active', active);
        if (active) for (let p = a.parentElement; p && p !== sidebar; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
    });
    sidebar.querySelectorAll('.service-tree').forEach(d => {
        if (d.querySelector('a.active')) d.open = true;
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
    content.innerHTML = `${id === 'doc' ? `<nav class="breadcrumbs"><a href="${esc(parentLink(new URL(item.markdown,
                                                                                                      root),
                                                                                              owner))}">← Back to overview</a><span> / ${esc(
        new URL(item.markdown,
                root).pathname.split('/').slice(-2).join('/'))}</span></nav>` : ''}<div class="eyebrow">FABRIC / ${esc(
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

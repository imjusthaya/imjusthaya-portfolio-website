// Builds the normal website's HTML pages from content/content.mjs. Runs automatically before dev and build.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PROFILE, CATEGORIES, PROJECTS, SHOP_URL } from '../content/content.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cat = (id) => CATEGORIES.find((c) => c.id === id);
const write = (path, html) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, html); };

const GLOBE = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="#6fc47c" stroke="#23303a" stroke-width="5"/><path d="M30 60q30-25 70-18t72 30" fill="none" stroke="#f5efc2" stroke-width="9" stroke-linecap="round"/><rect x="62" y="82" width="76" height="44" rx="4" fill="#4a9a8e" stroke="#c9704f" stroke-width="5"/><circle cx="100" cy="104" r="9" fill="none" stroke="#f5efc2" stroke-width="3"/><path d="M100 82v44" stroke="#f5efc2" stroke-width="3"/><rect x="40" y="132" width="26" height="22" fill="#b4553a" stroke="#23303a" stroke-width="4"/><rect x="132" y="48" width="26" height="22" fill="#e9b44c" stroke="#23303a" stroke-width="4"/><rect x="138" y="138" width="24" height="20" fill="#2f7f86" stroke="#23303a" stroke-width="4"/></svg>`;

function layout({ depth, title, desc, current, body }) {
  const r = '../'.repeat(depth);
  const nav = [['work/', 'Work', 'work'], ['about/', 'About', 'about'], ['blog/', 'Blog', 'blog'], ['contact/', 'Contact', 'contact']]
    .map(([href, label, id]) => `<a href="${r}${href}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<link rel="icon" href="data:," />
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${r}">${esc(PROFILE.name)}</a>
  <nav class="nav" aria-label="Main">${nav}<a class="village" href="${r}world/">Explore my village</a></nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap">
  <span>&copy; ${new Date().getFullYear()} ${esc(PROFILE.name)}</span>
  <span>${PROFILE.socials.map((s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a>`).join(' · ')} · <a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a></span>
</div></footer>
<script type="module" src="${r}site/site.js"></script>
</body>
</html>
`;
}

function projectCard(p, r) {
  const c = cat(p.category);
  return `<a class="card" href="${r}work/${p.slug}/" data-cat="${p.category}" style="--c:${p.accent || c.color}">
  <div class="thumb">${esc(p.title)}</div>
  <div class="body"><span class="chip" style="--c:${c.color}">${esc(c.name)}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div>
</a>`;
}

// ---------- Home
write('index.html', layout({
  depth: 0, title: `${PROFILE.name} | ${PROFILE.role}`, desc: PROFILE.tagline, current: 'home',
  body: `<section class="hero"><div class="wrap">
  <div>
    <div class="kicker">${esc(PROFILE.role)}</div>
    <h1>${esc(PROFILE.name)}</h1>
    <p class="lead">${esc(PROFILE.tagline)}</p>
    <div class="cta"><a class="btn" href="work/">View my work</a><a class="btn alt" href="world/">Explore my village</a></div>
  </div>
  <a class="globe-card" href="world/">${GLOBE}<b>A little world of my work</b><span>Walk around a tiny planet and visit each project. Optional, and always one click away from the plain list.</span></a>
</div></section>
<section class="block"><div class="wrap">
  <h2 class="sec">Selected work</h2><p class="sub">A few things I'm proud of. More are on the way.</p>
  <div class="grid">${PROJECTS.map((p) => projectCard(p, '')).join('')}</div>
  <p style="margin-top:26px"><a class="btn alt" href="work/">All work</a></p>
</div></section>
<section class="block" style="padding-top:0"><div class="wrap rooms">
  <h2 class="sec">What I make</h2><p class="sub">Each kind of work has its own place in the village.</p>
  <div class="grid">${CATEGORIES.map((c) => `<a class="card" href="work/#${c.id}" style="--c:${c.color}"><div class="thumb">${esc(c.name)}</div><div class="body"><span class="chip" style="--c:${c.color}">${esc(c.room)}</span><p style="margin-top:8px">${esc(c.blurb)}</p></div></a>`).join('')}</div>
</div></section>`,
}));

// ---------- Work index
write('work/index.html', layout({
  depth: 1, title: `Work | ${PROFILE.name}`, desc: 'Branding, graphic design, UI/UX, web and school projects.', current: 'work',
  body: `<div class="pagehead"><div class="wrap"><div class="kicker">Portfolio</div><h1>Work</h1><p>Everything I've made, sorted by kind. Filter below, or walk through it in the village.</p></div></div>
<section class="block"><div class="wrap">
  <div class="filters" role="group" aria-label="Filter by category"><button type="button" data-filter="all" aria-pressed="true">All</button>${CATEGORIES.map((c) => `<button type="button" data-filter="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join('')}</div>
  <div class="grid">
    ${PROJECTS.map((p) => projectCard(p, '../')).join('\n')}
    ${CATEGORIES.filter((c) => !PROJECTS.some((p) => p.category === c.id)).map((c) => `<div class="card empty" id="${c.id}" data-cat="${c.id}"><div class="thumb">${esc(c.name)}</div><div class="body"><h3>Coming soon</h3><p>Projects for ${esc(c.name.toLowerCase())} will appear here.</p></div></div>`).join('\n')}
  </div>
</div></section>`,
}));

// ---------- Project pages
for (const p of PROJECTS) {
  const c = cat(p.category);
  write(`work/${p.slug}/index.html`, layout({
    depth: 2, title: `${p.title} | ${PROFILE.name}`, desc: p.summary, current: 'work',
    body: `<div class="pagehead"><div class="wrap"><span class="chip" style="--c:${c.color}">${esc(c.name)}</span><h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p></div></div>
<div class="wrap">
  <div class="cover" style="--c:${p.accent || c.color}" role="img" aria-label="Cover image placeholder for ${esc(p.title)}">${esc(p.title)}</div>
  <dl class="meta"><div><dt>Year</dt><dd>${esc(p.year)}</dd></div><div><dt>Role</dt><dd>${esc(p.role)}</dd></div><div><dt>Tools</dt><dd>${esc(p.tools.join(', '))}</dd></div>${p.links.map((l) => `<div><dt>Link</dt><dd><a href="${esc(l.url)}" rel="noopener">${esc(l.label)}</a></dd></div>`).join('')}</dl>
  <div class="prose">${p.sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join('')}</div>
  <a class="village-link" href="../../world/?to=${p.place}"><span aria-hidden="true">🌏</span><span><b>See it in the village</b><br><small>Walk to ${esc(p.title)}'s building on the little planet.</small></span></a>
  <p style="margin-top:28px"><a class="btn alt" href="../">&larr; All work</a></p>
</div>`,
  }));
}

// ---------- About
write('about/index.html', layout({
  depth: 1, title: `About | ${PROFILE.name}`, desc: PROFILE.tagline, current: 'about',
  body: `<div class="pagehead"><div class="wrap"><div class="kicker">About</div><h1>Hi, I'm ${esc(PROFILE.name)}</h1><p>${esc(PROFILE.tagline)}</p></div></div>
<section class="block"><div class="wrap prose">
  ${PROFILE.about.map((t) => `<p>${esc(t)}</p>`).join('')}
  <h2 class="sec" style="margin-top:34px">Timeline</h2>
  <ul class="tl">${PROFILE.timeline.map((t) => `<li><b>${esc(t.year)}</b> ${esc(t.text)}</li>`).join('')}</ul>
  <h2 class="sec" id="awards" style="margin-top:34px">Awards</h2>
  <ul class="tl">${PROFILE.awards.map((a) => `<li><b>${esc(a.year)}</b> ${esc(a.title)}<br><small>${esc(a.note)}</small></li>`).join('')}</ul>
  <p style="margin-top:28px"><a class="btn" href="../contact/">Say hello</a></p>
</div></section>`,
}));

// ---------- Blog (empty for now)
write('blog/index.html', layout({
  depth: 1, title: `Blog | ${PROFILE.name}`, desc: 'Notes on design, code and making things.', current: 'blog',
  body: `<div class="pagehead"><div class="wrap"><div class="kicker">Blog</div><h1>Notes</h1><p>Thoughts on design, code and making things.</p></div></div>
<section class="block"><div class="wrap"><div class="empty-note">No posts yet. They will appear here, and on the bookshelf inside the village house.</div></div></section>`,
}));

// ---------- Contact
write('contact/index.html', layout({
  depth: 1, title: `Contact | ${PROFILE.name}`, desc: 'Say hello.', current: 'contact',
  body: `<div class="pagehead"><div class="wrap"><div class="kicker">Contact</div><h1>Say hello</h1><p>For projects, collaborations or just to chat.</p></div></div>
<section class="block"><div class="wrap">
  <form class="contact" data-email="${esc(PROFILE.email)}">
    <label>Your name<input name="name" required autocomplete="name" /></label>
    <label>Message<textarea name="message" rows="5" required></textarea></label>
    <button class="btn" type="submit">Send by email</button>
    <small>This opens your email app with the message filled in. Or write to <a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a>.</small>
  </form>
</div></section>`,
}));

console.log('Generated the site pages.');
void SHOP_URL;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const chips = (list) => (list || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('');

function renderResearch(items) {
  const el = document.getElementById('research-list');
  if (!el) return;
  el.innerHTML = items.map((r) => `
    <article class="entry">
      <div class="entry-top">
        <h3>${r.link ? `<a href="${esc(r.link)}" target="_blank" rel="noreferrer">${esc(r.title)}</a>` : esc(r.title)}</h3>
        <span class="date">${esc(r.date)}</span>
      </div>
      <p class="org">${esc(r.org)}</p>
      ${r.pub ? `<span class="pub">${esc(r.pub)}</span>` : ''}
      <ul>${(r.points || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </article>`).join('');
}

function renderExperience(items) {
  const el = document.getElementById('experience-list');
  if (!el) return;
  el.innerHTML = items.map((x) => `
    <article class="entry">
      <div class="entry-top">
        <h3>${esc(x.role)}</h3>
        <span class="date">${esc(x.date)}</span>
      </div>
      <p class="org">${esc(x.org)}</p>
      <p class="sum">${esc(x.summary)}</p>
      <div class="chips">${chips(x.tech)}</div>
    </article>`).join('');
}

function renderProjects(items) {
  const el = document.getElementById('projects-list');
  if (!el) return;
  el.innerHTML = items.map((p, i) => `
    <article class="project-card">
      <span class="project-num">${String(i + 1).padStart(2, '0')}</span>
      <h3 class="project-title">${esc(p.title)}</h3>
      ${p.badge ? `<span class="project-badge">${esc(p.badge)}</span>` : ''}
      <p class="project-desc">${esc(p.description)}</p>
      <div class="project-tech">${chips(p.tech)}</div>
      <a class="project-link" href="${esc(p.link)}" target="_blank" rel="noreferrer">Open Project</a>
    </article>`).join('');
}

function renderSkills(groups) {
  const el = document.getElementById('skills-list');
  if (!el) return;
  const entries = Array.isArray(groups) ? [['Skills', groups]] : Object.entries(groups || {});
  el.innerHTML = entries.map(([name, list]) => `
    <div class="skill-group">
      <h3>${esc(name)}</h3>
      <div class="chips">${chips(list)}</div>
    </div>`).join('');
}

async function loadJson(name) {
  for (const path of [`./${name}`, `/${name}`, `./website/${name}`]) {
    try {
      const res = await fetch(path, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch (_) { /* try next */ }
  }
  throw new Error(`Could not load ${name}`);
}

async function init() {
  const jobs = [
    ['research.json', renderResearch, 'research-list'],
    ['experience.json', renderExperience, 'experience-list'],
    ['projects.json', renderProjects, 'projects-list'],
    ['skills.json', renderSkills, 'skills-list'],
  ];
  await Promise.all(jobs.map(async ([file, render, id]) => {
    try {
      render(await loadJson(file));
    } catch (err) {
      console.error(err);
      const el = document.getElementById(id);
      if (el) el.innerHTML = `<p class="project-desc">Could not load ${file}. Make sure it sits next to index.html.</p>`;
    }
  }));
}

init();

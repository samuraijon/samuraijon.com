/* Studio 1618: site settings. Change these in one place. */
const SITE = {
  name: 'Ronin Studio',
  email: 'hello@ronindesign.cc',     // placeholder: set the real inbox
  instagram: 'https://instagram.com/', // placeholder handle
  formEndpoint: '',                    // e.g. Formspree or Cloudflare Worker URL; empty = preview mode
  bookingUrl: '',                      // e.g. Cal.com link for the free 30-minute kit call
  kvk: '', btw: '', abn: ''
};

{
  /* light / dark toggle (dark is the default) */
  const tg = document.querySelector('.theme');
  if (tg) tg.addEventListener('click', () => {
    const r = document.documentElement, next = r.dataset.theme === 'light' ? 'dark' : 'light';
    r.dataset.theme = next; try { localStorage.setItem('theme', next); } catch (e) {}
    try { window.name = 'theme=' + next; } catch (e) {} /* fallback where storage is blocked (embedded previews) */
    tg.setAttribute('aria-label', next === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  });
  /* menu */
  const b = document.querySelector('.burger'), n = document.querySelector('.nav');
  if (b && n) b.addEventListener('click', () => { const o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
  document.querySelectorAll('[data-email]').forEach(e => { e.textContent = SITE.email; if (e.tagName === 'A') e.href = 'mailto:' + SITE.email; });

  /* jersey renderer: data-k="base|band|accent|pattern|trim", optional data-phi, data-zones="front|back" */
  const P = 'M95,30 L125,18 Q150,34 175,18 L205,30 L262,60 L285,118 L238,138 L225,108 L228,320 Q150,334 72,320 L75,108 L62,138 L15,118 L38,60 Z';
  const pats = {
    stripes: (a) => `<pattern id="ID" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="9" fill="${a}" opacity=".55"/></pattern>`,
    chevron: (a) => `<pattern id="ID" width="40" height="26" patternUnits="userSpaceOnUse"><path d="M0,26 L20,8 L40,26" fill="none" stroke="${a}" stroke-width="5" opacity=".45"/></pattern>`,
    dots: (a) => `<pattern id="ID" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.6" fill="${a}" opacity=".5"/></pattern>`,
    waves: (a) => `<pattern id="ID" width="40" height="20" patternUnits="userSpaceOnUse"><g fill="none" stroke="${a}" stroke-width="2" opacity=".5">${[18,12,6].map(r=>`<path d="M${20-r},20 A${r},${r} 0 0 1 ${20+r},20"/><path d="M${-r},10 A${r},${r} 0 0 1 ${r},10"/><path d="M${40-r},10 A${r},${r} 0 0 1 ${40+r},10"/>`).join('')}</g></pattern>`,
    tri: (a) => `<pattern id="ID" width="30" height="26" patternUnits="userSpaceOnUse"><path d="M0,26 L15,0 L30,26 Z" fill="none" stroke="${a}" stroke-width="1.6" opacity=".45"/></pattern>`,
    floral: (a) => `<pattern id="ID" width="34" height="34" patternUnits="userSpaceOnUse"><g fill="${a}" opacity=".5"><circle cx="17" cy="11" r="4"/><circle cx="17" cy="23" r="4"/><circle cx="11" cy="17" r="4"/><circle cx="23" cy="17" r="4"/></g><circle cx="17" cy="17" r="2.4" fill="#fff" opacity=".6"/></pattern>`,
    key: (a) => `<pattern id="ID" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M2,22 V2 H22 V18 H8 V8 H16 V13" fill="none" stroke="${a}" stroke-width="2.4" opacity=".5"/></pattern>`,
    fade: (a) => `<linearGradient id="ID" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="${a}" stop-opacity="0"/><stop offset="1" stop-color="${a}" stop-opacity=".95"/></linearGradient>`,
    none: () => `<pattern id="ID" width="10" height="10" patternUnits="userSpaceOnUse"></pattern>`
  };
  let n2 = 0;
  /* sponsor zones, after the UCI national champion jersey guidelines: [letter, x, y, w, h] */
  const zoneSets = {
    front: [['A',92,96,116,92],['B',20,92,44,22],['B',236,92,44,22],['D',80,200,20,96],['D',200,200,20,96],['C',178,64,22,14]],
    back:  [['F',96,120,108,64],['B',20,92,44,22],['B',236,92,44,22],['D',80,200,20,96],['D',200,200,20,96]]
  };
  window.drawJersey = (el) => {
    const [base, band, acc, pat = 'none', trim = band] = el.dataset.k.split('|');
    const id = 'j' + (++n2), phi = el.hasAttribute('data-phi'), W = phi ? 372 : 300;
    el.setAttribute('viewBox', `0 0 ${W} 345`);
    el.setAttribute('role', 'img');
    let zones = '';
    const z = zoneSets[el.dataset.zones];
    if (z) zones = z.map(([k, x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="10" fill="#0c0e13"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Archivo,sans-serif">${k}</text>`).join('');
    const back = el.dataset.zones === 'back';
    el.innerHTML = `<defs><clipPath id="c${id}"><path d="${P}"/></clipPath>${(pats[pat] || pats.none)(acc).replace('ID', 'p' + id)}
      <linearGradient id="g${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".30"/><stop offset=".2" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>
      <ellipse cx="150" cy="334" rx="104" ry="7" fill="#000" opacity=".16"/>
      <g clip-path="url(#c${id})">
        <rect width="300" height="345" fill="${base}"/><rect width="300" height="345" fill="url(#p${id})"/>
        <rect x="0" y="117" width="300" height="32" fill="${band}"/>
        <rect x="0" y="111" width="300" height="3" fill="${acc}"/><rect x="0" y="152" width="300" height="3" fill="${acc}"/>
        <polygon points="15,118 62,138 66,127 19,107" fill="${band}"/><polygon points="285,118 238,138 234,127 281,107" fill="${band}"/>
        ${back ? `<path d="M120,22 Q150,30 180,22 L180,26 Q150,36 120,26Z" fill="${trim}"/><rect x="0" y="296" width="300" height="30" fill="${band}" opacity=".9"/>` : `<path d="M125,18 Q150,34 175,18 L181,23 Q150,45 119,23 Z" fill="${trim}"/><line x1="150" y1="38" x2="150" y2="326" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/>`}
        <path d="M75,108 L95,30 M225,108 L205,30" stroke="#000" stroke-opacity=".12" stroke-width="1.5" fill="none"/>
        <rect width="300" height="345" fill="url(#g${id})"/>
      </g>
      <path d="${P}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.5"/>
      ${zones}
      ${phi ? `<g font-family="Archivo,sans-serif" font-size="12" font-weight="700" fill="currentColor">
        <g stroke="currentColor" stroke-dasharray="4 4" stroke-width="1" opacity=".55"><line x1="8" y1="18" x2="300" y2="18"/><line x1="8" y1="133" x2="300" y2="133"/><line x1="8" y1="322" x2="300" y2="322"/></g>
        <line x1="306" y1="20" x2="306" y2="131" stroke="#FF8A3D" stroke-width="3"/><line x1="306" y1="135" x2="306" y2="320" stroke="#418FDE" stroke-width="3"/>
        <text x="314" y="80">0.382</text><text x="314" y="232">0.618</text><text x="314" y="137" fill="#FF8A3D">φ band</text></g>` : ''}`;
  };
  document.querySelectorAll('svg[data-k]').forEach(drawJersey);

  /* hero colourways */
  const hero = document.querySelector('#hero-jersey'), cap = document.querySelector('#cw-name');
  document.querySelectorAll('[data-cw]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-cw]').forEach(x => x.setAttribute('aria-pressed', x === btn));
    hero.dataset.k = btn.dataset.cw; drawJersey(hero);
    if (cap) cap.textContent = btn.dataset.note;
  }));

  /* style direction map */
  document.querySelectorAll('.map').forEach(m => {
    const panel = m.querySelector('.panel'), js = panel.querySelector('svg'), h = panel.querySelector('h3'), p = panel.querySelector('p');
    const pick = g => {
      m.querySelectorAll('g[data-style]').forEach(x => x.classList.toggle('on', x === g));
      js.dataset.k = g.dataset.k; drawJersey(js); h.textContent = g.dataset.style; p.textContent = g.dataset.d;
    };
    m.querySelectorAll('g[data-style]').forEach(g => { g.addEventListener('click', () => pick(g)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g); } }); });
    const first = m.querySelector('g[data-style]'); if (first) pick(first);
  });

  /* project brief */
  const f = document.querySelector('#brief');
  if (f) f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = new FormData(f), out = document.querySelector('#brief-out');
    const lines = [];
    for (const [k, v] of d.entries()) if (String(v).trim()) lines.push(k + ': ' + v);
    const text = 'Project brief for ' + SITE.name + '\n\n' + lines.join('\n');
    if (SITE.formEndpoint) {
      try {
        const r = await fetch(SITE.formEndpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
        out.textContent = r.ok ? 'Brief received. You\'ll hear back within two working days.' : 'That didn\'t go through. Please email ' + SITE.email + '.';
      } catch { out.textContent = 'That didn\'t go through. Please email ' + SITE.email + '.'; }
    } else {
      out.textContent = 'Preview mode: the form is not connected yet. Copy your brief and email it to ' + SITE.email + '.\n\n' + text;
    }
    out.hidden = false;
    const c = document.querySelector('#copy-brief');
    if (c) { c.hidden = false; c.onclick = () => navigator.clipboard.writeText(text).then(() => c.textContent = 'Copied', () => c.textContent = 'Select the text above to copy'); }
    out.scrollIntoView({ block: 'nearest' });
  });
}

/* parallax hero backgrounds */
(function () {
  const L = [...document.querySelectorAll('[data-parallax]')];
  if (!L.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let tick = false;
  const run = () => { const y = scrollY; L.forEach(el => { el.style.transform = `translate3d(0,${y * parseFloat(el.dataset.parallax)}px,0)`; }); tick = false; };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  run();
})();

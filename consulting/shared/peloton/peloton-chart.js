/* Colour of the peloton · shared chart module (samuraijon shared resources)
   One dataset (peloton-colours.json) + this renderer, used by Kit Index, Ronin Studio and Frametag.
   Usage: <div data-peloton data-src="shared/peloton/peloton-colours.json" data-sex="men" data-from="2005" data-to="2030"></div>
          <script src="shared/peloton/peloton-chart.js"></script>
   Single-file sites can inline both: <script type="application/json" id="pelotonData">…</script> with data-src="#pelotonData", and this file in a <script>.
   The chart: 100% stacked bars of main jersey colour by colour family, three-season rolling average,
   hatched straight-line projection (last six seasons) to data-to. Faded bars = mostly editorial (unsourced) seasons. */
(function () {
  const cache = {};
  /* data-src: a URL to the shared JSON, or #id of an inline <script type="application/json"> copy (for single-file sites) */
  const load = src => cache[src] || (cache[src] = src[0] === '#' ? Promise.resolve(JSON.parse(document.querySelector(src).textContent)) : fetch(src).then(r => r.json()));

  function shares(D, sex, from, last) {
    const M = D[sex] || {}, fam = D.families, F = Object.keys(D.palette), raw = {}, meta = {};
    const first = Math.min(...Object.values(M).flat().map(r => r.from));
    for (let y = first; y <= last; y++) {
      const rows = Object.values(M).map(rs => rs.find(r => y >= r.from && y <= r.to)).filter(Boolean);
      const n = rows.length, c = {}; F.forEach(f => c[f] = 0);
      rows.forEach(r => c[fam[r.colour] || r.colour] = (c[fam[r.colour] || r.colour] || 0) + 1);
      raw[y] = {}; F.forEach(f => raw[y][f] = n ? c[f] / n : 0);
      meta[y] = { n, ed: rows.filter(r => r.editorial).length };
    }
    const roll = {};
    for (let y = Math.max(from, first + 2); y <= last; y++) {
      roll[y] = {}; F.forEach(f => roll[y][f] = [y - 2, y - 1, y].reduce((a, z) => a + (raw[z] ? raw[z][f] : 0), 0) / 3);
    }
    return { F, roll, meta };
  }
  function project(F, roll, last, to) {
    const ys = [0, 1, 2, 3, 4, 5].map(i => last - 5 + i), out = {};
    const k = {}; F.forEach(f => {
      const v = ys.map(y => roll[y][f]), mx = ys.reduce((a, b) => a + b) / 6, mv = v.reduce((a, b) => a + b) / 6;
      k[f] = ys.reduce((a, y, i) => a + (y - mx) * (v[i] - mv), 0) / ys.reduce((a, y) => a + (y - mx) ** 2, 0);
    });
    for (let y = last + 1; y <= to; y++) {
      const p = {}; F.forEach(f => p[f] = Math.max(0, roll[last][f] + k[f] * (y - last)));
      const s = Object.values(p).reduce((a, b) => a + b, 0); F.forEach(f => p[f] /= s); out[y] = p;
    }
    return out;
  }
  function draw(el, D) {
    const sex = el.dataset.sex || 'men', from = +(el.dataset.from || 2005), to = +(el.dataset.to || 2030);
    const last = Math.max(...Object.values(D[sex]).flat().map(r => r.to));
    const { F, roll, meta } = shares(D, sex, from, last), proj = project(F, roll, last, to);
    const seasons = Object.keys(roll).map(Number).map(y => [y, roll[y], false]).concat(Object.keys(proj).map(Number).map(y => [y, proj[y], true]));
    const W = el.clientWidth; if (!W) return;
    const small = W < 560, H = small ? 300 : 380, L = 38, R = 6, T = 46, B = 30, n = seasons.length, gap = small ? 2 : 4;
    const bw = (W - L - R - gap * (n - 1)) / n, yv = v => T + (1 - v) * (H - T - B), xi = i => L + i * (bw + gap);
    const id = 'h' + Math.random().toString(36).slice(2, 7);
    let g = `<defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="7" fill="#000" opacity=".28"/></pattern></defs>`;
    [0, .25, .5, .75, 1].forEach(v => g += `<text x="${L - 6}" y="${yv(v) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${v * 100}%</text>`);
    let edEnd = -1, edStart = -1;
    seasons.forEach(([y, s, pr], i) => {
      const x = xi(i), m = meta[y], ed = !pr && m && m.ed / m.n > .5; let acc = 0;
      if (ed) { if (edStart < 0) edStart = i; edEnd = i; }
      F.forEach(f => {
        const h = s[f]; if (h <= 0) return;
        const y0 = yv(acc + h), hh = Math.max(0, yv(acc) - y0 - 1);
        g += `<rect x="${x}" y="${y0}" width="${bw}" height="${hh}" rx="2" fill="${D.palette[f]}" opacity="${pr ? .6 : ed ? .72 : 1}"><title>${y} ${f}: ${Math.round(h * 100)}%</title></rect>`;
        if (pr) g += `<rect x="${x}" y="${y0}" width="${bw}" height="${hh}" rx="2" fill="url(#${id})"/>`;
        acc += h;
      });
      if (!pr && !small) g += `<text x="${x + bw / 2}" y="${T - 6}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".55">${m.n}</text>`;
      if (y % 5 === 0 || y === last) g += `<text x="${x + bw / 2}" y="${H - 10}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">${small ? "'" + String(y).slice(2) : y}</text>`;
    });
    if (edStart >= 0) g += `<path d="M${xi(edStart)},${T - 28} H${xi(edEnd) + bw}" stroke="currentColor" stroke-opacity=".45"/><text x="${xi(edStart)}" y="${T - 32}" font-size="11" fill="currentColor" opacity=".8">Editorial, few teams</text>`;
    const k = seasons.filter(s => !s[2]).length, xp = xi(k) - gap / 2;
    g += `<line x1="${xp}" x2="${xp}" y1="${T - 34}" y2="${H - B}" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="4 4"/><text x="${xp + 6}" y="${T - 22}" font-size="11.5" font-weight="650" fill="currentColor">Projection</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Share of ${sex}'s WorldTour teams by main jersey colour, projected to ${to}" style="display:block;font-family:inherit">${g}</svg>`
      + `<div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:13px">${F.map(f => `<span style="white-space:nowrap"><i style="display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px;background:${D.palette[f]};border:1px solid rgba(0,0,0,.2)"></i>${f}</span>`).join('')}</div>`
      + (small ? '' : `<p style="font-size:12px;opacity:.65;margin:8px 0 0">Numbers above bars: teams tracked that season.</p>`);
  }
  function init() {
    document.querySelectorAll('[data-peloton]').forEach(el => {
      if (el._pel) return; el._pel = 1;
      load(el.dataset.src || 'shared/peloton/peloton-colours.json').then(D => {
        const go = () => draw(el, D); go();
        if (window.ResizeObserver) new ResizeObserver(go).observe(el);
      }).catch(() => { el.textContent = 'Chart data could not be loaded.'; });
    });
  }
  window.PelotonChart = { init, shares, project };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

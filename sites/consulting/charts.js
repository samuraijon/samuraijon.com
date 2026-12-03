/* Small SVG chart kit for the consulting site. Illustrative sample data only.
   <div class="chart" data-chart="power|load|elev|hrv|change|gait"></div> */
(() => {
  const C = { a: "#2a6fc4", b: "#d9468f", c: "#e8772e", grid: "var(--line)", ink: "var(--ink2)" };
  const seed = n => { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };


  const yearly = str => { const m = new Map(str.split(" ").map(p => p.split(",").map(Number))); const x = [], y = [];
    for (let yr = 1903; yr <= 2025; yr++) { x.push(yr); y.push(m.has(yr) ? m.get(yr) : null); } return { x, y }; };
  const TDF = "1903,25.679 1904,24.849 1905,27.107 1906,24.463 1907,28.470 1908,28.740 1909,28.658 1910,29.099 1911,27.322 1912,27.763 1913,26.715 1914,26.835 1919,24.056 1920,24.072 1921,24.724 1922,24.196 1923,24.233 1924,24.250 1925,24.820 1926,24.275 1927,27.224 1928,28.400 1929,28.319 1930,28.000 1931,28.735 1932,29.047 1933,29.818 1934,30.360 1935,30.650 1936,31.108 1937,31.768 1938,31.565 1939,31.986 1947,31.412 1948,33.442 1949,32.121 1950,32.778 1951,32.949 1952,32.233 1953,34.593 1954,33.229 1955,34.446 1956,36.268 1957,34.520 1958,36.919 1959,35.474 1960,37.210 1961,36.033 1962,37.317 1963,37.092 1964,35.419 1965,35.886 1966,36.760 1967,34.756 1968,33.556 1969,35.409 1970,35.589 1971,38.084 1972,35.514 1973,33.407 1974,35.241 1975,34.906 1976,34.518 1977,35.419 1978,36.084 1979,36.513 1980,35.144 1981,38.960 1982,38.059 1983,36.230 1984,35.882 1985,36.232 1986,37.020 1987,36.645 1988,38.909 1989,37.487 1990,38.261 1991,38.747 1992,39.504 1993,38.709 1994,38.383 1995,39.193 1996,39.227 1997,39.230 1998,39.983 1999,40.273 2000,39.556 2001,40.02 2002,39.93 2003,40.940 2004,40.553 2005,41.654 2006,40.781 2007,38.98 2008,40.50 2009,40.31 2010,39.585 2011,39.788 2012,39.83 2013,40.545 2014,40.662 2015,39.64 2016,39.616 2017,40.997 2018,40.210 2019,40.576 2020,39.872 2021,41.165 2022,42.031 2023,41.431 2024,41.818 2025,42.849", DIST = "1903,2428 1904,2388 1905,2994 1906,4545 1907,4488 1908,4488 1909,4497 1910,4737 1911,5344 1912,5289 1913,5287 1914,5380 1919,5560 1920,5503 1921,5485 1922,5375 1923,5386 1924,5425 1925,5440 1926,5745 1927,5340 1928,5476 1929,5257 1930,4822 1931,5091 1932,4479 1933,4395 1934,4470 1935,4338 1936,4418 1937,4415 1938,4694 1939,4224 1947,4640 1948,4922 1949,4808 1950,4773 1951,4690 1952,4827 1953,4476 1954,4656 1955,4495 1956,4498 1957,4665 1958,4319 1959,4391 1960,4173 1961,4397 1962,4274 1963,4137 1964,4504 1965,4177 1966,4322 1967,4758 1968,4492 1969,4117 1970,4254 1971,3608 1972,3846 1973,4090 1974,4098 1975,3999 1976,4016 1977,4092 1978,3914 1979,3720 1980,3946 1981,3757 1982,3512 1983,3962 1984,4021 1985,4127 1986,4083 1987,4231 1988,3286 1989,3285 1990,3504 1991,3914 1992,3983 1993,3714 1994,3978 1995,3653 1996,3907 1997,3950 1998,3875 1999,3686 2000,3662 2001,3446 2002,3276 2003,3427 2004,3391 2005,3608 2006,3657 2007,3547 2008,3560 2009,3460 2010,3642 2011,3430 2012,3488 2013,3404 2014,3659 2015,3360 2016,3519 2017,3540 2018,3349 2019,3366 2020,3482 2021,3414 2022,3344 2023,3401 2024,3498 2025,3302";
  /* ---- sample data ---- */
  const DATA = {
    power: () => { const t = [5, 15, 30, 60, 120, 300, 600, 1200, 2400, 3600];
      const pd = (cp, w, f) => t.map(s => Math.round(cp + w / (s + 28) * f));
      return { x: t, log: true, nolabel: true, xl: "Duration", yl: "Power (W)", fmt: s => s < 60 ? s + "s" : s / 60 + "min",
        s: [{ n: "Season best", c: C.a, y: pd(285, 21000, 1) }, { n: "This month", c: C.b, y: pd(268, 19000, 1) }] }; },
    load: () => { const r = seed(7), d = [], atl = [], ctl = []; let A = 40, Cc = 45;
      for (let i = 0; i < 120; i++) { const tss = (i % 7 === 6 ? 0 : 50 + r() * 90) * (i > 100 ? .5 : 1); A += (tss - A) / 7; Cc += (tss - Cc) / 42; d.push(i); atl.push(+A.toFixed(1)); ctl.push(+Cc.toFixed(1)); }
      return { x: d, step: 30, xl: "Day", yl: "Training load", fmt: v => "Day " + v,
        s: [{ n: "Fitness (CTL)", c: C.a, y: ctl }, { n: "Fatigue (ATL)", c: C.b, y: atl }] }; },
    hrv: () => { const r = seed(3), x = [], v = [], avg = [];
      for (let i = 0; i < 60; i++) { x.push(i); v.push(+(62 + 6 * Math.sin(i / 9) - (i > 38 && i < 46 ? 9 : 0) + (r() - .5) * 10).toFixed(1)); }
      v.forEach((_, i) => { const w = v.slice(Math.max(0, i - 6), i + 1); avg.push(+(w.reduce((a, b) => a + b) / w.length).toFixed(1)); });
      return { x, step: 10, xl: "Day", yl: "HRV (ms, RMSSD)", fmt: v => "Day " + v,
        s: [{ n: "Daily", c: C.b, y: v, thin: true }, { n: "7-day average", c: C.a, y: avg }] }; },
    change: () => ({ x: [0, 1, 2, 3, 4, 5, 6], cat: ["Idea", "Concept", "Design", "Prototype", "Test", "Transfer", "Launch"],
      xl: "Stage", yl: "Relative cost of a change", fmt: i => ["Idea", "Concept", "Design", "Prototype", "Test", "Transfer", "Launch"][i],
      s: [{ n: "Cost of change", c: C.c, y: [1, 1.5, 3, 6, 12, 30, 80], area: true }] }),
    gait: () => { const x = [], y1 = [], y2 = [];
      for (let i = 0; i <= 100; i += 2) { x.push(i); const st = i <= 60;
        y1.push(+(st ? 2.4 * Math.sin(Math.PI * i / 60) + 0.6 * Math.sin(3 * Math.PI * i / 60) : 0.25).toFixed(2));
        y2.push(+(st ? 1.6 * Math.sin(Math.PI * i / 60) + 0.3 * Math.sin(2 * Math.PI * i / 60) : 0.15).toFixed(2)); }
      return { x, step: 20, xl: "Gait cycle (%)", yl: "Hip contact force (× body weight)", fmt: v => v + "% of gait cycle",
        s: [{ n: "Walking", c: C.a, y: y2 }, { n: "Stair climbing", c: C.b, y: y1 }] }; },
    pk: () => { const x = [], a = [], b = [];
      for (let t = 0; t <= 48; t += 1) { x.push(t);
        const one = d => d >= 0 ? 10 * (Math.exp(-0.12 * d) - Math.exp(-0.9 * d)) : 0;
        a.push(+(one(t) + one(t - 12) + one(t - 24) + one(t - 36)).toFixed(2));
        b.push(+(2.2 * (1 - Math.exp(-0.25 * t)) * (t < 40 ? 1 : Math.exp(-0.3 * (t - 40)))).toFixed(2) * 3); }
      return { x, step: 12, xl: "Time (h)", yl: "Plasma concentration (ng/mL)", fmt: v => v + " h",
        s: [{ n: "Tablet every 12 h", c: C.a, y: a }, { n: "Patch, worn 40 h", c: C.b, y: b.map(v => +v.toFixed(2)) }] }; },
    bench: () => { const x = [], ti = [], pk = [];
      for (let e = 0; e <= 20; e += 0.5) { x.push(e);
        ti.push(Math.round(e < 0.8 ? e * 1100 : Math.min(880 + (e - 0.8) * 9, 1000)));
        pk.push(Math.round(e < 2.6 ? e * 38 : Math.min(99 + (e - 2.6) * 0.6, 110))); }
      return { x, step: 5, xl: "Strain (%)", yl: "Stress (MPa)", fmt: v => v + "% strain",
        s: [{ n: "Titanium alloy", c: C.a, y: ti }, { n: "PEEK polymer", c: C.b, y: pk }] }; },
    tdf: () => { const d = yearly(TDF); return { x: d.x, xl: "Year", yl: "Winner's average speed (km/h)", fmt: v => "Tour " + v, real: true, yfloor: 20,
      s: [{ n: "Average speed", c: C.a, y: d.y }] }; },
    tdfdist: () => { const d = yearly(DIST); return { x: d.x, xl: "Year", yl: "Total race distance (km)", fmt: v => "Tour " + v, real: true,
      s: [{ n: "Distance", c: C.b, y: d.y }] }; },
    ride: () => { const r = seed(5), x = [], p = [], e = [];
      for (let m = 0; m <= 180; m += 2) { x.push(m); const climb = (m > 50 && m < 75) || (m > 120 && m < 140);
        p.push(Math.round((climb ? 290 : 195) + (r() - .5) * 70 + (m > 170 ? -60 : 0))); }
      return { x, step: 30, xl: "Time (min)", yl: "Power (W)", fmt: v => v + " min", s: [{ n: "Power", c: C.a, y: p }] }; },
    hr: () => { const r = seed(9), x = [], h = []; let v = 110;
      for (let m = 0; m <= 180; m += 2) { x.push(m); const climb = (m > 50 && m < 75) || (m > 120 && m < 140);
        v += ((climb ? 168 : 142) - v) * 0.35 + (r() - .5) * 4; h.push(Math.round(v)); }
      return { x, step: 30, xl: "Time (min)", yl: "Heart rate (bpm)", fmt: v => v + " min", yfloor: 90, s: [{ n: "Heart rate", c: C.b, y: h }] }; },
    zones: () => ({ x: [0, 1, 2, 3, 4, 5], cat: ["Z1", "Z2", "Z3", "Z4", "Z5", "Z6"], bar: true, xl: "Power zone", yl: "Time in zone (min)",
      fmt: i => ["Z1 Recovery", "Z2 Endurance", "Z3 Tempo", "Z4 Threshold", "Z5 VO2max", "Z6 Anaerobic"][i], s: [{ n: "Time in zone", c: C.a, y: [22, 71, 38, 31, 12, 6] }] }),
    wear: () => ({ x: [0, 1, 2, 3, 4, 5, 6, 7], cat: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"], bar: true, xl: "Study week", yl: "Average wear time (h/day)",
      fmt: i => "Week " + (i + 1), s: [{ n: "Wear time", c: C.a, y: [21.2, 20.8, 19.9, 20.4, 19.1, 18.6, 18.9, 17.8] }] }),
    elev: () => { const r = seed(11), x = [], y = []; let h = 420;
      for (let k = 0; k <= 30; k += 0.25) { const g = k < 6 ? 2 : k < 14 ? 7.5 + r() * 2 : k < 16 ? -3 : k < 22 ? 4 + r() : -6; h += g * 2.5; x.push(+k.toFixed(2)); y.push(Math.round(h)); }
      return { x, step: 5, xl: "Distance (km)", yl: "Elevation (m)", fmt: v => v + " km", elev: true, s: [{ n: "Elevation", c: C.a, y }] }; }
  };

  function draw(el) {
    const D = DATA[el.dataset.chart](); const W = el.clientWidth, H = el.clientHeight || 260;
    const m = { l: 48, r: 14, t: 14, b: 34 }, w = W - m.l - m.r, h = H - m.t - m.b; if (w < 60) return;
    const xs = D.log ? D.x.map(Math.log) : D.x; const x0 = Math.min(...xs), x1 = Math.max(...xs);
    const all = D.s.flatMap(s => s.y).filter(v => v != null); let y0 = D.yfloor != null ? D.yfloor : D.elev ? Math.min(...all) - 20 : Math.min(0, ...all), y1 = Math.max(...all) * 1.06;
    const span = y1 - y0, raw = span / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), stp = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw);
    y0 = Math.floor(y0 / stp) * stp; y1 = Math.ceil(y1 / stp) * stp; const nt = Math.round((y1 - y0) / stp);
    const X = D.bar ? (i => m.l + (i + .5) * w / D.x.length) : (i => m.l + (xs[i] - x0) / (x1 - x0) * w), Y = v => m.t + h - (v - y0) / (y1 - y0) * h;
    const narrow = W < 520; let g = "";
    for (let k = 0; k <= nt; k++) { const v = y0 + stp * k, yy = Y(v);
      g += `<line x1="${m.l}" x2="${m.l + w}" y1="${yy}" y2="${yy}" stroke="${C.grid}" stroke-width="1"/><text x="${m.l - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="${C.ink}">${+v.toFixed(2)}</text>`; }
    const ticks = D.cat ? D.x.map((_, i) => i) : D.x.map((_, i) => i).filter((i, _, a) => a.length <= 12 || (D.real ? D.x[i] % (narrow ? 40 : 20) === 0 : D.step ? D.x[i] % (narrow ? D.step * 2 : D.step) === 0 : i % Math.ceil(a.length / (narrow ? 4 : 7)) === 0));
    ticks.forEach(i => { g += `<text x="${X(i)}" y="${m.t + h + 18}" text-anchor="middle" font-size="11" fill="${C.ink}">${D.cat ? (narrow ? D.cat[i].slice(0, 4) : D.cat[i]) : D.fmt(D.x[i]).replace("Day ", "").replace("Tour ", "").replace(" of gait cycle", "").replace(" strain", "")}</text>`; });
    let marks = "", defs = "";
    if (D.bar) defs += `<linearGradient id="bg${el.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e5cf0"/><stop offset="1" stop-color="#418FDE"/></linearGradient>`;
    if (D.elev) { defs += `<linearGradient id="eg${el.id}" x1="0" x2="1"><stop offset="0" stop-color="#418FDE"/><stop offset=".45" stop-color="#8e5cf0"/><stop offset=".75" stop-color="#ff6fae"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient>`; }
    if (D.bar) { const bw = w / D.x.length;
      D.s[0].y.forEach((v, i) => { marks += `<rect x="${(m.l + i * bw + bw * .18).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${(bw * .64).toFixed(1)}" height="${(m.t + h - Y(v)).toFixed(1)}" rx="4" fill="url(#bg${el.id})"/>`; }); }
    const segs = y => { const out = []; let cur = []; y.forEach((v, i) => { if (v == null) { if (cur.length) out.push(cur); cur = []; } else cur.push(i); }); if (cur.length) out.push(cur); return out; };
    if (!D.bar) D.s.forEach(s => segs(s.y).forEach(seg => { const p = seg.map(i => `${X(i).toFixed(1)},${Y(s.y[i]).toFixed(1)}`).join(" ");
      if (s.area || D.elev) marks += `<polygon points="${X(seg[0]).toFixed(1)},${m.t + h} ${p} ${X(seg[seg.length - 1]).toFixed(1)},${m.t + h}" fill="${D.elev ? `url(#eg${el.id})` : s.c}" opacity="${D.elev ? .35 : .15}"/>`;
      marks += `<polyline points="${p}" fill="none" stroke="${D.elev ? `url(#eg${el.id})` : s.c}" stroke-width="${s.thin ? 1.5 : 2.5}" stroke-linejoin="round" stroke-linecap="round" ${s.thin ? 'opacity=".55"' : ""}/>`; }));
    let lastY = D.s.map(s => Y(s.y[s.y.length - 1]) - 8); if (lastY.length === 2 && Math.abs(lastY[0] - lastY[1]) < 15) { const lo = lastY[0] < lastY[1] ? 0 : 1; lastY[lo] -= 8; lastY[1 - lo] += 18; }
    const last = D.s.length > 1 && !narrow && !D.nolabel ? D.s.map((s, k) => `<text x="${m.l + w - 4}" y="${lastY[k]}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink)" paint-order="stroke" stroke="var(--bg)" stroke-width="3">${s.n}</text>`).join("") : "";
    el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${D.yl} by ${D.xl}"><defs>${defs}</defs>${g}<text x="${m.l}" y="${m.t - 2}" font-size="11" fill="${C.ink}">${D.yl}</text>${marks}${last}<line class="xh" y1="${m.t}" y2="${m.t + h}" stroke="var(--ink2)" stroke-dasharray="3 3" opacity="0"/><rect x="${m.l}" y="${m.t}" width="${w}" height="${h}" fill="transparent"/></svg><div class="tip" hidden></div>`;
    if (D.s.length > 1) el.insertAdjacentHTML("afterbegin", `<div class="legend">${D.s.map(s => `<span><i style="background:${s.c}"></i>${s.n}</span>`).join("")}</div>`);
    const svg = el.querySelector("svg"), tip = el.querySelector(".tip"), xh = el.querySelector(".xh");
    svg.addEventListener("pointermove", e => { const r = svg.getBoundingClientRect(), px = e.clientX - r.left; let best = 0, bd = 1e9;
      D.x.forEach((_, i) => { const d = Math.abs(X(i) - px); if (d < bd) { bd = d; best = i; } });
      xh.setAttribute("x1", X(best)); xh.setAttribute("x2", X(best)); xh.setAttribute("opacity", 1);
      tip.hidden = false; tip.innerHTML = `<b>${D.cat && !D.bar ? D.cat[best] : D.fmt(D.x[best])}</b>` + D.s.map(s => `<span><i style="background:${s.c}"></i>${s.n}: ${s.y[best] ?? "no race"}</span>`).join("");
      tip.style.left = Math.min(Math.max(X(best) + 10, 0), W - 180) + "px"; tip.style.top = "30px"; });
    svg.addEventListener("pointerleave", () => { tip.hidden = true; xh.setAttribute("opacity", 0); });
  }
  const els = document.querySelectorAll("[data-chart]");
  els.forEach((el, i) => { el.id = el.id || "ch" + i; const ro = new ResizeObserver(() => draw(el)); ro.observe(el); });
})();

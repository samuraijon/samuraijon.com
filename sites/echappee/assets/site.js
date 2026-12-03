{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const T = window.I18N || {};
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };
const root = document.documentElement;

/* theme */
const tbtn = $('#theme');
if (tbtn) tbtn.addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark'; store.set('ech-theme', root.dataset.theme);
});

/* header */
const hdr = $('header.hdr');
const onScroll = () => hdr && hdr.classList.toggle('on', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const nav = $('nav.main'), burger = $('#burger');
if (burger) burger.addEventListener('click', () => { nav.classList.toggle('open'); burger.setAttribute('aria-expanded', nav.classList.contains('open')); if (nav.classList.contains('open')) hdr.classList.add('on'); });
$$('.ddn>button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const d = b.parentElement; const o = !d.classList.contains('open'); $$('.ddn').forEach(x => x.classList.remove('open')); d.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }));
document.addEventListener('click', e => { if (!e.target.closest('.ddn')) $$('.ddn').forEach(x => x.classList.remove('open')); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.ddn').forEach(x => x.classList.remove('open')); nav && nav.classList.remove('open'); } });
if (nav) nav.addEventListener('click', e => { if (e.target.closest('a')) nav.classList.remove('open'); });

/* parallax */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const px = $$('[data-px]');
let ticking = false;
const para = () => {
  ticking = false; const vh = innerHeight;
  for (const el of px) {
    const host = el.parentElement, r = host.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) continue;
    const f = +el.dataset.px;
    const off = el.dataset.pxMode === 'top' ? -r.top * f : ((r.top + r.height / 2) - vh / 2) * -f;
    el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
  }
};
if (!still && px.length) { addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true }); addEventListener('resize', para); para(); }

/* climbs filter */
const fl = $('#filters');
if (fl) {
  const rows = $$('#climbList .cl');
  const apply = c => {
    rows.forEach(r => { r.hidden = !(c === 'all' || (c === 'top' ? r.dataset.top === '1' : r.dataset.c.split('|').includes(c))); });
    $$('.fchip', fl).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c));
  };
  fl.addEventListener('click', e => { const b = e.target.closest('.fchip'); if (b) apply(b.dataset.c); });
  apply('top');
}

/* maps */
$$('.mapsec').forEach(sec => {
  const maps = $$('svg.map', sec);
  const focus = id => { maps.forEach(m => { m.classList.toggle('focus', !!id); $$('.rt', m).forEach(g => g.classList.toggle('on', g.dataset.r === id)); }); $$('.rcard', sec).forEach(c => c.classList.toggle('on', c.dataset.r === id)); };
  let pinned = null;
  $$('.rcard', sec).forEach(c => {
    c.addEventListener('mouseenter', () => focus(c.dataset.r));
    c.addEventListener('mouseleave', () => focus(pinned));
    c.addEventListener('click', () => { pinned = pinned === c.dataset.r ? null : c.dataset.r; focus(pinned); const m = maps.find(m => $(`.rt[data-r="${c.dataset.r}"]`, m)); if (m && pinned) m.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); });
  });
  maps.forEach(m => $$('.rt', m).forEach(g => { g.addEventListener('mouseenter', () => focus(g.dataset.r)); g.addEventListener('mouseleave', () => focus(pinned)); }));
  $$('.legend button', sec).forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); maps.forEach(m => m.classList.toggle('hide-' + b.dataset.t, !on)); }));
});
$$('a[data-pre]').forEach(a => a.addEventListener('click', () => store.set('ech-pre', a.dataset.pre)));

/* packing list */
const pl = $('#plist');
if (pl) {
  let ticks = {}; try { ticks = JSON.parse(store.get('ech-pack') || '{}') } catch (e) {}
  $$('input', pl).forEach(i => { i.checked = !!ticks[i.id]; i.addEventListener('change', () => { ticks[i.id] = i.checked; store.set('ech-pack', JSON.stringify(ticks)); }); });
  $$('.ptabs .fchip').forEach(b => b.addEventListener('click', () => { pl.dataset.t = b.dataset.t; $$('.ptabs .fchip').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  const rs = $('#preset'); if (rs) rs.addEventListener('click', () => { ticks = {}; store.set('ech-pack', '{}'); $$('input', pl).forEach(i => i.checked = false); });
}

/* enquiry form */
const f = $('#enq');
if (f) {
  const dd = $('#fwhere'), sum = $('summary', dd);
  const count = () => { const n = $$('input:checked', dd).map(i => i.dataset.l); sum.firstChild.textContent = n.length ? n.join(', ') : T.choose; };
  const pre = store.get('ech-pre'); if (pre) { const i = $(`input[value="${pre}"]`, dd); if (i) i.checked = true; store.set('ech-pre', ''); }
  dd.addEventListener('change', count); count();
  f.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(f), err = $('#ferr');
    if (!String(fd.get('name')).trim() || !/^\S+@\S+\.\S+$/.test(fd.get('email'))) { err.textContent = T.err; return; }
    err.textContent = '';
    const where = $$('input:checked', dd).map(i => i.dataset.l).join(', ') || T.none;
    const lines = [[T.l.name, fd.get('name') + ' (' + fd.get('email') + ')'], [T.l.from, fd.get('from')], [T.l.lang, fd.get('lang')], [T.l.riders, fd.get('riders')], [T.l.length, fd.get('length')], [T.l.when, fd.get('when') || '—'], [T.l.where, where], [T.l.bike, fd.get('bike')], [T.l.bring, fd.get('bring')], [T.l.help, fd.get('help')], [T.l.stay, fd.get('stay')], [T.l.extras, fd.getAll('x').join(', ') || '—']];
    const t = lines.map(([a, b]) => a + ': ' + b).join('\n') + '\n\n' + (fd.get('msg') || '');
    $('#outText').textContent = t;
    $('#mail').href = 'mailto:hello@echappee.cc?subject=' + encodeURIComponent('Trip enquiry: ' + fd.get('name')) + '&body=' + encodeURIComponent(t);
    $('#out').classList.add('show');
  });
  $('#copy').addEventListener('click', async e => { try { await navigator.clipboard.writeText($('#outText').textContent); e.target.textContent = T.copied; } catch (x) { const r = document.createRange(); r.selectNodeContents($('#outText')); getSelection().removeAllRanges(); getSelection().addRange(r); } });
}
}

/* samuraijon.com admin mode
   Switch on: add ?edit to any page address. Switch off: ?edit=off.
   Edits are saved as one commit to GitHub; the live site rebuilds in about a minute.
   Your GitHub token stays in this browser only (localStorage), never in the site. */
(() => {
const REPO = 'samuraijon/samuraijon.com', BRANCH = 'main', API = 'https://api.github.com';
const TK = 'sjGhToken';
const D = window.SITE_DATA || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'page';

/* ---------- styles ---------- */
const css = document.createElement('style');
css.textContent = `
.sjbar{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;display:flex;gap:8px;align-items:center;padding:8px;border-radius:999px;background:rgb(10 20 40/.86);backdrop-filter:blur(10px);box-shadow:0 0 0 2px #D3E2F3;font:500 15px/1 inherit;color:#fff;max-width:calc(100vw - 24px);flex-wrap:wrap;justify-content:center}
.sjbar span{padding:0 10px;opacity:.85;white-space:nowrap}
.sjbar button{all:unset;cursor:pointer;padding:10px 16px;border-radius:999px;box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.6);white-space:nowrap}
.sjbar button:hover,.sjbar button:focus-visible{box-shadow:inset 0 0 0 2px #fff}
.sjbar button.main{background:var(--glow,linear-gradient(135deg,#3b82f6,#8e5cf0 33.33%,#ff6fae 66.67%,#ff9f43));box-shadow:none}
.sjbar button[disabled]{opacity:.45;cursor:default}
[data-sjf]{outline:2px dashed transparent;outline-offset:6px;border-radius:6px;transition:outline-color .15s}
[data-sjf]:hover{outline-color:#D3E2F3}
[data-sjf]:focus{outline:2px solid #8e5cf0}
[data-sjf]:empty::before{content:attr(data-ph);opacity:.5}
.sjimg{position:relative;cursor:pointer}
.sjpick{position:absolute;right:12px;top:12px;z-index:30;all:unset;cursor:pointer;padding:9px 14px;border-radius:999px;background:rgb(10 20 40/.7);color:#fff;font:500 14px/1 inherit;box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.6)}
.hero .sjpick{top:auto;bottom:24px;right:24px;position:absolute}
.sjdel{position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;border:0;background:rgb(10 20 40/.75);color:#fff;font-size:18px;cursor:pointer;z-index:5}
.sjrt{position:sticky;top:12px;z-index:50;display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px;padding:6px;border-radius:999px;background:rgb(10 20 40/.86);width:max-content;max-width:100%}
.sjrt button{all:unset;cursor:pointer;color:#fff;padding:7px 12px;border-radius:999px;font:600 14px/1 inherit}
.sjrt button:hover{box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.6)}
.sjadd{display:inline-flex;margin-top:16px}
dialog.sjdlg{border:0;border-radius:24px;padding:28px;max-width:520px;width:calc(100vw - 32px);box-shadow:0 0 0 2px #D3E2F3;color:inherit;background:var(--bg,#fff)}
dialog.sjdlg::backdrop{background:rgb(10 20 40/.5)}
.sjdlg h2{font-size:26px;margin:0 0 10px}.sjdlg p{margin:0 0 14px}
.sjdlg label{display:block;font-weight:600;margin:14px 0 6px}
.sjdlg input,.sjdlg select,.sjdlg textarea{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:2px solid #D3E2F3;font:inherit;background:transparent;color:inherit}
.sjdlg .row{display:flex;gap:10px;justify-content:flex-end;margin-top:20px;flex-wrap:wrap}
.sjdlg .row button{padding:11px 18px;border-radius:999px;border:2px solid #D3E2F3;background:transparent;font:inherit;cursor:pointer;color:inherit}
.sjdlg .row button.main{background:var(--glow);border-color:transparent;color:#fff}
.sjtoast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:9999;padding:12px 18px;border-radius:999px;background:rgb(10 20 40/.9);color:#fff;font:500 15px/1.3 inherit;max-width:calc(100vw - 32px);text-align:center}
`;
document.head.appendChild(css);

/* ---------- small UI helpers ---------- */
let toastT;
const toast = (m, ms = 4000) => { let t = $('.sjtoast'); if (!t) { t = document.createElement('div'); t.className = 'sjtoast'; t.setAttribute('role', 'status'); document.body.appendChild(t) } t.textContent = m; t.hidden = false; clearTimeout(toastT); if (ms) toastT = setTimeout(() => t.hidden = true, ms) };
const dialog = (html, onOk) => new Promise(res => {
  const d = document.createElement('dialog'); d.className = 'sjdlg'; d.innerHTML = `<form method="dialog">${html}</form>`; document.body.appendChild(d);
  d.addEventListener('close', () => { const ok = d.returnValue === 'ok'; const f = d.querySelector('form'); const v = ok ? Object.fromEntries(new FormData(f)) : null; d.remove(); res(v) });
  onOk && onOk(d); d.showModal();
});

/* ---------- GitHub ---------- */
const token = async (force) => {
  let t = localStorage.getItem(TK); if (t && !force) return t;
  const v = await dialog(`<h2>Connect to GitHub</h2>
    <p>Saving writes straight to your repository. Make a fine-grained token on GitHub with access to <b>${REPO}</b> only and <b>Contents: Read and write</b>, then paste it here. It stays in this browser.</p>
    <p><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Make a token on GitHub</a></p>
    <label for="sjtk">Token</label><input id="sjtk" name="t" type="password" autocomplete="off" required>
    <div class="row"><button value="cancel" formnovalidate>Cancel</button><button class="main" value="ok">Connect</button></div>`);
  if (!v || !v.t.trim()) throw new Error('No token');
  localStorage.setItem(TK, v.t.trim()); return v.t.trim();
};
const gh = async (path, opt = {}) => {
  const t = await token();
  const r = await fetch(API + path, { ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + t, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
  if (r.status === 401) { localStorage.removeItem(TK); throw new Error('GitHub did not accept the token. Save again to enter a new one.') }
  if (!r.ok) throw new Error('GitHub: ' + r.status + ' ' + (await r.text()).slice(0, 160));
  return r.status === 204 ? null : r.json();
};
const b64ToText = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, '')), c => c.charCodeAt(0)));
const readFile = async p => b64ToText((await gh(`/repos/${REPO}/contents/${p}?ref=${BRANCH}&t=${Date.now()}`)).content);
/* one commit for any number of files: [{path, text}|{path, b64}] */
const commit = async (files, message) => {
  const ref = await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
  const base = await gh(`/repos/${REPO}/git/commits/${ref.object.sha}`);
  const tree = [];
  for (const f of files) {
    const blob = await gh(`/repos/${REPO}/git/blobs`, { method: 'POST', body: JSON.stringify(f.b64 != null ? { content: f.b64, encoding: 'base64' } : { content: f.text, encoding: 'utf-8' }) });
    tree.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const nt = await gh(`/repos/${REPO}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree }) });
  const nc = await gh(`/repos/${REPO}/git/commits`, { method: 'POST', body: JSON.stringify({ message, tree: nt.sha, parents: [ref.object.sha] }) });
  await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) });
};

/* ---------- photos: resized in the browser (long edge 2400px), which also drops GPS and camera data ---------- */
const pending = new Map(); // path -> {b64, url}
const pickFiles = multi => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = !!multi; i.onchange = () => res([...i.files]); i.click() });
const prepImage = async (file, base) => {
  const bmp = await createImageBitmap(file); const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const url = c.toDataURL('image/jpeg', .84);
  const path = `images/uploads/${slug(base)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
  pending.set(path, { b64: url.split(',')[1], url }); return path;
};
const src = p => pending.get(p)?.url || (p ? '/' + String(p).replace(/^\//, '') : '');

/* ---------- state ---------- */
let edits = {};            // field -> value
let dirty = false;
const mark = () => { dirty = true; ui() };
addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = '' } });

const page = () => window.__page || null;
const fileOfStatic = () => { const n = location.pathname.replace(/^\/|\.html$|\/$/g, '') || 'index'; return n + '.html' };
const record = () => {
  const p = page(); if (!p) return null;
  if (p.file === 'collections') { for (const c of D.collections || []) { if (c.id === p.id && p.kind === 'c') return c; const it = (c.items || []).find(x => x.id === p.id); if (it && p.kind === 'k') return it } return null }
  return (D[p.file] || []).find(x => x.id === p.id) || null;
};

/* ---------- make the page editable ---------- */
const editable = (el, field, opts = {}) => {
  if (!el || el.dataset.sjf) return; el.dataset.sjf = field;
  try { el.contentEditable = opts.rich ? 'true' : 'plaintext-only' } catch (e) { el.contentEditable = 'true' }
  el.dataset.ph = opts.ph || 'Click to type';
  el.spellcheck = true;
  el.addEventListener('input', () => { edits[field] = opts.rich ? cleanHtml(el.innerHTML) : el.textContent.trim(); mark() });
  if (!opts.rich) el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur() } });
};
const cleanHtml = h => { const t = document.createElement('div'); t.innerHTML = h; $$('[contenteditable],[data-sjf],[style]', t).forEach(x => { x.removeAttribute('contenteditable'); x.removeAttribute('style') }); $$('img[data-path]', t).forEach(i => { i.setAttribute('src', i.dataset.path); i.removeAttribute('data-path') }); $$('.sjrt', t).forEach(x => x.remove()); return t.innerHTML.replace(/&nbsp;/g, ' ').trim() };

const heroPicker = (field) => {
  const h = $('.hero'); if (!h || $('.sjpick', h)) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sjpick'; b.textContent = 'Change header photo';
  b.onclick = async () => { const [f] = await pickFiles(); if (!f) return; const p = await prepImage(f, 'banner'); edits[field] = p; const sc = $('.hero .scene'); if (sc) { sc.innerHTML = `<img src="${src(p)}" alt="">`; sc.classList.add('dim') } mark() };
  h.appendChild(b);
};

const richToolbar = (el) => {
  const t = document.createElement('div'); t.className = 'sjrt'; t.contentEditable = 'false';
  const B = [['B', 'bold', 'Bold'], ['I', 'italic', 'Italic'], ['H', 'h3', 'Subheading'], ['¶', 'p', 'Normal text'], ['•', 'insertUnorderedList', 'Bullet list'], ['Link', 'link', 'Link'], ['Photo', 'photo', 'Insert photo']];
  t.innerHTML = B.map(([l, c, a]) => `<button type="button" data-c="${c}" aria-label="${a}" title="${a}">${l}</button>`).join('');
  t.addEventListener('mousedown', e => e.preventDefault());
  t.addEventListener('click', async e => {
    const c = e.target.closest('button')?.dataset.c; if (!c) return; el.focus();
    if (c === 'h3' || c === 'p') document.execCommand('formatBlock', false, c);
    else if (c === 'link') { const u = prompt('Link address (https://…)'); if (u) document.execCommand('createLink', false, u) }
    else if (c === 'photo') { const sel = getSelection(), r = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null; const [f] = await pickFiles(); if (!f) return; const p = await prepImage(f, (page()?.id || 'photo')); el.focus(); if (r) { sel.removeAllRanges(); sel.addRange(r) } document.execCommand('insertHTML', false, `<p><img src="${src(p)}" data-path="${p}" alt=""></p>`) }
    else document.execCommand(c);
    el.dispatchEvent(new Event('input'));
  });
  el.before(t);
};

/* photo grid on project / kit / interest pages */
let imgs = null;
const photoManager = () => {
  const g = $('#dgal'); if (!g) return;
  const draw = () => {
    g.hidden = false;
    g.innerHTML = `<h2 style="font-size:clamp(28px,3.4vw,38px);margin-bottom:20px">Photos</h2><div class="dgal">${imgs.map((x, k) => `<div class="sjimg" style="position:relative"><img src="${esc(src(x))}" alt="" loading="lazy" style="width:100%;display:block"><button type="button" class="sjdel" data-k="${k}" aria-label="Remove photo ${k + 1}">×</button></div>`).join('')}</div><button type="button" class="btn alt sjadd">Add photos</button>`;
    $$('.sjdel', g).forEach(b => b.onclick = () => { imgs.splice(+b.dataset.k, 1); edits.images = [...imgs]; mark(); draw() });
    $('.sjadd', g).onclick = async () => { const fs = await pickFiles(true); for (const f of fs) imgs.push(await prepImage(f, page()?.id || 'photo')); edits.images = [...imgs]; mark(); draw() };
  };
  draw();
};

const setup = () => {
  edits = {}; dirty = false; imgs = null;
  const p = page(), r = record();
  if (p && r) {
    const sumField = p.kind === 'k' ? 'caption' : 'summary';
    editable($('#dtitle'), 'title', { ph: 'Page title' });
    editable($('#dlead'), sumField, { ph: 'One line about it' });
    heroPicker('hero');
    if (p.kind === 'c') { editable($('#gintro'), 'intro', { rich: false, ph: 'Introduction' }); const gi = $('#gintro'); if (gi) gi.hidden = false }
    else if (p.kind !== 's') {
      let pr = $('#detail .prose');
      if (!pr) { const tx = $('#detail h2 + p'); if (tx) { pr = document.createElement('div'); pr.className = 'prose'; pr.style.marginTop = '14px'; tx.replaceWith(pr); pr.innerHTML = r.body || '' } }
      if (pr) { editable(pr, 'body', { rich: true, ph: 'Write the story here' }); richToolbar(pr) }
      imgs = [...(r.images || [])].filter(Boolean); photoManager();
    }
  } else if (!p) {
    editable($('.hero h1'), 'heading', { ph: 'Heading' });
    editable($('.hero .lead'), 'lead', { ph: 'Line under the heading' });
    if (document.body.dataset.page !== 'home') heroPicker('hero_image');
  }
  ui();
};

/* ---------- saving ---------- */
const yq = v => "'" + String(v).replace(/'/g, "''") + "'";
const setFront = (text, key, val) => { const m = text.match(/^---\n([\s\S]*?)\n---/); if (!m) return text; let fm = m[1]; const re = new RegExp('^' + key + ':.*$', 'm'); const line = key + ': ' + yq(val); fm = re.test(fm) ? fm.replace(re, line) : fm + '\n' + line; return text.replace(m[0], '---\n' + fm + '\n---') };
const dumpYaml = o => jsyaml.dump(o, { lineWidth: -1, noRefs: true });

const usedImages = () => { const s = JSON.stringify(edits); return [...pending.keys()].filter(k => s.includes(k)) };

const save = async () => {
  if (!dirty) return; const p = page();
  const bar = $('.sjbar .main'); bar.disabled = true; toast('Saving…', 0);
  try {
    await token();
    const files = usedImages().map(k => ({ path: k, b64: pending.get(k).b64 }));
    let what;
    if (p) {
      const path = `_data/${p.file}.yml`, data = jsyaml.load(await readFile(path));
      let rec;
      if (p.file === 'collections') { for (const c of data) { if (p.kind === 'c' && c.id === p.id) rec = c; const it = (c.items || []).find(x => x.id === p.id); if (p.kind === 'k' && it) rec = it } }
      else rec = data.find(x => x.id === p.id);
      if (!rec) throw new Error('Could not find this page in ' + path);
      Object.assign(rec, edits); Object.assign(record() || {}, edits);
      files.push({ path, text: dumpYaml(data) }); what = rec.title || p.id;
    } else {
      const path = fileOfStatic(); let t = await readFile(path);
      for (const [k, v] of Object.entries(edits)) t = setFront(t, k, v);
      files.push({ path, text: t }); what = path;
    }
    await commit(files, `Edit ${what} (admin mode)`);
    dirty = false; edits = {}; ui();
    toast('Saved. The live site updates in about a minute.', 6000);
  } catch (e) { toast(e.message || String(e), 8000) }
  finally { bar.disabled = false }
};

/* ---------- adding a page ---------- */
const addPage = async () => {
  if (dirty && !confirm('You have unsaved changes on this page. Continue without saving them?')) return;
  const cols = (D.collections || []).filter(c => !c.link);
  const v = await dialog(`<h2>Add a page</h2>
    <label for="sjw">Where</label>
    <select id="sjw" name="w">
      <option value="p">Projects and experiments</option>
      <option value="i">Interests and adventures</option>
      ${cols.map(c => `<option value="c:${esc(c.id)}">Creative media: ${esc(c.title)}</option>`).join('')}
    </select>
    <div id="sjcatw"><label for="sjcat">Category</label><select id="sjcat" name="cat"></select></div>
    <label for="sjt">Title</label><input id="sjt" name="t" required>
    <label for="sjs">One line about it</label><input id="sjs" name="s">
    <div class="row"><button value="cancel" formnovalidate>Cancel</button><button class="main" value="ok">Create page</button></div>`, d => {
    const w = d.querySelector('#sjw'), cat = d.querySelector('#sjcat'), cw = d.querySelector('#sjcatw');
    const fill = () => {
      let opts = [];
      if (w.value === 'p') opts = [...new Set((D.projects || []).map(x => x.category).filter(Boolean))];
      else if (w.value.startsWith('c:')) { const c = cols.find(x => x.id === w.value.slice(2)); opts = (c.filters || []).length ? c.filters : [...new Set((c.items || []).map(x => x.category).filter(Boolean))] }
      cw.hidden = !opts.length; cat.innerHTML = opts.map(o => `<option>${esc(o)}</option>`).join('');
    };
    w.onchange = fill; fill();
  });
  if (!v) return;
  toast('Creating the page…', 0);
  try {
    await token();
    const all = new Set([...(D.projects || []), ...(D.interests || []), ...(D.services || []), ...(D.collections || []).flatMap(c => [c, ...(c.items || [])])].map(x => x.id));
    let id = slug(v.t), n = 2; while (all.has(id)) id = slug(v.t) + '-' + n++;
    const body = '<p>Write your story here.</p>';
    let path, data;
    if (v.w === 'p' || v.w === 'i') {
      path = v.w === 'p' ? '_data/projects.yml' : '_data/interests.yml'; data = jsyaml.load(await readFile(path));
      data.push(v.w === 'p' ? { id, title: v.t, featured: false, category: v.cat || 'Other', status: 'In development', summary: v.s || '', image: '', images: [], body } : { id, title: v.t, summary: v.s || '', images: [], body });
    } else {
      path = '_data/collections.yml'; data = jsyaml.load(await readFile(path));
      const c = data.find(x => x.id === v.w.slice(2)); (c.items = c.items || []).push({ id, title: v.t, caption: v.s || '', category: v.cat || '', images: [], body });
    }
    await commit([{ path, text: dumpYaml(data) }], `Add page ${v.t} (admin mode)`);
    toast('Page created. Opening it as soon as the site has rebuilt (about a minute)…', 0);
    const t0 = Date.now();
    const poll = async () => {
      try { const h = await (await fetch('/project.html?sj=' + Date.now(), { cache: 'no-store' })).text(); if (h.includes('"' + id + '"')) { location.href = '/project#' + id; return } } catch (e) { }
      if (Date.now() - t0 < 5 * 60e3) setTimeout(poll, 8000); else toast('The page is saved on GitHub but the site is still rebuilding. Try /project#' + id + ' in a minute.', 0);
    };
    poll();
  } catch (e) { toast(e.message || String(e), 8000) }
};

/* ---------- toolbar ---------- */
const bar = document.createElement('div'); bar.className = 'sjbar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Admin mode');
bar.innerHTML = `<span class="st">Admin mode</span><button type="button" class="add">Add page</button><button type="button" class="main">Save</button><button type="button" class="out">Exit</button>`;
document.body.appendChild(bar);
const ui = () => { $('.st', bar).textContent = dirty ? 'Unsaved changes' : 'Admin mode'; $('.main', bar).disabled = !dirty };
$('.main', bar).onclick = save;
$('.add', bar).onclick = addPage;
$('.out', bar).onclick = () => { if (dirty && !confirm('Leave without saving?')) return; dirty = false; sessionStorage.removeItem('sjEdit'); location.href = location.pathname + location.hash };
addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save() } });

/* links keep admin mode on; re-arm after the site re-renders a hash page */
document.addEventListener('sj:rendered', () => setTimeout(setup, 0));
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a && dirty && !a.closest('.sjbar') && a.origin === location.origin && !confirm('You have unsaved changes. Leave this page?')) e.preventDefault() }, true);
setup();
})();

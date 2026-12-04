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
.sjmini{position:absolute;z-index:9998;display:flex;gap:6px;padding:5px;border-radius:999px;background:rgb(10 20 40/.86)}.sjmini button{all:unset;cursor:pointer;color:#fff;padding:7px 12px;border-radius:999px;font:500 13px/1 inherit}.sjmini button:hover{box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.6)}
[data-sjt]{outline:2px dashed transparent;outline-offset:4px;border-radius:4px}[data-sjt]:hover{outline-color:#D3E2F3}[data-sjt]:focus{outline:2px solid #8e5cf0}[data-sjt]:empty::before{content:attr(data-ph);opacity:.5}img[data-sjt]:hover{outline:2px dashed #D3E2F3;outline-offset:-2px}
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

/* ---------- photos: uploaded at full size. JPEGs are re-saved at full size and high quality so the GPS location and camera data are dropped; other formats go up untouched ---------- */
const pending = new Map(); // path -> {b64, url}
const pickFiles = multi => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = !!multi; i.onchange = () => res([...i.files]); i.click() });
const readB64 = f => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f) });
const prepImage = async (file, base) => {
  const isJpg = /jpe?g$/i.test(file.type) || /\.jpe?g$/i.test(file.name), isHeic = /hei[cf]/i.test(file.type + file.name);
  let url, ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  if (isJpg || isHeic) {
    const bmp = await createImageBitmap(file); const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
    c.getContext('2d').drawImage(bmp, 0, 0); url = c.toDataURL('image/jpeg', .92); ext = 'jpg';
  } else url = await readB64(file);
  const path = `images/uploads/${slug(base)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${ext}`;
  pending.set(path, { b64: url.split(',')[1], url }); return path;
};
const src = p => pending.get(p)?.url || (p ? '/' + String(p).replace(/^\//, '') : '');

/* ---------- state ---------- */
let edits = {};            // fields of the page's own record (project, kit, interest, collection)
let changes = [];          // free edits anywhere on the page: {type:'text'|'img'|'remove'|'add', ...}
let dirty = false, pageKey = null;
const mark = () => { dirty = true; ui() };
addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = '' } });

const page = () => window.__page || null;
const fileOfPage = () => { const n = location.pathname.replace(/^\/|\.html$|\/$/g, '') || 'index'; return n + '.html' };
const record = () => {
  const p = page(); if (!p) return null;
  if (p.file === 'collections') { for (const c of D.collections || []) { if (c.id === p.id && p.kind === 'c') return c; const it = (c.items || []).find(x => x.id === p.id); if (it && p.kind === 'k') return it } return null }
  return (D[p.file] || []).find(x => x.id === p.id) || null;
};

/* ---------- record fields (title, line, story, photos, header photo) ---------- */
const editable = (el, field, opts = {}) => {
  if (!el || el.dataset.sjf) return; el.dataset.sjf = field;
  try { el.contentEditable = opts.rich ? 'true' : 'plaintext-only' } catch (e) { el.contentEditable = 'true' }
  el.dataset.ph = opts.ph || 'Click to type'; el.spellcheck = true;
  if (edits[field] != null && !opts.rich) el.textContent = edits[field];
  el.addEventListener('input', () => { edits[field] = opts.rich ? cleanHtml(el.innerHTML) : el.textContent.trim(); mark() });
  if (!opts.rich) el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur() } });
};
const cleanHtml = h => { const t = document.createElement('div'); t.innerHTML = h; $$('.sjrt,.sjmini', t).forEach(x => x.remove()); $$('[contenteditable],[data-sjf],[data-sjt],[style],[spellcheck]', t).forEach(x => { ['contenteditable', 'style', 'spellcheck', 'data-sjf', 'data-sjt', 'data-ph'].forEach(a => x.removeAttribute(a)) }); $$('img[data-path]', t).forEach(i => { i.setAttribute('src', i.dataset.path); i.removeAttribute('data-path') }); return t.innerHTML.replace(/&nbsp;/g, ' ').trim() };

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

let imgs = null, caps = [];
const photoManager = () => {
  const g = $('#dgal'); if (!g) return;
  const draw = () => {
    g.hidden = false;
    g.innerHTML = `<h2 style="font-size:clamp(28px,3.4vw,38px);margin-bottom:20px">Photos</h2><div class="dgal">${imgs.map((x, k) => `<div class="sjimg" style="position:relative"><img src="${esc(src(x))}" alt="" loading="lazy" style="width:100%;display:block"><button type="button" class="sjdel" data-k="${k}" aria-label="Remove photo ${k + 1}">×</button><input class="sjcap" data-k="${k}" value="${esc(caps[k] || '')}" placeholder="Caption" aria-label="Caption for photo ${k + 1}" style="width:100%;box-sizing:border-box;margin-top:6px;padding:8px 10px;border-radius:10px;border:2px solid #D3E2F3;font:inherit;font-size:14px"></div>`).join('')}</div><button type="button" class="btn alt sjadd">Add photos</button>`;
    $$('.sjcap', g).forEach(i => i.oninput = () => { caps[+i.dataset.k] = i.value; edits.captions = [...caps]; mark() });
    $$('.sjdel', g).forEach(b => b.onclick = () => { imgs.splice(+b.dataset.k, 1); caps.splice(+b.dataset.k, 1); edits.images = [...imgs]; edits.captions = [...caps]; mark(); draw() });
    $('.sjadd', g).onclick = async () => { const fs = await pickFiles(true); for (const f of fs) imgs.push(await prepImage(f, page()?.id || 'photo')); edits.images = [...imgs]; mark(); draw() };
  };
  draw();
};

/* ---------- everything else on the page: any text, any photo, add or remove paragraphs and list items ---------- */
const TEXT = 'h1,h2,h3,h4,h5,h6,p,li,figcaption,blockquote,dt,dd,th,td,label,summary,span,b,strong,em,i,small,a,button,option,div';
const skip = el => el.closest('.sjbar,.sjrt,.sjmini,.sjpick,.sjdel,.sjadd,.sjph,dialog,nav,script,style,noscript,svg,select,[data-sjf],#dgal,.sjtoast,[aria-hidden="true"]');
const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
/* an editable unit is the outermost element that carries text of its own; bold or links inside it stay part of it */
const units = () => $$(TEXT).filter(el => ownText(el) && !skip(el) && !el.parentElement.closest('[data-sjt]') && !(el.parentElement && ownText(el.parentElement) && el.parentElement.closest('main,header.hero,footer')));
let mini;
const miniBar = el => {
  if (!mini) { mini = document.createElement('div'); mini.className = 'sjmini'; mini.innerHTML = '<button type="button" data-a="add">+ Add below</button><button type="button" data-a="rm">Remove</button>'; document.body.appendChild(mini); mini.addEventListener('mousedown', e => e.preventDefault()); mini.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a, t = mini.__el; if (!a || !t) return; a === 'rm' ? removeEl(t) : addBelow(t) }) }
  if (!/^(P|LI)$/.test(el.tagName)) { mini.hidden = true; return }
  const r = el.getBoundingClientRect(); mini.__el = el; mini.hidden = false; mini.style.top = (scrollY + r.top - 40) + 'px'; mini.style.left = (scrollX + Math.max(8, r.right - 240)) + 'px';
};
const freeText = el => {
  if (el.dataset.sjt) return; el.dataset.sjt = '1'; el.__o = { text: el.textContent.trim(), html: el.innerHTML.trim(), outer: el.outerHTML };
  el.contentEditable = 'true'; el.spellcheck = true;
  el.addEventListener('focus', () => miniBar(el));
  el.addEventListener('blur', () => setTimeout(() => { if (mini && mini.__el === el && !el.matches(':focus')) mini.hidden = true }, 150));
  el.addEventListener('input', () => { let c = changes.find(x => x.el === el && x.type === 'text'); if (!c) changes.push(c = { type: 'text', el, o: el.__o }); c.text = el.textContent.trim(); c.html = cleanHtml(el.innerHTML); mark() });
  el.addEventListener('keyup', e => { if (e.key === ' ' && el.closest('summary')) e.preventDefault() });
  el.addEventListener('keydown', e => { if (e.key === ' ' && el.closest('summary')) { e.preventDefault(); document.execCommand('insertText', false, ' '); return } if (e.key === 'Enter' && !e.shiftKey && /^(P|LI)$/.test(el.tagName)) { e.preventDefault(); addBelow(el) } else if (e.key === 'Enter' && !/^(P|LI|BLOCKQUOTE|DD)$/.test(el.tagName)) { e.preventDefault(); el.blur() } });
};
const removeEl = el => { if (el.__new) { changes = changes.filter(c => c.el !== el); } else changes.push({ type: 'remove', el, o: el.__o }); el.remove(); mini.hidden = true; mark() };
const addBelow = el => {
  const n = el.cloneNode(false); n.removeAttribute('data-sjt'); n.textContent = ''; el.after(n);
  const anchor = el.__new ? el.__anchor : el; n.__new = true; n.__anchor = anchor;
  const c = { type: 'add', el: n, anchor: anchor.__o, prev: el }; changes.push(c);
  n.contentEditable = 'true'; n.dataset.sjt = '1'; n.dataset.ph = 'New text';
  n.addEventListener('input', () => { c.text = n.textContent.trim(); c.html = cleanHtml(n.innerHTML); mark() });
  n.addEventListener('focus', () => miniBar(n));
  n.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addBelow(n) } });
  n.focus(); mark();
};
const freeImg = img => {
  if (img.dataset.sjt || img.closest('.sjbar,dialog,#dgal,[data-sjf]')) return; img.dataset.sjt = '1'; img.style.cursor = 'pointer'; img.title = 'Click to replace this photo';
  img.__replace = async () => {
    const [f] = await pickFiles(); if (!f) return; const orig = img.__orig || (img.__orig = (img.getAttribute('src') || '').replace(/^(\.\/|\/)/, ''));
    const p = await prepImage(f, 'photo'); img.src = src(p); img.removeAttribute('srcset');
    changes = changes.filter(c => !(c.type === 'img' && c.orig === orig)); changes.push({ type: 'img', orig, now: p }); mark();
  };
};
const freeAll = () => {
  units().filter(el => el.closest('main,header.hero,footer')).forEach(freeText);
  $$('main img, header.hero img, footer img').filter(i => !skip(i)).forEach(freeImg);
  galleryPhotos();
};
/* collection pages: each card gets its own photo list (add, remove, reorder) */
const galleryPhotos = () => {
  const p = page(); if (!p || p.kind !== 'c') return; const col = record(); if (!col) return;
  $$('.gi').forEach(card => {
    if (card.querySelector('.sjph')) return;
    const t = card.querySelector('.gt')?.__o?.text || card.querySelector('.gt')?.textContent.trim(); const it = (col.items || []).find(x => x.title === t); if (!it) return;
    const b = document.createElement('span'); b.className = 'sjpick sjph'; b.setAttribute('role', 'button'); b.tabIndex = 0; b.textContent = 'Edit'; b.style.cssText = 'top:10px;right:10px;bottom:auto;font-size:13px;padding:7px 12px';
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); itemPhotos(it) }, true);
    if (getComputedStyle(card).position === 'static') card.style.position = 'relative'; card.appendChild(b);
  });
};
const itemPhotos = it => {
  const cur = itemEdits.get(it.id || it.title) || {}; const list = [...(cur.images || it.images || [])]; const f = { title: cur.title ?? it.title ?? '', caption: cur.caption ?? it.caption ?? '' };
  const d = document.createElement('dialog'); d.className = 'sjdlg'; d.style.maxWidth = '760px'; document.body.appendChild(d);
  const draw = () => {
    d.innerHTML = `<h2>Edit: ${esc(f.title)}</h2><label>Title</label><input data-f="title" value="${esc(f.title)}"><label>Caption</label><textarea data-f="caption" rows="3">${esc(f.caption)}</textarea><label>Photos</label><p>The first photo is the cover. Use the arrows to reorder.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px">${list.map((x, k) => `<div style="position:relative"><img src="${esc(src(x))}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block"><button type="button" class="sjdel" data-rm="${k}" aria-label="Remove photo ${k + 1}">×</button><div style="display:flex;gap:6px;justify-content:center;margin-top:6px"><button type="button" data-mv="${k},-1" aria-label="Move left"${k ? '' : ' disabled'}>←</button><button type="button" data-mv="${k},1" aria-label="Move right"${k < list.length - 1 ? '' : ' disabled'}>→</button></div></div>`).join('')}</div><div class="row"><button type="button" data-add>Add photos</button><button type="button" class="main" data-done>Done</button></div>`;
  };
  d.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.rm != null) list.splice(+t.dataset.rm, 1);
    else if (t.dataset.mv) { const [k, dd] = t.dataset.mv.split(',').map(Number); [list[k], list[k + dd]] = [list[k + dd], list[k]] }
    else if (t.hasAttribute('data-add')) { for (const f of await pickFiles(true)) list.push(await prepImage(f, it.id || it.title)) }
    else if (t.hasAttribute('data-done')) { save1(); d.close(); return }
    save1(); draw();
  });
  const save1 = () => { $$('[data-f]', d).forEach(x => f[x.dataset.f] = x.value); itemEdits.set(it.id || it.title, { images: [...list], title: f.title, caption: f.caption }); mark() };
  d.addEventListener('input', () => save1());
  d.addEventListener('close', () => d.remove()); draw(); d.showModal();
};
const itemEdits = new Map();
let mo; const watch = () => { if (mo) return; let t; mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(freeAll, 120) }); mo.observe(document.body, { childList: true, subtree: true }) };
/* a click on any photo replaces it, even when a caption or overlay sits on top of it */
document.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.target.closest('[contenteditable="true"],[contenteditable="plaintext-only"],.sjbar,.sjpick,.sjph,.sjdel,.sjadd,dialog,.sjrt,.sjmini,nav,input,textarea,select,video')) return;
  const img = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.tagName === 'IMG' && x.__replace);
  if (img) { e.preventDefault(); e.stopPropagation(); img.__replace() }
}, true);
/* typing inside a link must not follow it; Cmd/Ctrl-click still does */
document.addEventListener('click', e => { const ed = e.target.closest('[contenteditable="true"],[contenteditable="plaintext-only"],img[data-sjt]'); const a = e.target.closest('a[href],button:not(.sjbar button):not(dialog button)'); if (ed && a && !a.closest('.sjbar,dialog,.sjrt,.sjmini,#dgal') && !(e.metaKey || e.ctrlKey)) { e.preventDefault(); e.stopPropagation() } }, true);

const setup = () => {
  const p = page(), key = p ? p.file + ':' + p.id : location.pathname;
  if (key !== pageKey) { edits = {}; changes = []; dirty = false; pageKey = key }
  imgs = null;
  const r = record();
  if (p && r) {
    editable($('#dtitle'), 'title', { ph: 'Page title' });
    editable($('#dlead'), p.kind === 'k' ? 'caption' : 'summary', { ph: 'One line about it' });
    heroPicker('hero');
    if (p.kind === 'c') { editable($('#gintro'), 'intro', { ph: 'Introduction' }); const gi = $('#gintro'); if (gi) gi.hidden = false }
    else if (p.kind !== 's') {
      let pr = $('#detail .prose');
      if (!pr) { const tx = $('#detail h2 + p'); if (tx) { pr = document.createElement('div'); pr.className = 'prose'; pr.style.marginTop = '14px'; tx.replaceWith(pr); pr.innerHTML = r.body || '' } }
      if (pr) { if (edits.body != null) pr.innerHTML = edits.body; editable(pr, 'body', { rich: true, ph: 'Write the story here' }); richToolbar(pr) }
      imgs = [...(edits.images || r.images || [])].filter(Boolean); caps = [...(edits.captions || r.captions || [])]; photoManager();
    }
  } else if (document.body.dataset.page !== 'home' && $('.hero')) heroPicker('hero_image');
  freeAll(); watch(); ui();
};

/* ---------- finding where a piece of text lives in the site's files ---------- */
const decode = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value };
const plain = s => decode(String(s).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const norm = s => String(s).replace(/\s+/g, ' ').trim();
const cache = {};
const loadSources = async () => {
  if (cache.__done) return cache;
  const list = await gh(`/repos/${REPO}/contents/_data?ref=${BRANCH}&t=${Date.now()}`);
  const paths = list.filter(x => /\.ya?ml$/.test(x.name)).map(x => x.path).concat([fileOfPage(), '_layouts/default.html', 'cv/cv.md', 'site.js']);
  await Promise.all(paths.map(async p => { try { cache[p] = { text: await readFile(p) } } catch (e) { } }));
  for (const [p, f] of Object.entries(cache)) {
    if (p.endsWith('.yml') || p.endsWith('.yaml')) f.yaml = jsyaml.load(f.text);
    else { const m = f.text.match(/^---\n([\s\S]*?)\n---\n?/); if (m) { f.fm = jsyaml.load(m[1]) || {}; f.fmRaw = m[0]; f.body = f.text.slice(m[0].length) } else f.body = f.text }
  }
  cache.__done = true; return cache;
};
/* walk every string in a YAML document; cb(value, set(newValue), parentArray, index) */
const walk = (o, cb) => { if (Array.isArray(o)) o.forEach((v, i) => typeof v === 'string' ? cb(v, x => o[i] = x, o, i) : walk(v, cb)); else if (o && typeof o === 'object') for (const k of Object.keys(o)) typeof o[k] === 'string' ? cb(o[k], x => o[k] = x, null, k) : walk(o[k], cb) };
const findText = (o) => {
  const hits = [], t = norm(o.text), h = o.html;
  for (const [p, f] of Object.entries(cache)) {
    if (p === '__done') continue;
    const docs = f.yaml ? [f.yaml] : f.fm ? [f.fm] : [];
    docs.forEach(d => walk(d, (v, set, arr, i) => {
      if (norm(v) === t || plain(v) === t || v === h) hits.push({ p, f, whole: true, v, set, arr, i });
      else if (v.includes(h) && h.length > 3) hits.push({ p, f, sub: h, v, set });
      else if (norm(v).includes(t) && v.includes(t) && t.length > 3) hits.push({ p, f, sub: t, v, set });
    }));
    if (f.body != null) { for (const n of [h, o.outer, t, esc(t)]) { if (n && n.length > 3 && f.body.includes(n)) { hits.push({ p, f, html: n, count: f.body.split(n).length - 1 }); break } } }
  }
  const pref = hits.filter(x => x.p === fileOfPage()); const pool = pref.length ? pref : hits;
  return pool;
};
const applyChange = c => {
  const o = c.o || c.anchor; const hits = findText(o);
  if (c.type === 'text' && (hits.length !== 1 || hits[0].count > 1) && windowEdit(o.text, c.text)) return;
  const label = `"${(o.text || '').slice(0, 40)}${(o.text || '').length > 40 ? '…' : ''}"`;
  if (!hits.length) throw new Error(`Couldn't find ${label} in the site's files. Change it in the CMS instead.`);
  if (hits.length > 1 || hits[0].count > 1) throw new Error(`${label} appears in more than one place, so I didn't guess which to change. Change it in the CMS instead.`);
  const x = hits[0], f = x.f; f.dirty = true;
  const rich = s => /<[a-z]/i.test(s);
  if (c.type === 'text') {
    if (x.whole) x.set(rich(x.v) ? c.html : c.text);
    else if (x.sub) x.set(x.v.replace(x.sub, x.sub === o.html ? c.html : c.text));
    else f.body = f.body.replace(x.html, x.html === o.html ? c.html : x.html === o.outer ? o.outer.replace(o.html, c.html) : esc(c.text));
  } else if (c.type === 'remove') {
    if (x.whole && x.arr) x.arr.splice(x.i, 1);
    else if (x.html === o.outer) f.body = f.body.replace(o.outer, '');
    else if (x.v && x.v.includes(o.outer)) x.set(x.v.replace(o.outer, ''));
    else throw new Error(`Couldn't remove ${label} safely. Remove it in the CMS instead.`);
  } else if (c.type === 'add') {
    const val = c.text || ''; if (!val) return;
    const newOuter = o.outer.replace(o.html, c.html || esc(val));
    c.__after = c.__after || 0;
    if (x.whole && x.arr) x.arr.splice(x.i + 1 + (c.__n || 0), 0, rich(x.v) ? c.html : val);
    else if (x.html === o.outer) f.body = f.body.replace(o.outer, o.outer + newOuter);
    else if (x.v && x.v.includes(o.outer)) x.set(x.v.replace(o.outer, o.outer + newOuter));
    else throw new Error(`Couldn't add text after ${label} safely. Add it in the CMS instead.`);
  }
};
/* text built from several sources (CV lines, labels): change only the edited stretch, with enough words around it to be unique */
const windowEdit = (oldT, newT) => {
  oldT = norm(oldT); newT = norm(newT); let a = 0; while (a < oldT.length && oldT[a] === newT[a]) a++;
  let b = 0; while (b < oldT.length - a && b < newT.length - a && oldT[oldT.length - 1 - b] === newT[newT.length - 1 - b]) b++;
  const spots = []; for (const [p, f] of Object.entries(cache)) { if (p === '__done') continue; const docs = f.yaml ? [f.yaml] : f.fm ? [f.fm] : []; docs.forEach(d => walk(d, (v, set) => spots.push({ get: () => v, put: x => { set(x); v = x; f.dirty = true } }))); if (f.body != null) spots.push({ get: () => f.body, put: x => { f.body = x; f.dirty = true } }) }
  for (let l = Math.min(a, 3), r = Math.min(b, 3); ; ) {
    const from = oldT.slice(a - l, oldT.length - b + r), to = newT.slice(a - l, newT.length - b + r);
    if (from.length >= 3) { const found = spots.filter(s => s.get().includes(from)); const n = found.reduce((k, s) => k + s.get().split(from).length - 1, 0); if (n === 1) { const s = found[0]; s.put(s.get().replace(from, to)); return true } if (n === 0) return false }
    if (l >= a && r >= b) return false; l = Math.min(a, l + 4); r = Math.min(b, r + 4);
  }
};
const applyImg = c => {
  let n = 0;
  for (const [p, f] of Object.entries(cache)) {
    if (p === '__done') continue;
    const docs = f.yaml ? [f.yaml] : f.fm ? [f.fm] : [];
    docs.forEach(d => walk(d, (v, set) => { const vv = v.replace(/^\//, ''); if (vv === c.orig) { set(c.now); n++; f.dirty = true } else if (v.includes(c.orig) && /<img/i.test(v)) { set(v.split(c.orig).join(c.now)); n++; f.dirty = true } }));
    if (f.body && f.body.includes(c.orig)) { f.body = f.body.split(c.orig).join(c.now); n++; f.dirty = true }
  }
  if (!n) throw new Error(`Couldn't find where the photo ${c.orig} is set. Replace it in the CMS instead.`);
};

/* ---------- saving ---------- */
const dumpYaml = o => jsyaml.dump(o, { lineWidth: -1, noRefs: true });
const save = async () => {
  if (!dirty) return; const p = page();
  const btn = $('.sjbar .main'); btn.disabled = true; toast('Saving…', 0);
  try {
    await token(); for (const k of Object.keys(cache)) delete cache[k]; await loadSources();
    if (Object.keys(edits).length) {
      if (p) {
        const f = cache[`_data/${p.file}.yml`]; let rec;
        if (p.file === 'collections') { for (const c of f.yaml) { if (p.kind === 'c' && c.id === p.id) rec = c; const it = (c.items || []).find(x => x.id === p.id); if (p.kind === 'k' && it) rec = it } }
        else rec = f.yaml.find(x => x.id === p.id);
        if (!rec) throw new Error('Could not find this page in the data files.');
        Object.assign(rec, edits); if (!rec.page_id) { const ids = f.yaml.flatMap(x => [x, ...(x.items || [])]).map(x => +x.page_id || 0); rec.page_id = Math.max(0, ...ids) + 1 } rec.revision = Math.floor(parseFloat(rec.revision) || 1) + 1; rec.updated = new Date().toISOString().slice(0, 10); f.dirty = true; Object.assign(record() || {}, edits);
      } else { const f = cache[fileOfPage()]; if (f && f.fm) { Object.assign(f.fm, edits); f.dirty = true } }
    }
    if (itemEdits.size) { const f = cache['_data/collections.yml']; f.yaml.forEach(c => (c.items || []).forEach(x => { const v = itemEdits.get(x.id || x.title); if (v) { x.images = v.images; x.title = v.title; if (v.caption || x.caption != null) x.caption = v.caption; f.dirty = true } })) }
    const errs = [];
    for (const c of changes) { try { c.type === 'img' ? applyImg(c) : applyChange(c) } catch (e) { errs.push(e.message) } }
    const used = JSON.stringify([edits, changes.map(c => [c.now, c.html]), [...itemEdits.values()].map(v => v.images)]);
    const files = [...pending.keys()].filter(k => used.includes(k)).map(k => ({ path: k, b64: pending.get(k).b64 }));
    for (const [path, f] of Object.entries(cache)) {
      if (path === '__done' || !f.dirty) continue;
      if (f.fm && f.fm.page_id) { f.fm.revision = Math.floor(parseFloat(f.fm.revision) || 1) + 1; f.fm.updated = new Date().toISOString().slice(0, 10) }
      files.push({ path, text: f.yaml ? dumpYaml(f.yaml) : f.fm ? '---\n' + dumpYaml(f.fm) + '---\n' + f.body : f.body });
    }
    if (files.length) await commit(files, `Edit ${(p && record()?.title) || fileOfPage()} (admin mode)`);
    if (errs.length) { toast((files.length ? 'Saved, except: ' : 'Nothing saved: ') + errs.join(' '), 0); changes = changes.filter(c => 0); dirty = false; ui(); return }
    dirty = false; edits = {}; changes = []; itemEdits.clear(); ui();
    toast('Saved. The live site updates in about a minute.', 6000);
  } catch (e) { toast(e.message || String(e), 8000) }
  finally { btn.disabled = false }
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
bar.innerHTML = `<span class="st">Admin mode</span><button type="button" class="add">Add page</button><button type="button" class="del" hidden>Delete page</button><button type="button" class="main">Save</button><button type="button" class="out">Exit</button>`;
document.body.appendChild(bar);
const ui = () => { $('.st', bar).textContent = dirty ? 'Unsaved changes' : 'Admin mode'; $('.main', bar).disabled = !dirty; const p = page(); $('.del', bar).hidden = !(p && p.kind !== 'c' && p.kind !== 's' && record()) };
$('.del', bar).onclick = async () => {
  const p = page(), r = record(); if (!p || !r) return;
  const v = await dialog(`<h2>Delete this page?</h2><p><b>${esc(r.title)}</b> will be taken off the site. Its photos stay in the repository, and GitHub keeps the old version in the history if you want it back.</p><div class="row"><button value="cancel">Keep it</button><button class="main" value="ok">Delete page</button></div>`);
  if (!v) return; toast('Deleting…', 0);
  try {
    const path = `_data/${p.file}.yml`, data = jsyaml.load(await readFile(path));
    if (p.file === 'collections') data.forEach(c => { c.items = (c.items || []).filter(x => x.id !== p.id) }); else data.splice(data.findIndex(x => x.id === p.id), 1);
    await commit([{ path, text: dumpYaml(data) }], `Delete page ${r.title} (admin mode)`);
    dirty = false; toast('Deleted. It disappears from the live site in about a minute.', 0);
    setTimeout(() => location.href = p.kind === 'k' && p.col ? '/collection#' + p.col : '/', 2500);
  } catch (e) { toast(e.message || String(e), 8000) }
};
$('.main', bar).onclick = save;
$('.add', bar).onclick = addPage;
$('.out', bar).onclick = () => { if (dirty && !confirm('Leave without saving?')) return; dirty = false; sessionStorage.removeItem('sjEdit'); location.href = location.pathname + location.hash };
addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save() } });

/* links keep admin mode on; re-arm after the site re-renders a hash page */
document.addEventListener('sj:rendered', () => setTimeout(setup, 0));
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a && dirty && !a.closest('.sjbar') && a.origin === location.origin && !confirm('You have unsaved changes. Leave this page?')) e.preventDefault() }, true);
setup();
})();

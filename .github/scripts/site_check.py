"""Quality gate for samuraijon.com.

Checks the repo against the site rules (project doc site-rules.md) and the standing privacy rules.
Each finding has a severity:
  FATAL    breaks a privacy, security or legal rule, or a page; the workflow fails
  WARNING  breaks a house rule; fix soon
  INFO     worth knowing
Run from the repo root:  python3 .github/scripts/site_check.py   (add --json for machine output)
"""
import os, re, sys, glob, json, collections
from PIL import Image

ROOT = '.'
SKIP_DIRS = ('.git', 'node_modules', 'incoming', 'images/_s', 'images/originals', 'images/sfx-originals', '_site')
F = []  # findings


def add(sev, rule, where, msg):
    F.append({'severity': sev, 'rule': rule, 'where': where, 'message': msg})


def files(exts):
    for p in glob.glob('**/*', recursive=True):
        if os.path.isdir(p) or p.startswith(SKIP_DIRS) or any('/' + s + '/' in '/' + p for s in ('.git',)):
            continue
        if p.lower().endswith(exts):
            yield p


def read(p):
    try:
        return open(p, encoding='utf-8', errors='ignore').read()
    except Exception:
        return ''


TEXT = ('.html', '.yml', '.yaml', '.js', '.md', '.json', '.css', '.txt', '.svg', '.xml')
texts = {p: read(p) for p in files(TEXT) if not p.startswith('.github')}

# ---------- P: privacy ----------
# P1 phone numbers (Dutch/Australian mobile formats, +31/+61)
phone = re.compile(r'(?<![\w/.-])(?:\+(?:31|61)(?:[\s-]?\d){8,10}|\b0[46](?:[\s-]?\d){8})\b')
for p, t in texts.items():
    if p.endswith(('.css', '.svg')):
        continue
    for m in phone.finditer(t):
        s = m.group(0)
        digits = re.sub(r'\D', '', s)
        if 9 <= len(digits) <= 12 and not re.search(r'\d{4}-\d{2}-\d{2}', t[max(0, m.start() - 6):m.end() + 6]):
            add('FATAL', 'P1 no personal phone numbers', p, f'possible phone number "{s.strip()}"')
# P2 personal email addresses (business placeholders and noreply are fine)
okmail = re.compile(r'(hello|info|contact|studio|noreply|no-reply|users\.noreply|example)', re.I)
for p, t in texts.items():
    for m in re.finditer(r'[\w.+-]+@[\w-]+\.[\w.]+', t):
        e = m.group(0)
        if e.endswith(('.png', '.jpg', '.svg', '.webp')) or okmail.search(e) or '@2x' in e or e in ('ab@gmail.com',):
            continue
        if re.search(r'gmail|hotmail|outlook|icloud|kanzume|uq\.edu|bsigroup|tno\.nl', e, re.I):
            add('FATAL', 'P2 no personal email addresses', p, f'email address "{e}"')
# P3 GPS in published photos
for p in files(('.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff')):
    try:
        ex = Image.open(p).getexif()
        if ex and ex.get_ifd(0x8825):
            add('FATAL', 'P3 photos carry no GPS location', p, 'GPS data in the file')
    except Exception:
        pass
# P4 CV: only the public mirror, never referees
for p, t in texts.items():
    if re.search(r'\breferees?\b', t, re.I) and p.startswith(('cv/', '_data')) and not p.endswith('.gs'):
        add('WARNING', 'P4 CV shows no referees', p, 'mentions referees')

# ---------- S: security / what gets published ----------
for p in texts:
    if re.search(r'(^|/)(qms|admin)/.*\.(md|csv|html)$', p) and not p.startswith('.github'):
        add('FATAL', 'S1 admin and QMS pages are not published', p, 'admin/QMS file in the public repo')
for p, t in texts.items():
    if re.search(r'ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9]{20,}', t):
        add('FATAL', 'S2 no secrets in the repo', p, 'looks like an access token or API key')

# ---------- R: site rules ----------
BIZ = ('annex/', 'ronin/', 'bloodline/', 'echappee/', 'sites/')
for p, t in texts.items():
    if not (p.startswith(BIZ) and p.endswith('.html')):
        continue
    # R1 one-way links: business sites don't link to samuraijon.com (except /about)
    for m in re.finditer(r'href="(https?://(?:www\.)?samuraijon\.com[^"]*)"', t):
        if not re.search(r'samuraijon\.com/about', m.group(1)):
            add('FATAL', 'R1 business sites do not link back to samuraijon.com', p, m.group(1))
    # R7 beta: noindex on every business page
    if 'noindex' not in t:
        add('WARNING', 'R7 business sites stay noindex while in beta', p, 'no noindex meta tag')

# R2 clean addresses: internal links without .html
for p, t in texts.items():
    if p.endswith('.html') and not p.startswith(BIZ):
        for m in re.finditer(r'href="/?([\w-]+)\.html(?:[#?][^"]*)?"', t):
            add('WARNING', 'R2 internal links use clean addresses (no .html)', p, m.group(0))

# ---------- C: content integrity ----------
import yaml
data = {}
for p in glob.glob('_data/*.yml'):
    try:
        data[p] = yaml.safe_load(read(p))
    except Exception as e:
        add('FATAL', 'C0 data files parse', p, str(e)[:120])


def walk(o, path=''):
    if isinstance(o, dict):
        yield path, o
        for k, v in o.items():
            yield from walk(v, f'{path}.{k}')
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, f'{path}[{i}]')


ids = collections.defaultdict(list)
for p, d in data.items():
    for path, o in walk(d):
        where = f'{p}{path}' + (f' ({o.get("id")})' if isinstance(o.get('id'), str) else '')
        # C1 every referenced local file exists
        for k, v in o.items():
            vals = v if isinstance(v, list) else [v]
            for x in vals:
                if isinstance(x, str) and re.match(r'^(images|files)/[^ ]+\.\w{2,4}$', x) and not os.path.exists(x):
                    add('FATAL', 'C1 referenced files exist', where, f'missing {x}')
        # C2 one caption per photo
        if isinstance(o.get('images'), list) and o['images']:
            caps = o.get('captions') or []
            if len(caps) != len(o['images']) and not (len(o['images']) == 1 and (o.get('caption') or o.get('title'))):
                add('WARNING', 'C2 every photo has a caption', where, f'{len(o["images"])} photos, {len(caps)} captions')
        # C3 page records: id, revision, updated
        if 'page_id' in o:
            ids[str(o['page_id'])].append(where)
            if not o.get('updated'):
                add('WARNING', 'C3 every page has a record (ID, revision, last updated)', where, 'no updated date')
        # C4 links have labels and absolute or local targets
        for l in o.get('links') or []:
            if isinstance(l, dict):
                u = l.get('url', '')
                if not l.get('label'):
                    add('WARNING', 'C4 links are labelled', where, u)
                if u.startswith(('files/', 'images/')) and not os.path.exists(u):
                    add('FATAL', 'C1 referenced files exist', where, f'missing {u}')
for k, v in ids.items():
    if len(v) > 1:
        add('WARNING', 'C3 page IDs are unique', ', '.join(v[:3]), f'page_id {k} used {len(v)} times')

# C5 local file references in HTML/JS exist
for p, t in texts.items():
    if not p.endswith(('.html', '.js', '.css')) or p.startswith(BIZ) or p.startswith('admin'):
        continue
    for m in re.finditer(r'''(?:src|href)=["'](?:\./|/)?((?:images|files|shared)/[^"'?#]+)["']''', t):
        f = m.group(1)
        if '${' in f or '{{' in f:
            continue
        if not os.path.exists(f):
            add('FATAL', 'C1 referenced files exist', p, f'missing {f}')

# ---------- I: images ----------
used = set()
for t in texts.values():
    used.update(re.findall(r'images/[\w./-]+\.(?:jpg|jpeg|png|webp|svg|gif)', t))
for p in files(('.jpg', '.jpeg', '.png', '.webp')):
    if not p.startswith('images/'):
        continue
    try:
        w, h = Image.open(p).size
    except Exception:
        add('WARNING', 'I0 images open', p, 'cannot read')
        continue
    sz = os.path.getsize(p)
    if max(w, h) > 2400:
        add('WARNING', 'I1 site photos are at most 2400 px', p, f'{w}x{h}')
    if sz > 1_500_000:
        add('WARNING', 'I2 site photos are under 1.5 MB', p, f'{sz // 1000} kB')
    if p in used and max(w, h) < 1000 and not p.startswith(('images/logos', 'images/icons')):
        add('INFO', 'I3 photos are sharp (at least 1000 px)', p, f'{w}x{h}')
    if p not in used and not p.startswith(('images/logos', 'images/patterns', 'images/icons', 'images/banners')):
        add('INFO', 'I4 unused images', p, 'not referenced anywhere')

# ---------- E: English ----------
us = re.compile(r'\b(color|colors|favorite|organize[ds]?|organization|analyze[ds]?|center|centers|meter|meters|gray|traveling|traveled|catalog)\b')
for p, d in data.items():
    for path, o in walk(d):
        for k in ('title', 'summary', 'caption', 'body', 'intro', 'blurb'):
            v = o.get(k)
            if isinstance(v, str):
                for m in us.finditer(re.sub(r'<[^>]+>|https?://\S+|\bcolor:', ' ', v)):
                    add('WARNING', 'E1 British English', f'{p}{path}.{k}', f'"{m.group(0)}"')

# ---------- report ----------
order = {'FATAL': 0, 'WARNING': 1, 'INFO': 2}
F.sort(key=lambda f: (order[f['severity']], f['rule'], f['where']))
if '--json' in sys.argv:
    print(json.dumps(F, indent=1))
else:
    c = collections.Counter(f['severity'] for f in F)
    by = collections.Counter((f['severity'], f['rule']) for f in F)
    print(f"FATAL {c['FATAL']}  WARNING {c['WARNING']}  INFO {c['INFO']}")
    for (s, r), n in sorted(by.items(), key=lambda x: (order[x[0][0]], x[0][1])):
        print(f'  {s:8} {n:4}  {r}')
    if '-v' in sys.argv:
        for f in F:
            print(f"{f['severity']:8} {f['rule'][:40]:40} {f['where'][:70]:70} {f['message'][:90]}")
sys.exit(1 if any(f['severity'] == 'FATAL' for f in F) else 0)

"""Move a service website's folder when its site_slug changes in _data/services.yml.
The old address keeps working: a small redirect page is left behind."""
import os, re, subprocess, yaml
svcs = yaml.safe_load(open('_data/services.yml')) or []
paths = yaml.safe_load(open('_data/site_paths.yml')) or {}
changed = False
def clean(s): return re.sub(r'[^a-z0-9-]+', '-', str(s or '').strip().lower()).strip('-')
for s in svcs:
    sid, new = s.get('id'), clean(s.get('site_slug'))
    old = paths.get(sid)
    if not sid or not new or not old or new == old or not os.path.isdir(old):
        continue
    if os.path.exists(new):
        stub = os.path.join(new, 'index.html')
        if os.listdir(new) == ['index.html'] and 'http-equiv="refresh"' in open(stub).read():
            subprocess.run(['git', 'rm', '-q', '-r', new], check=True)   # old redirect stub, safe to replace
        else:
            print(f'skip {sid}: {new}/ already exists'); continue
    subprocess.run(['git', 'mv', old, new], check=True)
    os.makedirs(old, exist_ok=True)
    with open(os.path.join(old, 'index.html'), 'w') as f:
        f.write(f'---\nlayout: null\nsitemap: false\n---\n<!DOCTYPE html><html><head><meta charset="utf-8">'
                f'<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=../{new}/">'
                f'<script>location.replace("../{new}/"+location.pathname.split("/{old}/")[1]+location.hash)</script>'
                f'</head><body><a href="../{new}/">Moved</a></body></html>\n')
    subprocess.run(['git', 'add', old], check=True)
    paths[sid] = new; changed = True; print(f'{sid}: {old}/ -> {new}/')
if changed:
    with open('_data/site_paths.yml', 'w') as f:
        f.write('# Where each service\'s website folder currently lives. Maintained automatically by\n'
                '# .github/workflows/site-slugs.yml – change site_slug in services.yml instead.\n')
        yaml.safe_dump(paths, f, sort_keys=False, allow_unicode=True)

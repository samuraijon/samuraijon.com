"""Annual review: every page whose 'updated' date is a year old or more gets a review revision.

Revisions are major.minor. An edit (admin mode) starts the next whole number: 3 -> 4.
An annual review with no content change adds .1: 3 -> 3.1 -> 3.2, and sets 'updated' to today.
Only the 'revision' and 'updated' lines are touched, so the files keep their formatting.
"""
import datetime, glob, re, sys

TODAY = datetime.date.today()
if len(sys.argv) > 1:
    TODAY = datetime.date.fromisoformat(sys.argv[1])
DUE = TODAY.replace(year=TODAY.year - 1) if not (TODAY.month == 2 and TODAY.day == 29) else TODAY.replace(year=TODAY.year - 1, day=28)


def bump(rev):
    s = str(rev or '1').strip().strip("'\"")
    major, _, minor = s.partition('.')
    return f"{int(major or 1)}.{int(minor or 0) + 1}"


def review_block(lines, start, end, ind):
    """lines[start:end] is one record (front matter or a list item); its own keys sit at indent ind."""
    key = lambda k: re.compile(r'^ {%d}%s:\s*(.*)$' % (ind, k))
    upd = rev = None
    for n in range(start, end):
        if key('updated').match(lines[n]): upd = n
        if key('revision').match(lines[n]): rev = n
    if upd is None:
        return False
    d = key('updated').match(lines[upd]).group(1).strip().strip("'\"")
    try:
        d = datetime.date.fromisoformat(d)
    except ValueError:
        return False
    if d > DUE:
        return False
    old = key('revision').match(lines[rev]).group(1) if rev is not None else '1'
    lines[upd] = ' ' * ind + f"updated: '{TODAY.isoformat()}'"
    new = ' ' * ind + f"revision: '{bump(old)}'"
    if rev is not None:
        lines[rev] = new
    else:
        lines.insert(upd + 1, new)
    return True


changed = []
# data files: top-level records and the items inside collections
for path in ['_data/projects.yml', '_data/interests.yml', '_data/services.yml', '_data/collections.yml']:
    L = open(path).read().split('\n')
    n_done = 0
    for ind in (2, 0):  # items first, so inserted lines don't shift the outer spans we haven't read yet
        i = 0
        while i < len(L):
            if re.match(r'^ {%d}- id:' % ind, L[i]):
                j = i + 1
                while j < len(L) and not (L[j].strip() and len(L[j]) - len(L[j].lstrip()) <= ind):
                    j += 1
                # the record's own keys: '- id:' line plus lines at indent ind+2 (nested items are skipped by the indent match)
                before = len(L)
                if review_block(L, i, j, ind + 2) or (L[i].startswith(' ' * ind + '- updated:')):
                    n_done += 1
                i = j + (len(L) - before)
            else:
                i += 1
    if n_done:
        open(path, 'w').write('\n'.join(L)); changed.append(f'{path} ({n_done})')

# pages with a page_id in their front matter
for path in sorted(glob.glob('*.html')):
    t = open(path).read()
    m = re.match(r'^---\n(.*?)\n---\n', t, re.S)
    if not m or 'page_id:' not in m.group(1):
        continue
    L = m.group(1).split('\n')
    if review_block(L, 0, len(L), 0):
        open(path, 'w').write('---\n' + '\n'.join(L) + '\n---\n' + t[m.end():]); changed.append(path)

print('Reviewed:', ', '.join(changed) if changed else 'nothing due')

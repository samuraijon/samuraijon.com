"""Smaller copies of every site image for fast loading: images/_s/480/... and images/_s/1200/...
The page picks the right one for the space it fills; the full-size file stays as is.
Skips originals/, patterns/, icons/ and _s/ itself. Only (re)builds copies that are missing or older than the source."""
import os,glob
from PIL import Image,ImageOps
SIZES=(480,1200)
for src in glob.glob('images/**/*.*',recursive=True):
    if src.startswith(('images/_s/','images/originals/','images/sfx-originals/','images/patterns/','images/icons/')):continue
    if not src.lower().endswith(('.jpg','.jpeg','.png','.webp')):continue
    try:im0=None
    except:pass
    for w in SIZES:
        dst=os.path.join('images/_s',str(w),os.path.relpath(src,'images'))
        if os.path.exists(dst) and os.path.getmtime(dst)>=os.path.getmtime(src):continue
        if im0 is None:
            try:im0=ImageOps.exif_transpose(Image.open(src))
            except Exception:break
        if im0.width<=w*1.15:break
        im=im0.copy();im.thumbnail((w,w*4),Image.LANCZOS)
        os.makedirs(os.path.dirname(dst),exist_ok=True)
        if dst.lower().endswith('.png'):
            if im.mode in('RGBA','LA','P'):im.save(dst,optimize=True)
            else:im.convert('RGB').save(dst,optimize=True)
        elif dst.lower().endswith('.webp'):im.save(dst,'WEBP',quality=82)
        else:im.convert('RGB').save(dst,'JPEG',quality=80,optimize=True,progressive=True)

# manifest: which smaller copies exist for each image, read by site.js
import json
man={}
for w in SIZES:
    for f in glob.glob(f'images/_s/{w}/**/*.*',recursive=True):
        man.setdefault(os.path.relpath(f,f'images/_s/{w}'),[]).append(w)
json.dump({k:sorted(v) for k,v in sorted(man.items())},open('images/_s/sizes.json','w'),separators=(',',':'))

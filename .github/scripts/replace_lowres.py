"""Swap low-res site photos for sharper originals.

Put candidate photos (any names, any folders) in incoming/ — or pass a folder: python replace_lowres.py /path/to/photos
For every site image under images/ smaller than MIN_SIDE px, it looks for the same picture among the candidates:
  1. whole-picture match (tiny greyscale fingerprint), or
  2. crop match (ORB feature points + homography), so a cropped or resized copy on the site still finds its original.
A match must be sharper (larger) than the site copy. The matching region of the original is cut out, resized to at most
2400px, saved over the site file with no EXIF/GPS, and logged in incoming/report.txt. Candidates in incoming/ are deleted
afterwards so nothing extra gets published."""
import os,sys,glob,shutil
import numpy as np,cv2
from PIL import Image,ImageOps
MIN_SIDE=1300; MAXW=2400
EXT=('.jpg','.jpeg','.png','.webp','.heic','.tif','.tiff')
src=sys.argv[1] if len(sys.argv)>1 else 'incoming'
cands=[p for p in glob.glob(os.path.join(src,'**','*'),recursive=True) if p.lower().endswith(EXT) and 'README' not in p and not os.path.basename(p).startswith('._')]
skip=('images/_s/','images/originals/','images/sfx-originals/','images/patterns/','images/icons/')
site=[p for p in glob.glob('images/**/*',recursive=True) if p.lower().endswith(('.jpg','.jpeg','.png','.webp')) and not p.startswith(skip)]
def load(p,maxs=1600):
    try:
        im=ImageOps.exif_transpose(Image.open(p))
        if im.mode in('RGBA','LA','P'):
            im=im.convert('RGBA');bg=Image.new('RGBA',im.size,(255,255,255,255));bg.alpha_composite(im);im=bg
        im=im.convert('RGB')
    except Exception:return None,None
    full=im.size;im.thumbnail((maxs,maxs));return np.array(im.convert('L')),full
def fp(g):
    a=cv2.resize(g,(24,24),interpolation=cv2.INTER_AREA).astype(float).ravel();a-=a.mean();n=np.linalg.norm(a);return a/n if n else a
def flat(im):
    im=ImageOps.exif_transpose(im)
    if im.mode in('RGBA','LA','P'):
        im=im.convert('RGBA');bg=Image.new('RGBA',im.size,(255,255,255,255));bg.alpha_composite(im);im=bg
    return im.convert('RGB')
def colour_ok(a,b):
    # same picture must also have the same colours: compare 16x16 colour thumbnails
    # only where there is content (not plain white background), else every kit on white looks alike
    a=np.asarray(a.resize((32,48)),float);b=np.asarray(b.resize((32,48)),float)
    m=(a.min(2)<225)|(b.min(2)<225)
    return m.sum()>20 and np.abs(a-b)[m].mean()<15
orb=cv2.ORB_create(3000);bf=cv2.BFMatcher(cv2.NORM_HAMMING)
print(len(cands),'candidates,',len(site),'site images')
C=[]
for p in cands:
    g,full=load(p)
    if g is None:continue
    k,d=orb.detectAndCompute(g,None);C.append((p,g,full,fp(g),k,d))
report=[];used=0
for s in site:
    with Image.open(s) as im:sw,sh=im.size
    if max(sw,sh)>=MIN_SIDE:continue
    g,_=load(s,800)
    if g is None:continue
    f=fp(g);best=None
    for p,cg,full,cf,ck,cd in C:
        if max(full)<=max(sw,sh)*1.2:continue
        if float(f@cf)>=0.93 and abs(full[0]/full[1]-sw/sh)<0.03:best=(p,None);break
    if not best:
        k,d=orb.detectAndCompute(g,None)
        if d is not None and len(k)>=30:
            top=(0,None)
            for p,cg,full,cf,ck,cd in C:
                if cd is None or max(full)<=max(sw,sh)*1.2:continue
                ms=[m for m,n in (x for x in bf.knnMatch(d,cd,k=2) if len(x)==2) if m.distance<0.75*n.distance]
                if len(ms)<40 or len(ms)<=top[0]:continue
                A=np.float32([k[m.queryIdx].pt for m in ms]);B=np.float32([ck[m.trainIdx].pt for m in ms])
                H,mask=cv2.findHomography(A,B,cv2.RANSAC,5.0)
                if H is None or mask.sum()<40:continue
                h,w=g.shape;box=cv2.perspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]).reshape(-1,1,2),H).reshape(-1,2)
                sc=full[0]/cg.shape[1];x0,y0=box.min(0)*sc;x1,y1=box.max(0)*sc
                x0,y0=max(0,x0),max(0,y0);x1,y1=min(full[0],x1),min(full[1],y1)
                if (x1-x0)<=sw*1.2 or abs((x1-x0)/max(1,y1-y0)-sw/sh)>0.06:continue
                top=(int(mask.sum()),(p,(x0,y0,x1,y1)))
            if top[1]:best=top[1]
    if not best:continue
    p,box=best
    im=flat(Image.open(p))
    if box:im=im.crop(tuple(int(round(v)) for v in box))
    if not colour_ok(flat(Image.open(s)),im):continue
    im.thumbnail((MAXW,MAXW),Image.LANCZOS)
    if s.lower().endswith('.png'):im.save(s,optimize=True)
    elif s.lower().endswith('.webp'):im.save(s,'WEBP',quality=86)
    else:im.convert('RGB').save(s,'JPEG',quality=86,optimize=True,progressive=True)
    used+=1;report.append(f'{s}  {sw}x{sh} -> {im.size[0]}x{im.size[1]}  from {p}{"  (crop)" if box else ""}')
os.makedirs('incoming',exist_ok=True)
open('incoming/report.txt','w').write('\n'.join(report)+f'\n\n{used} replaced from {len(C)} candidates\n')
print('\n'.join(report));print(used,'replaced')
if src=='incoming':
    for p in cands:os.remove(p)

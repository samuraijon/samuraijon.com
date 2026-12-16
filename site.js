{
const page=document.body.dataset.page||'home';
const D=window.SITE_DATA||{},CFG=window.SITE_CONFIG||{},BODIES=window.SITE_BODIES||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const img=(src,alt='')=>`<img src="${esc(String(src).replace(/^\//,''))}" alt="${esc(alt)}" loading="lazy">`;
const links=(D.navigation||[]).map(l=>[l.url,esc(l.label),l.key,(l.children||[]).length?l.children.map(x=>[x.url,esc(x.label)]):null]);
const nav=document.getElementById('nav');
if(nav){nav.innerHTML=`<a class="logo" href="./">Dr Jonathan <span>Wei</span></a><ul>${(D.navigation||[]).map(l=>{const kids=l.children||[];const cur=(l.key===page||(l.key==='portfolio'&&['projects','collection','startup','creative','services'].includes(page)))?' aria-current="page"':'';
 const label=l.slot&&kids.length?`<span class="slot"><span class="reel"><span>${esc(l.label)}</span>${kids.map(k=>`<span>${esc(k.label)}</span>`).join('')}</span></span>`:esc(l.label);
 return `<li${kids.length?' class="dd"':''}><a class="nl" href="${esc(l.url)}"${cur}${kids.length?' aria-haspopup="true" aria-expanded="false"':''}>${label}${kids.length?'<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>':''}</a>${kids.length?`<ul class="sub">${kids.map(k=>`<li><a href="${esc(page==='home'?k.url.replace('index.html',''):k.url)}">${esc(k.label)}</a></li>`).join('')}</ul>`:''}</li>`}).join('')}</ul>`;
 const dd=nav.querySelector('.dd'),dl=dd&&dd.querySelector('.nl');
 if(dd){const close=()=>{dd.classList.remove('open');dl.setAttribute('aria-expanded','false')};
  dl.addEventListener('click',e=>{if(page==='home'||matchMedia('(hover:none)').matches){e.preventDefault();const o=!dd.classList.contains('open');dd.classList.toggle('open',o);dl.setAttribute('aria-expanded',o)}});
  dd.querySelectorAll('.sub a').forEach(a=>a.addEventListener('click',close));
  addEventListener('scroll',()=>{if(dd.classList.contains('open'))close()},{passive:true});
  document.addEventListener('click',e=>{if(!dd.contains(e.target))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
   /* mouse: leaving the menu always closes it and drops focus, so nothing keeps it stuck open */
   dd.addEventListener('mouseleave',()=>{if(matchMedia('(hover:hover)').matches){close();if(dd.contains(document.activeElement))document.activeElement.blur()}});}
 /* the Portfolio label rolls to the section you're reading, like a fruit machine */
 const reel=nav.querySelector('.reel');
 if(reel&&page==='home'){const ids=['projects','creative','interests','services','startup'].map(i=>document.getElementById(i));const spans=[...reel.children];const slot=reel.parentElement;let last=-1;
  const set=k=>{if(k===last)return;last=k;slot.closest('a').classList.toggle('on',k>0);reel.style.transform=`translateY(${-k*100/spans.length}%)`;const a=slot.closest('a'),tp=slot.closest('.top')||document.body,room=tp.clientWidth-32-(a.offsetWidth-slot.offsetWidth)-2;slot.style.width=Math.min(spans[k].scrollWidth+2,Math.max(60,room))+'px'};
  const spy=()=>{const y=(nav.offsetHeight||64)+60;let k=0;const oi=matchMedia('(max-width:600px)').matches?ids.findIndex(s=>s&&s.closest('.fold')?.classList.contains('open')):-1;if(oi>-1){set(oi+1);return}ids.forEach((s,i)=>{const fo=s&&s.closest('.fold');if(fo&&!fo.classList.contains('open'))return;if(s&&s.getBoundingClientRect().top<=y&&s.getBoundingClientRect().bottom>y)k=i+1});set(k)};
  window.__navspy=()=>{slot.style.transition='none';spy();void slot.offsetWidth;requestAnimationFrame(()=>slot.style.transition='')};addEventListener('scroll',spy,{passive:true});addEventListener('resize',()=>{last=-1;spy()});requestAnimationFrame(spy);}
 else if(reel){reel.parentElement.style.width=reel.children[0].offsetWidth+'px'}
}
const foot=document.getElementById('foot');
const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
/* sticky menu: solid background once the page scrolls */
const topbar=document.getElementById('nav');
if(topbar){const st=()=>topbar.classList.toggle('scrolled',scrollY>30);addEventListener('scroll',st,{passive:true});st();}

let uid=0;
const rnd=seed=>{let s=seed;return()=>(s=s*16807%2147483647)/2147483647};
const ridge=(r,base,amp,n)=>{let d=`M0 900 L0 ${base}`;for(let i=0;i<=n;i++){const x=i*1600/n,y=base-amp*(.35+.65*r())*(i%2?1:.55);d+=` L${x.toFixed(0)} ${y.toFixed(0)}`}return d+' L1600 900 Z'};
const pal={
 day:{a:"#2f7fd1",b:"#cfe6fb",far:"#a9d0f5",mid:"#5f9fe0",near:"#1d4f90",sun:"#ffffff"},
 dawn:{a:"#3d78cc",b:"#f3d4e4",far:"#b4cdee",mid:"#6a98d8",near:"#204a8a",sun:"#ffeede"},
 night:{a:"#0c1a33",b:"#28508f",far:"#3b6aa8",mid:"#244d86",near:"#0f2547",sun:"#e9f2ff"}};
const scene=(v="day",seed=7,road=true)=>{
 const p=pal[v],id='g'+(uid++),r=rnd(seed);
 let s=`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient></defs>`;
 s+=`<rect width="1600" height="900" fill="url(#${id})"/>`;
 s+=`<circle cx="${1080+r()*200}" cy="${290+r()*40}" r="70" fill="${p.sun}" opacity="${v==='night'?.9:.75}"/>`;
 if(v==='night'){for(let i=0;i<60;i++)s+=`<circle cx="${(r()*1600).toFixed(0)}" cy="${(r()*380).toFixed(0)}" r="${(r()*1.8+.6).toFixed(1)}" fill="#fff" opacity="${(r()*.6+.3).toFixed(2)}"/>`}
 s+=`<path d="${ridge(r,520,260,14)}" fill="${p.far}"/>`;
 s+=`<path d="${ridge(r,640,200,10)}" fill="${p.mid}"/>`;
 s+=`<path d="M0 900 L0 780 C300 740 520 700 760 620 C1000 540 1250 470 1600 420 L1600 900 Z" fill="${p.near}"/>`;
 if(road){
  s+=`<path d="M820 900 C1000 870 1250 850 1300 800 C1350 750 1000 740 1060 700 C1120 660 1450 650 1420 610 C1390 575 1250 560 1340 525 C1420 495 1520 470 1600 460" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity=".92"/>`;
  s+=`<g transform="translate(1290 512)"><circle cx="0" cy="0" r="17" fill="none" stroke="#fff" stroke-width="5"/><circle cx="52" cy="0" r="17" fill="none" stroke="#fff" stroke-width="5"/><path d="M0 0 L20 -24 L44 -24 L52 0 M20 -24 L30 0 L0 0 M44 -24 L40 -34" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="36" cy="-62" r="8" fill="#d4232c"/><path d="M34 -54 L26 -30 L32 -6 M30 -46 L46 -32" stroke="#d4232c" stroke-width="9" stroke-linecap="round" fill="none"/></g>`;
 }
 return s+'</svg>';
};
const blueprint=(motif)=>{
 const m={
  Engineering:'<g fill="none" stroke="#fff" stroke-width="5"><circle cx="800" cy="450" r="170"/><circle cx="800" cy="450" r="60"/><path d="M800 220v60M800 620v60M570 450h60M970 450h60M637 287l42 42M921 571l42 42M963 287l-42 42M679 571l-42 42"/></g>',
  Software:'<g fill="#fff"><rect x="560" y="300" width="300" height="34" rx="17"/><rect x="640" y="380" width="460" height="34" rx="17" opacity=".7"/><rect x="640" y="460" width="340" height="34" rx="17" opacity=".7"/><rect x="560" y="540" width="200" height="34" rx="17"/></g>',
  Creative:'<path d="M640 230h110l50 50 50-50h110l70 110-70 40v260H640V380l-70-40z" fill="#fff" opacity=".95"/><path d="M670 450h260" stroke="#418fde" stroke-width="26"/>',
  Effects:'<circle cx="800" cy="450" r="46" fill="#fff"/><g stroke="#fff" stroke-width="14" stroke-linecap="round"><path d="M800 350v-50M800 550v50M700 450h-50M900 450h50M729 379l-36-36M871 521l36 36M871 379l36-36M729 521l-36 36"/></g>',
  Cycling:'<g fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round"><circle cx="640" cy="520" r="120"/><circle cx="980" cy="520" r="120"/><path d="M640 520l130-160h170l40 160M770 360l60 160H640M940 360l-30-60"/></g>'};
 let s=`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="bp${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f7fd1"/><stop offset="1" stop-color="#418FDE"/></linearGradient><radialGradient id="bh${uid}" cx="1" cy="1" r=".75"><stop offset="0" stop-color="#ff6fae" stop-opacity=".55"/><stop offset=".45" stop-color="#8e5cf0" stop-opacity=".25"/><stop offset="1" stop-color="#8e5cf0" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="url(#bp${uid})"/><rect width="1600" height="900" fill="url(#bh${uid++})"/>`;
 for(let x=0;x<=1600;x+=80)s+=`<line x1="${x}" y1="0" x2="${x}" y2="900" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>`;
 for(let y=0;y<=900;y+=80)s+=`<line x1="0" y1="${y}" x2="1600" y2="${y}" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>`;
 return s+(m[motif]||'')+'</svg>';
};
document.querySelectorAll('[data-scene]').forEach((el,i)=>{const [v,seed,road]=el.dataset.scene.split(',');el.innerHTML=road==='bp'?blueprint(seed):scene(v,+seed||7+i,road!=='0')});


/* parallax: background pictures move slower than the page */
const pxEls=[...document.querySelectorAll('[data-px]')];
if(pxEls.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let busy=false;
 const upd=()=>{pxEls.forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;el.style.transform=`translate3d(0,${(-r.top*(el.closest('.pxband')?.1:.3)).toFixed(1)}px,0)`});busy=false};
 addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(upd)}},{passive:true});
 addEventListener('resize',upd);upd();
}

/* pictures: an uploaded photo, or the illustration until then */
const pic=(sc,src,alt='')=>{if(src)return img(src,alt);const [v,sd,rd]=String(sc||'day,31').split(',');return rd==='bp'?blueprint(sd):scene(v||'day',+sd||7,rd!=='0')};
/* breadcrumb above the page title: where this page sits in the portfolio */
const crumbHTML=(trail,here)=>trail.map(([t,u])=>`<a href="${esc(u)}">${esc(t)}</a>`).join('<span class="sep" aria-hidden="true">›</span>');
const setCrumb=(trail,here)=>{const c=document.getElementById('dcrumb');if(c)c.innerHTML=crumbHTML(trail,here)};window.setCrumb=setCrumb;
const statusCls=s=>/In development|Active/.test(s)?' live':s==='Planned'?' plan':'';
const projects=D.projects||[],interests=D.interests||[],cols=D.collections||[];
const bpOf=p=>p.category==='Hardware'?'x,Engineering,bp':'x,Software,bp';
const pCard=p=>`<a class="p" href="project#${esc(p.id)}"><div class="art">${pic(bpOf(p),p.image,p.title)}</div><div class="body"><div class="meta"><span class="k">${esc(p.category)}</span><span class="tag${statusCls(p.status)}">${esc(p.status)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div></a>`;
const iCard=p=>`<a class="p" href="project#${esc(p.id)}"><div class="art">${pic(p.illustration,p.image,p.title)}</div><div class="body"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div></a>`;
const langsHtml=()=>(D.languages||[]).map(l=>`<div class="lang"><span>${esc(l.language)}</span><div class="bar"><i style="width:${+l.percent||0}%"></i></div><span class="lvl">${esc(l.level)}</span></div>`).join('');
const crossHtml=()=>(D.crossings||[]).map(c=>`<li>${esc(c.place)}<small>${esc(c.note)}</small></li>`).join('');

/* homepage: six highlights, then one teaser card that opens small cards for everything else */
const more=(el,rest,href,meta,thumb)=>{
 if(!el||!rest.length)return;
 const lid=el.id+'-list',shown=rest.slice(0,3),extra=rest.length-shown.length;
 el.innerHTML=`<button type="button" class="teasecard" aria-expanded="false" aria-controls="${lid}"><span class="tthumbs deck" aria-hidden="true">${(()=>{let d=rest.slice();while(rest.length>1&&d.length<5)d=d.concat(rest);return d})().map((p,ix)=>`<span class="mthumb" data-pos="${Math.min(ix,3)}">${thumb(p)}</span>`).join('')}</span><span class="ttext">Also: ${shown.map(p=>`<b>${esc(p.title)}</b>`).join(', ')}${extra>0?` and ${extra} more`:''}</span><span class="tmore"><span class="tl">Show all ${rest.length}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span></button>
 <div class="mwrap" id="${lid}" inert><ul class="minis">${rest.map((p,ix)=>{const h=href(p),m=meta(p),inner=`<span class="mthumb">${thumb(p)}</span><span class="mtxt"><b>${esc(p.title)}</b><small>${esc(p.summary)}</small>${m?`<span class="tag${statusCls(m)}">${esc(m)}</span>`:''}</span>`;return `<li style="--i:${ix}">${h?`<a class="mini" href="${h}">${inner}</a>`:`<div class="mini">${inner}</div>`}</li>`}).join('')}</ul></div>`;
 const b=el.querySelector('.teasecard'),ul=el.querySelector('.mwrap'),tl=b.querySelector('.tl');
 b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);ul.classList.toggle('open',o);ul.inert=!o;tl.textContent=o?'Show fewer':`Show all ${rest.length}`;if(o)fitMinis(el)});
 fitMinis(el);
 /* stacked preview deck: the front picture slides off and goes to the back, like a slideshow */
 const cards=[...el.querySelectorAll('.deck .mthumb')];
 if(cards.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let k=0,vis=true,hold=false;
  b.addEventListener('mouseenter',()=>hold=true);b.addEventListener('mouseleave',()=>hold=false);
  if('IntersectionObserver'in window)new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(el);
  setInterval(()=>{if(!vis||hold||document.hidden)return;k=(k+1)%cards.length;cards.forEach((c,ix)=>{const d=(ix-k+cards.length)%cards.length;c.dataset.pos=d===cards.length-1?'out':Math.min(d,3)})},3000);
 }
};
/* small cards: keep each card the height of its picture; shrink text instead of growing the card */
function fitMinis(root){root.querySelectorAll('.minis .mini').forEach(m=>{const th=m.querySelector('.mthumb'),tx=m.querySelector('.mtxt');if(!th||!tx)return;let f=18,g=15;m.style.setProperty('--tf',f+'px');m.style.setProperty('--sf',g+'px');let n=0;while(tx.scrollHeight>th.offsetHeight+1&&n++<12){f=Math.max(13,f-1);g=Math.max(11,g-.75);m.style.setProperty('--tf',f+'px');m.style.setProperty('--sf',g+'px')}
 const sm=tx.querySelector('small');if(sm){sm.style.webkitLineClamp='';sm.classList.remove('clamp');if(tx.scrollHeight>th.offsetHeight+1){const lh=parseFloat(getComputedStyle(sm).lineHeight)||g*1.4,over=tx.scrollHeight-th.offsetHeight,lines=Math.max(1,Math.floor((sm.offsetHeight-over)/lh));sm.classList.add('clamp');sm.style.setProperty("--cl",lines)}}})}
addEventListener('resize',()=>document.querySelectorAll('.more').forEach(fitMinis));
const pf=document.getElementById('pfeat');
if(pf){
 const pcols=cols.filter(c=>c.section==='projects');
 /* homepage cards: collections + featured projects, ordered by feature_order (1 = first) */
 const feat=[...pcols,...projects.filter(p=>p.featured)].sort((a,b)=>(a.feature_order||99)-(b.feature_order||99)).slice(0,5);
 const rest=projects.filter(p=>!feat.includes(p));
 const colCard=c=>`<a class="p" href="collection#${esc(c.id)}"><div class="art">${pic(c.illustration,c.image,c.title)}</div><div class="body"><div class="meta"><span class="k">${esc(c.category||'Film effects')}</span><span class="tag${statusCls(c.status)}">${esc(c.status||'Ongoing')}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p></div></a>`;
 pf.innerHTML=feat.map(i=>i.section?colCard(i):pCard(i)).join('');
 more(document.getElementById('pmore'),rest,p=>`project#${esc(p.id)}`,p=>p.status,p=>pic(bpOf(p),p.image,''));
}
const ifeat=document.getElementById('ifeat');
if(ifeat){
 const feat=interests.filter(p=>p.featured).slice(0,3),rest=interests.filter(p=>!feat.includes(p));
 ifeat.innerHTML=feat.map((p,i)=>`<a class="tile${i===0?' big':''}" href="project#${esc(p.id)}"><div class="scene">${pic(p.illustration,p.image,p.title)}</div><div class="cap">${(p.stats||[]).length?`<span class="count">${esc(p.stats[0])}</span>`:''}<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div></a>`).join('');
 more(document.getElementById('imore'),rest,p=>p.body?`project#${esc(p.id)}`:'',()=>'',p=>pic(p.illustration,p.image,''));
}
const cb=document.getElementById('cbento');
if(cb){const cm=cols.filter(c=>c.section!=='projects'),o=['graphic-design','comp-card'],cs=[...o.map(i=>cm.find(c=>c.id===i)).filter(Boolean),...cm.filter(c=>!o.includes(c.id))],cf=cs,cr=[];cb.classList.add('b5');cb.innerHTML=cf.map((c,i)=>{const n=c.unit?(c.items||[]).length:0;return `<a class="tile" href="${esc(c.link||'collection#'+c.id)}"><div class="scene"${c.image_position?` style="--ip:${esc(c.image_position)}"`:''}>${pic(c.illustration,c.image,c.title)}</div><div class="cap">${n?`<span class="count">${n} ${esc(c.unit)}</span>`:''}<h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p></div></a>`}).join('');more(document.getElementById('cmore'),cr,c=>c.link||'collection#'+c.id,()=>'',c=>pic(c.illustration,c.image,''));}

/* collection gallery with a viewer that opens over the page */
const gal=document.getElementById('gal');
if(gal){
 const lb=document.getElementById('lb'),stage=document.getElementById('lbstage'),cap=document.getElementById('lbcap'),fEl=document.getElementById('gfilters');
 const ratio={portrait:'10/16',landscape:'16/10',video:'16/9'};
 let col,list=[],cur='All',idx=0,sub=0;
 const ar=it=>col.id==='graphic-design'?'10/16':col.id==='videos'?(it.ratio||(it.vertical?'9/16':ratio[col.shape]||'3/2')):(ratio[col.shape]||'3/2');
 const isVid=it=>!!it.video||col.id==='videos';
 const yt=u=>{const m=String(u||'').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/);return m&&m[1]};
 const render=()=>{
  list=(col.items||[]).filter(it=>cur==='All'||it.category===cur);
  const card=(it,i)=>`<button type="button" class="gi" data-i="${i}"><span class="gimg" style="aspect-ratio:${col.layout==='wide'?'16/10':ar(it)}">${pic(it.scene,(it.images||[])[0],it.title)}${isVid(it)?'<span class="play" aria-hidden="true"></span>':''}${(it.images||[]).length>1&&col.layout!=='wide'?`<span class="gn">${it.images.length} photos</span>`:''}</span><span class="gt">${esc(it.title)}</span>${it.category?`<span class="gc">${esc(it.category)}</span>`:''}</button>`;
  const groups=col.group_sections&&cur==='All'?(col.filters||[]):null;
  gal.classList.toggle('gwide',col.layout==='wide');
  if(col.layout==='feature'){list=[];gal.classList.add('grouped','gfeat');const tl=(it,big)=>`<a class="p${big?' big':''}" href="project#${esc(it.id)}"><div class="art">${pic(it.scene,it.image||(it.images||[])[0],it.title)}</div><div class="body"><h3>${esc(it.title)}</h3><p>${esc(it.caption||'')}</p></div></a>`;
   const gs=(col.filters||[]).map(g=>[g,(col.items||[]).filter(it=>it.category===g)]).filter(x=>x[1].length);
   gal.innerHTML=gs.map(([g,its])=>{const slug=g.toLowerCase().replace(/[^a-z]+/g,'-');return `<section class="fgrp"><h3 class="ggh">${esc(g)}</h3><div class="fcards fb${Math.min(its.length,3)}">${its.slice(0,3).map((it,k)=>tl(it,k===0)).join('')}</div><div class="more" id="fmore-${slug}"></div></section>`}).join('');
   gs.forEach(([g,its])=>more(document.getElementById('fmore-'+g.toLowerCase().replace(/[^a-z]+/g,'-')),its.slice(3).map(it=>({...it,summary:it.caption})),it=>'project#'+it.id,it=>it.status||'',it=>pic(it.scene,it.image||(it.images||[])[0],'')));
   if(fEl)fEl.hidden=true;return}
  if(groups){list=[];gal.classList.add('grouped');gal.innerHTML=groups.map(g=>{const its=(col.items||[]).filter(it=>it.category===g);if(!its.length)return'';const start=list.length;list.push(...its);const slug=g.toLowerCase().replace(/[^a-z]+/g,'-');return `<h3 class="ggh">${esc(g)}</h3><div class="ggrid g-${slug}">${its.map((it,k)=>card(it,start+k)).join('')}</div>`}).join('')}
  else{gal.classList.remove('grouped');gal.innerHTML=list.map(card).join('')}
  gal.classList.toggle('gwide',col.layout==='wide');if(col.layout==='wide')gal.querySelectorAll('.gi').forEach((g,i)=>{const it=list[i];const c=g.querySelector('.gc');if(c&&it&&it.caption)c.textContent=it.caption;const im=g.querySelector('.gimg');if(im)im.style.aspectRatio='16/10'});
  if(fEl)fEl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cur));
 };
 const load=()=>{
  col=cols.find(c=>c.id===location.hash.slice(1)&&!c.link)||cols.find(c=>!c.link);if(!col)return;window.__page={file:'collections',kind:'c',id:col.id};
  const t=document.getElementById('dtitle'),l=document.getElementById('dlead');
  if(t)t.textContent=col.title;if(l)l.textContent=col.summary;document.title=col.title+' | Dr Jonathan Wei';
  setCrumb([['Portfolio','./#portfolio'],col.section==='projects'?['Projects & experiments','./#projects']:['Creative media','./#creative']],col.title);
  {const hr=document.getElementById('drec');if(hr){const fd=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};const r=[col.page_id?`Page ID ${col.page_id}`:'',`Revision ${col.revision||1}`,col.updated?`Last updated ${fd(String(col.updated))}`:''].filter(Boolean);hr.innerHTML=r.map(x=>`<span>${esc(x)}</span>`).join('');hr.hidden=false}}
  const hs=document.querySelector('.hero .scene');if(hs)hs.innerHTML=col.hero?`<img src="${esc(col.hero)}" alt="">`:pic(col.illustration,col.image);
  const gi=document.getElementById('gintro');const paras=t=>String(t||'').split(/\n\s*\n/).map(p=>{p=p.trim();const md=x=>esc(x).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[\w./#-]+)\)/g,(m,t,u)=>`<a href="${u}"${/^https?:/.test(u)?' target="_blank" rel="noopener"':''}>${t}</a>`);return p.startsWith('### ')?`<h3>${md(p.slice(4))}</h3>`:`<p>${md(p)}</p>`}).join('');window.__gcat=()=>{if(!gi)return;const ci=(col.cat_intros||{})[cur];gi.innerHTML=paras(ci||col.intro);gi.hidden=!(ci||col.intro)};window.__gcat();
  const an=document.getElementById('gainote');if(an){an.textContent=col.note||'';an.hidden=!col.note}
  const gl=document.getElementById('glogos');if(gl)gl.innerHTML=(col.logos||[]).length?`<h3 class="lt">${esc(col.logos_title||'')}</h3><div class="logos">${col.logos.map(x=>`<span class="lg">${img(x,'')}</span>`).join('')}</div>`:'';
  const fs=col.filters||[];cur=col.default_filter&&fs.includes(col.default_filter)?col.default_filter:'All';
  fEl.innerHTML=fs.length?['All',...fs].map(c=>`<button type="button" data-c="${esc(c)}">${esc(c)}</button>`).join(''):'';fEl.hidden=!fs.length;
  render();
  const ph=(col.items||[]).some(it=>!(it.images||[]).length&&!it.video);
  document.getElementById('gnote').textContent=ph?'Sample entries until your photos and videos go in.':'';
  const o=document.getElementById('others');
  if(o)o.innerHTML=cols.filter(c=>c!==col).map(c=>`<a class="p" href="${esc(c.link||'collection#'+c.id)}"><div class="art">${pic(c.illustration,c.image,c.title)}</div><div class="body"><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p></div></a>`).join('');
  scrollTo(0,0);document.dispatchEvent(new Event('sj:rendered'));
 };
 fEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b){cur=b.dataset.c;render();window.__gcat&&window.__gcat()}});
 const show=()=>{
  const it=list[idx],imgs=it.images||[],id=yt(it.video);
  stage.style.setProperty('--ar',ar(it));
  const m=id?`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(it.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
   :/\.(mp4|webm|mov)(\?|$)/i.test(it.video||'')?`<video src="${esc(it.video.replace(/^\//,''))}" controls autoplay playsinline></video>`
   :imgs.length?img(imgs[sub],it.title)
   :`${pic(it.scene)}${it.video?`<a class="lbph btn ghost" href="${esc(it.video)}" target="_blank" rel="noopener">Watch it</a>`:isVid(it)?'<span class="lbph">Video goes here</span>':''}`;
  stage.innerHTML=`<div class="lbm">${m}</div>`;
  cap.innerHTML=`<div><h3>${esc(it.title)}</h3>${it.caption?`<p>${esc(it.caption)}</p>`:''}${imgs.length>1?`<div class="lbthumbs">${imgs.map((s,j)=>`<button type="button" data-j="${j}" aria-label="Photo ${j+1}"${j===sub?' aria-current="true"':''}>${img(s)}</button>`).join('')}</div>`:''}${(it.links||[]).map(l=>`<a class="btn alt" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(' ')}${(it.story_url||(it.body&&it.id))?`<a class="btn main" href="${esc(it.story_url||'project#'+it.id)}">Read the full story</a>`:''}</div><span class="lbn">${idx+1} / ${list.length}</span>`;
 };
 const go=d=>{idx=(idx+d+list.length)%list.length;sub=0;show()};
 gal.addEventListener('click',e=>{const b=e.target.closest('.gi');if(!b)return;const it0=list[+b.dataset.i];if(it0.link){location.href=it0.link;return}if(it0.body&&it0.id){location.href='project#'+it0.id;return}idx=+b.dataset.i;sub=0;show();lb.showModal()});
 document.getElementById('lbprev').onclick=()=>go(-1);
 document.getElementById('lbnext').onclick=()=>go(1);
 document.getElementById('lbclose').onclick=()=>lb.close();
 cap.addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(b){sub=+b.dataset.j;show()}});
 lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
 lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
 lb.addEventListener('close',()=>{stage.innerHTML=''});
 let tx=null;lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
 lb.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)go(dx<0?1:-1);tx=null});
 addEventListener('hashchange',load);load();
}

/* project, interest and kit pages */
const dEl=document.getElementById('detail');
if(dEl){
 const svcOf=()=>(D.services||[]).map(x=>({...x,kind:'s'}));
 const kitsOf=()=>cols.flatMap(c=>(c.items||[]).filter(x=>x.id&&x.body).map(x=>({...x,summary:x.caption,kind:'k',col:c})));
 const show=()=>{
  const all=projects.map(p=>({...p,kind:'p'})).concat(interests.map(p=>({...p,kind:'i'})),kitsOf(),svcOf());
  const pid=window.PAGE_ID||location.hash.slice(1),p=all.find(x=>x.id===pid)||all[0];isI=p.kind==='i',isK=p.kind==='k';window.__page={file:{p:'projects',i:'interests',s:'services',k:'collections'}[p.kind],kind:p.kind,id:p.id,col:p.col&&p.col.id};if(!window.PAGE_ID&&p.anchor){location.replace('services#'+p.anchor);return}
  const imgs=(p.images||[]).filter(Boolean),cover=p.image||imgs[0]||'';
  document.getElementById('dtitle').textContent=p.title;document.title=p.title+' | Dr Jonathan Wei';
  document.getElementById('dlead').textContent=p.summary||'';
  const sc=p.kind==='s'?'day,31':isI?p.illustration:isK?'x,Creative,bp':bpOf(p),hs=document.querySelector('.hero .scene');if(hs&&!(window.PAGE_ID&&document.querySelector('.hero .scene img')))hs.innerHTML=p.hero?`<img src="${esc(p.hero)}" alt="">`:pic(sc,cover);
  const isS=p.kind==='s';const body=isS?`<ul class="ticks">${(p.bullets||[]).map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${(p.site_url||(p.site_slug&&p.site_slug+'/'))?`<div class="btns"><a class="btn" href="${esc(p.site_url||p.site_slug+'/')}" target="_blank" rel="noopener">Visit site</a></div>`:'<p class="note">Website coming soon.</p>'}`:(BODIES[p.id]||p.body);
  const extra=p.id==='tripoints'?`<ul class="cross">${crossHtml()}</ul>`:p.id==='wanderlust'?'<div class="mapbox" style="margin-top:20px">Interactive map of rides, countries and flights</div>':p.id==='languages'?`<div class="langs" style="margin-top:20px">${langsHtml()}</div>`:'';
  const back=isI?'<a href="./#interests">Back to interests and adventures</a>':isK?`<a href="collection#${esc(p.col.id)}">Back to ${esc(p.col.title.toLowerCase())}</a>`:'<a href="./#projects">Back to projects and experiments</a>';
  const meta=isS?'':isI?((p.stats||[]).length?`<div class="stats">${p.stats.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''):'';
  const text=body?`<div class="prose" style="margin-top:14px">${body}</div>`:isI||isK?`<p style="margin-top:14px">${esc(p.summary)}</p>`:`<p style="margin-top:14px">${esc(p.summary)} The full write-up, photos and video go here.</p>`;
  const ext='<svg class="extl" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const links=(p.links||[]).length?`<ul class="dlinks">${p.links.map(l=>`<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}${ext}<span class="vh"> (opens in a new tab)</span></a></li>`).join('')}</ul>`:'';
  /* article layout: lead photo, the story with photos between its sections, related pages beside it; everything opens in the photo viewer */
  const vidId=(String(p.video||'').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/)||[])[1];const all2=(vidId?[...new Set(imgs)]:[cover,...imgs.filter(x=>x!==cover)]).filter(Boolean);window.__dimgs=all2;let used=(cover&&!vidId)?1:0;
  const caps0=p.captions||[],capOf=src=>{const i=(p.images||[]).indexOf(src);return i>-1?(caps0[i]||(i===0&&(p.images||[]).length===1?(p.caption||p.title||''):'')):(src===p.image?(p.image_caption||caps0[0]||''):'')};window.__dcaps=all2.map(capOf);
  const pos0=p.positions||[],posOf=src=>{const i=(p.images||[]).indexOf(src);return (i>-1&&pos0[i])||'50% 35%'};
  const fig=k=>`<figure class="dfig dinl" style="--fp:${esc(posOf(all2[k]))}"><button type="button" class="dzoom" data-k="${k}" aria-label="Enlarge photo ${k+1} of ${all2.length}">${img(all2[k])}</button>${capOf(all2[k])?`<figcaption>${esc(capOf(all2[k]))}</figcaption>`:''}</figure>`;
  let story=text;if(!isS&&body){const parts=body.split(/(?=<h3)/);story='<div class="prose" style="margin-top:0">'+parts.map((s,i)=>{if(i%2===1&&used<all2.length&&s.startsWith('<h3')){const e=s.indexOf('</h3>')+5;return s.slice(0,e)+fig(used++)+s.slice(e)}return s}).join('')+'</div>'}
  /* every photo again as a small gallery at the bottom */
  const gal=all2.length>1?`<div class="dgal">${all2.map((x,k)=>`<button type="button" class="dzoom" data-k="${k}" aria-label="Enlarge photo ${k+1} of ${all2.length}">${img(x)}</button>`).join('')}</div>`:'';
  const rel=(p.related||[]).map(id=>all.find(x=>x.id===id)).filter(Boolean);
  const rcard=r=>`<a class="p rcard" href="project#${esc(r.id)}"><div class="art">${pic(r.kind==='k'?'x,Creative,bp':bpOf(r),r.image||(r.images||[])[0],r.title)}</div><div class="body"><h3>${esc(r.title)}</h3><p>${esc(r.summary||r.caption||'')}</p></div></a>`;
  const crumbs=r=>[['Portfolio','./#portfolio'],...(r.kind==='p'?[['Projects & experiments','./#projects']]:r.kind==='i'?[['Personal interests & adventures','./#interests']]:r.kind==='s'?[['Services & consulting','services']]:r.kind==='k'?[r.col.section==='projects'?['Projects & experiments','./#projects']:['Creative media','./#creative'],[r.col.title,'collection#'+r.col.id]]:[])];
  setCrumb(crumbs(p),p.title);
  const relH=rel.length?`<div class="dgrp"><h3 class="dsideh">${'Related articles'}</h3><div class="rcards">${rel.map(rcard).join('')}</div></div>`:'';
  const lg=(p.logos||[]).length?`${p.logos_title?`<h3 class="lt" style="margin:28px 0 10px">${esc(p.logos_title)}</h3>`:''}<div class="logos" style="margin-top:18px">${p.logos.map(x=>img(x,'')).join('')}</div>`:'';
  const lead=vidId?`<figure class="dfig dlead dvid${/shorts\//.test(p.video)?' vert':''}"><div class="dvbox"><iframe src="https://www.youtube-nocookie.com/embed/${vidId}?rel=0" title="${esc(p.title)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>${p.image_caption?`<figcaption>${esc(p.image_caption)}</figcaption>`:''}</figure>`:cover?`<figure class="dfig dlead" style="--lp:${esc(p.lead_position||'50% 30%')}"><button type="button" class="dzoom" data-k="0" aria-label="Enlarge photo 1 of ${all2.length}">${pic(sc,cover,p.title)}</button>${capOf(cover)?`<figcaption>${esc(capOf(cover))}</figcaption>`:''}</figure>`:`<figure class="dfig dlead">${pic(sc,'',p.title)}</figure>`;
  /* a small document record: page ID, revision and last update, like a controlled document */
  const fmt=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
  const rec=[p.page_id?`Page ID ${p.page_id}`:'',`Revision ${p.revision||1}`,p.updated?`Last updated ${fmt(String(p.updated))}`:''].filter(Boolean);
  const tags=[(p.kind==='p'||p.kind==='k')&&p.category?['Category',p.category,'']:null,p.kind==='p'&&p.status?['Status',p.status,statusCls(p.status)]:null].filter(Boolean);
  {const hr=document.getElementById('drec');if(hr){hr.innerHTML=rec.map(x=>`<span>${esc(x)}</span>`).join('');hr.hidden=false;let tg=document.getElementById('dtags');if(!tg){tg=document.createElement('p');tg.id='dtags';tg.className='htags';hr.before(tg)}tg.innerHTML=tags.map(([k,v,c])=>`<span class="htag${c}"><small>${k}</small>${esc(v)}</span>`).join('');tg.hidden=!tags.length}}
  const side=(relH?`<div class="dside-rel">${relH}</div>`:'')+(links?`<div class="dgrp"><h3 class="dsideh">Links</h3>${links}</div>`:'');
  dEl.className='wrap dart'+(side?'':' solo');
  dEl.innerHTML=`<div class="dmain">${meta}${lead}${relH?`<div class="drel-m">${relH}</div>`:''}${story}${lg}${extra}</div>${side?`<aside class="dside">${side}</aside>`:''}`;
  {const ev=u=>{let m=u.match(/^https?:\/\/(\w+)\.(?:m\.)?wikipedia\.org\/wiki\/([^#?]+)/);if(m)return 'https://'+m[1]+'.m.wikipedia.org/wiki/'+m[2];m=u.match(/drive\.google\.com\/file\/d\/([^/]+)/);if(m)return 'https://drive.google.com/file/d/'+m[1]+'/preview';m=u.match(/docs\.google\.com\/presentation\/d\/([^/]+)/);if(m)return 'https://docs.google.com/presentation/d/'+m[1]+'/embed';if(/\.pdf($|[?#])/i.test(u)&&!/^https?:/.test(u))return u;m=u.match(/instagram\.com\/(p|reel)\/([\w-]+)/);if(m)return 'https://www.instagram.com/'+m[1]+'/'+m[2]+'/embed/';m=u.match(/reddit\.com\/(r\/\w+\/comments\/\w+[^?#]*)/);if(m)return 'https://embed.reddit.com/'+m[1].replace(/\/$/,'')+'/?embed=true&theme=light';return ''};
   const es=(p.links||[]).map(l=>[l,l.embed?l.url:ev(l.url||'')]).filter(x=>x[1]);document.querySelectorAll('.dembed').forEach(x=>x.remove());
   if(es.length){const w=document.createElement('div');w.className='dembed';const soc=u=>/instagram\.com|embed\.reddit\.com/.test(u);const sc=es.filter(x=>soc(x[1])),ot=es.filter(x=>!soc(x[1]));w.innerHTML=ot.map(([l,u])=>`<h3>${esc(l.label)}</h3><div class="embox"><iframe src="${esc(u)}" loading="lazy" allowfullscreen title="${esc(l.label)}"></iframe></div>`).join('')+(sc.length?`<div class="egrid">${sc.map(([l,u])=>`<div class="embox soc"><iframe src="${esc(u)}" loading="lazy" allowfullscreen title="${esc(l.label)}"></iframe></div>`).join('')}</div>`:'');dEl.querySelector('.dmain').appendChild(w)}}
  const g=document.getElementById('dgal');if(g)g.innerHTML=gal?`<h2 style="font-size:clamp(28px,3.4vw,38px);margin-bottom:20px">Photos</h2>${gal}`:'';if(g)g.hidden=!gal;{const gb=document.getElementById('dgalband');if(gb)gb.hidden=!gal}
  scrollTo(0,0);document.dispatchEvent(new Event('sj:rendered'));
 };
 addEventListener('hashchange',show);show();
}
const tg=document.getElementById('toolgrid');
const tgr=(el,data)=>{if(el)el.innerHTML=(data||[]).map(g=>`<div class="tg"><h3>${esc(g.group)}</h3><div class="logos">${(g.logos||[]).map(x=>{const o=typeof x==='string'?{image:x,name:''}:x;return img(o.image,o.name||'').replace('<img ',`<img title="${esc(o.name||'')}" `)}).join('')}</div></div>`).join('')};
tgr(tg,D.tools);tgr(document.getElementById('interestgrid'),D.interests_icons);
/* simple photo viewer for any page gallery */
(()=>{const d=document.createElement('dialog');d.className='lb pv';d.innerHTML='<div class="lbin"><button class="lbx" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button><button class="lbnav prev" type="button" aria-label="Previous"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="lbstage"><div class="lbm" style="--ar:3/2"></div></div><button class="lbnav next" type="button" aria-label="Next"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="lbcap"><span class="lbn"></span></div></div>';document.body.appendChild(d);
 let L=[],k=0;const m=d.querySelector('.lbm'),n=d.querySelector('.lbn');let CAP=null;const show=()=>{m.innerHTML=img(L[k]);const c=CAP&&CAP[k];n.innerHTML=`<b>Photo ${k+1} of ${L.length}</b>${c?`<span>${esc(c)}</span>`:''}`};
 const open=(list,i)=>{L=list;k=i;show();d.showModal()};window.__pv=open;
 d.querySelector('.lbx').onclick=()=>d.close();d.querySelector('.prev').onclick=()=>{k=(k-1+L.length)%L.length;show()};d.querySelector('.next').onclick=()=>{k=(k+1)%L.length;show()};
 d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')d.querySelector('.prev').click();if(e.key==='ArrowRight')d.querySelector('.next').click()});
 let tx=null;d.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});d.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)d.querySelector(dx<0?'.next':'.prev').click();tx=null});
 document.addEventListener('click',e=>{const zb=e.target.closest('.dzoom');if(zb){CAP=window.__dcaps||null;open(window.__dimgs||[],+zb.dataset.k);return}CAP=null;
 /* any other photo on a page (not in a link, button or card) opens in the viewer with the other photos around it */
 const pi=e.target.closest('main .photo img, main figure img, .hello img, .trip img');if(pi&&!pi.closest('a,button,.p,.gi,.hero,.pxband')){const g=[...document.querySelectorAll('main .photo img, main figure img, .hello img, .trip img')].filter(i=>!i.closest('a,button,.p,.gi,.hero,.pxband')).map(i=>i.getAttribute('src'));open(g,Math.max(0,g.indexOf(pi.getAttribute('src'))));return}
 const b=e.target.closest('.dgal button');if(b){open(window.__dimgs||[],+b.dataset.k);return}const z=e.target.closest('.zoom img,.dstrip img,.prose img');if(z){const g=[...z.parentElement.querySelectorAll('img')].map(i=>i.getAttribute('src'));open(g,g.indexOf(z.getAttribute('src')))}});
})();
const cvx=document.getElementById('cvbox');
if(cvx){cvx.innerHTML=CFG.cv_embed?`<iframe src="${esc(CFG.cv_embed)}" title="Jonathan Wei CV" loading="lazy"></iframe>`:'<div class="cvph"><b>My CV</b><span>Add the Google Docs or Drive link of your CV in the site editor (Settings → CV embed link) and it appears here, scrollable.</span></div>'}
const cvb=document.getElementById('cvbtn');
if(cvb&&CFG.cv_pdf){cvb.href=CFG.cv_pdf.replace(/^\//,'');cvb.textContent='Download CV';cvb.setAttribute('download','')}

/* about */
const tlEl=document.getElementById('tl');
if(tlEl){tlEl.innerHTML=(D.timeline||[]).map(t=>[t.year,esc(t.role),esc(t.detail)]).map(t=>`<li><span class="y">${t[0]}</span><b>${t[1]}</b><span>${t[2]}</span></li>`).join('');}
const lEl=document.getElementById('langs');
if(lEl){lEl.innerHTML=(D.languages||[]).map(l=>[esc(l.language),+l.percent||0,esc(l.level)]).map(l=>`<div class="lang"><span>${l[0]}</span><div class="bar"><i style="width:${l[1]}%"></i></div><span class="lvl">${l[2]}</span></div>`).join('');}
const svg=document.getElementById('profile');
if(svg){
 const stops=[{x:0,y:.12,l:"Taiwan",s:"Taipei, where it started"},{x:.08,y:.22,l:"South Africa",s:"Pretoria"},{x:.17,y:.3,l:"Australia",s:"Brisbane"},{x:.27,y:.52,l:"2012",s:"Mechanical & aerospace eng.",m:1},{x:.34,y:.42},{x:.44,y:.9,l:"2018",s:"PhD",m:1,k:1},{x:.52,y:.4,l:"Delft",s:"TU Delft postdoc"},{x:.63,y:.66,l:"2022",s:"TNO",m:1},{x:.69,y:.55},{x:.78,y:.82,l:"2025",s:"BSI",m:1,k:1},{x:.86,y:.48,l:"2026",s:"Founder"},{x:1,y:1,l:"Next",s:"The next climb",m:1,f:1}];
 const draw=()=>{
  const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  const top=W<520?58:W<720?70:100,bot=30,L=4,R=W<520?8:16;
  const X=x=>L+x*(W-L-R),Y=y=>H-bot-y*(H-bot-top-28);
  const past=stops.filter(s=>!s.f),fut=stops.slice(-2);
  const line=a=>a.map((s,i)=>(i?'L':'M')+X(s.x).toFixed(1)+' '+Y(s.y).toFixed(1)).join(' ');
  let h=`<defs><linearGradient id="gl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#418FDE"/><stop offset=".38" stop-color="#8e5cf0"/><stop offset=".68" stop-color="#ff6fae"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient><linearGradient id="gf" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#418FDE" stop-opacity=".14"/><stop offset=".5" stop-color="#8e5cf0" stop-opacity=".14"/><stop offset="1" stop-color="#ff6fae" stop-opacity=".16"/></linearGradient></defs><path d="${line(past)} L${X(past[past.length-1].x)} ${H-bot} L${X(0)} ${H-bot} Z" fill="url(#gf)"/>`;
  h+=`<line x1="${X(0)}" x2="${X(1)}" y1="${H-bot}" y2="${H-bot}" stroke="var(--line)" stroke-width="2"/>`;
  h+=`<path class="draw" d="${line(past)}" fill="none" stroke="url(#gl)" stroke-width="${W<520?4:6}" stroke-linejoin="round" stroke-linecap="round" style="--len:${Math.ceil(W*2.2)}"/>`;
  h+=`<path d="${line(fut)}" fill="none" stroke="#FF8A3D" stroke-width="${W<520?4:6}" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  stops.filter(s=>s.l&&(W>=720||s.m)).forEach((s,i)=>{
   const px=X(s.x),py=Y(s.y),row=W<720?1:i%2,ly=top-(row?0:44)-6,a=s.x>.95?'end':s.x<.03?'start':'middle';
   h+=`<line x1="${px}" x2="${px}" y1="${ly+10}" y2="${py-9}" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 4"/>`;
   h+=s.k?`<circle cx="${px}" cy="${py}" r="9" fill="#fff" stroke="var(--red)" stroke-width="3"/><circle cx="${px}" cy="${py}" r="3.5" fill="var(--red)"/>`:`<circle cx="${px}" cy="${py}" r="6" fill="var(--bg)" stroke="var(--blue)" stroke-width="3"/>`;
   h+=`<text x="${px}" y="${ly-12}" text-anchor="${a}" font-size="${W<520?15:17}" font-weight="700" fill="var(--ink)">${s.l}</text>`+(W>=720?`<text x="${px}" y="${ly+5}" text-anchor="${a}" font-size="14" fill="var(--mute)">${s.s}</text>`:'');
  });
  svg.innerHTML=h;
 };
 new ResizeObserver(draw).observe(svg);
}

/* adventures */
const cEl=document.getElementById('cross');
if(cEl){cEl.innerHTML=(D.crossings||[]).map(c=>[esc(c.place),esc(c.note)]).map(c=>`<li>${c[0]}<small>${c[1]}</small></li>`).join('');}

/* contact */
const f=document.getElementById('cform'),out=document.getElementById('sent');
if(f){f.addEventListener('submit',e=>{e.preventDefault();const miss=[...f.querySelectorAll('[required]')].filter(i=>!i.value.trim()||(i.type==="email"&&!/^\S+@\S+\.\S+$/.test(i.value)));if(miss.length){out.textContent="Fill in your name, a valid email and a message.";miss[0].focus();return}if(!CFG.contact_form_endpoint){out.textContent="This form isn't connected yet. Email me in the meantime.";return}
 out.textContent="Sending...";fetch(CFG.contact_form_endpoint,{method:"POST",body:new FormData(f),headers:{Accept:"application/json"}}).then(r=>{if(!r.ok)throw 0;f.reset();out.textContent="Thanks, your message is on its way. I'll get back to you soon."}).catch(()=>{out.textContent="Sorry, that didn't go through. Try again in a moment."});});}

/* if the icon library can't load, show the names instead */


/* scroll-down button glides to the next section */
const dn=document.querySelector('.down');
if(dn){dn.addEventListener('click',e=>{const t=document.querySelector(dn.getAttribute('href'));if(!t)return;e.preventDefault();t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});}

/* model comp card */
const comp=document.getElementById('comp');
if(comp&&D.model){
 const m=D.model,esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const ph=(p,cls)=>`<figure class="cshot ${cls}">${p.image?`<img src="${esc(p.image.replace(/^\//,''))}" alt="${esc(p.label)}">`:`<div class="photo" data-scene="${esc(p.scene)}"></div>`}<figcaption>${esc(p.label)}</figcaption></figure>`;
 const photos=m.photos||[];
 comp.innerHTML=`<div class="cshots">${photos.map(p=>ph(p,(p.big?'big':'')+(p.cutout?' cut':''))).join('')}</div>
 <div class="cinfo">
  <h2>${esc(m.name)}</h2><p class="cbase">${esc(m.based_in)}</p><p>${esc(m.headline)}</p>
  <table class="cstats"><tbody>${(m.stats||[]).map(s=>`<tr><th scope="row">${esc(s.label)}</th><td>${s.value?esc(s.value):'<span class="todo">to add</span>'}</td></tr>`).join('')}</tbody></table>
  <h3>Specialities</h3><div class="chips">${(m.specialities||[]).map(x=>`<span>${esc(x)}</span>`).join('')}</div>
  <h3>Available for</h3><ul class="ticks">${(m.available_for||[]).map(x=>`<li>${esc(x).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,'<a href="$2">$1</a>')}</li>`).join('')}</ul>
  <h3>Skills</h3><ul class="ticks">${(m.skills||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <div class="btns"><a class="btn main" href="contact">Book me</a>${m.comp_card_pdf?`<a class="btn alt" href="${esc(m.comp_card_pdf.replace(/^\//,''))}">Download comp card (PDF)</a>`:''}</div>
 </div>`;
 comp.querySelectorAll('[data-scene]').forEach(el=>{const [v,sd,rd]=el.dataset.scene.split(',');el.innerHTML=rd==='bp'?blueprint(sd):scene(v,+sd,rd!=='0')});
}
}
/* publications: CV list stays; newer works on ORCID (DOIs not already listed) are added on top */
document.addEventListener('cv:ready',()=>{const ol=document.getElementById('publist');if(!ol)return;
 const have=new Set([...ol.querySelectorAll('a[href*="doi.org/"]')].map(a=>a.href.split('doi.org/')[1].toLowerCase()));
 fetch('https://pub.orcid.org/v3.0/0000-0003-0222-5425/works',{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{
  const esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const w=(j.group||[]).map(g=>{const s=g['work-summary'][0];const doi=(g['external-ids']?.['external-id']||[]).find(x=>x['external-id-type']==='doi');
   return{t:s.title?.title?.value,j:s['journal-title']?.value,y:+(s['publication-date']?.year?.value||0),d:doi?doi['external-id-value'].toLowerCase():''}}).filter(x=>x.t&&x.d&&!have.has(x.d)&&x.y>=2025);
  w.sort((a,b)=>b.y-a.y);
  ol.insertAdjacentHTML('afterbegin',w.map(x=>`<li class="new">${esc(x.t)}.${x.j?` <i>${esc(x.j)}</i>,`:''} ${x.y}. DOI: <a href="https://doi.org/${esc(x.d)}" target="_blank" rel="noopener">${esc(x.d)}</a></li>`).join(''));
 }).catch(()=>{})});
/* ===== CV: rendered live from cv/cv.md (synced daily from the Google Doc) ===== */
(()=>{const root=document.getElementById('cvroot');if(!root)return;
 const E=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const inl=s=>{s=s.replace(/\\([|&_#+$.\-!()\[\]*])/g,'$1').replace(/https\\:\/\//g,'https://').trim();s=E(s);
  s=s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g,'$1<i>$2</i>');
  s=s.replace(/(^|[\s(])(https:\/\/[^\s<]+)/g,'$1<a href="$2" target="_blank" rel="noopener">$2</a>').replace(/DOI: (10\.[^\s<]+)/g,'DOI: <a href="https://doi.org/$1" target="_blank" rel="noopener">$1</a>');return s};
 const strip=s=>s.replace(/^#+\s*/,'').replace(/\*\*/g,'').replace(/\\/g,'').trim();
 const block=lines=>{let o='',st=[];const close=n=>{while(st.length>n)o+='</li></'+st.pop()+'>'};
  // join continuation bullets that were split ("* channels, ..." lower-case start)
  const ls=[];for(const l of lines){const m=l.match(/^\* ([a-z].*)/);if(m&&ls.length&&/^\s*\*/.test(ls[ls.length-1]))ls[ls.length-1]=ls[ls.length-1].trimEnd()+' '+m[1];else ls.push(l)}
  for(const raw of ls){if(!raw.trim())continue;const m=raw.match(/^( *)(\*|\d+\.) (.*)/);
   if(m){const lv=Math.floor(m[1].length/2),tag=/\d/.test(m[2])?'ol':'ul';if(st.length>lv+1)close(lv+1);if(st.length===lv+1)o+='</li>';else{o+=`<${tag} class="${tag==='ul'?'cvl':'pubs'}">`;st.push(tag)}o+='<li>'+inl(m[3])}
   else{close(0);o+='<p>'+inl(raw)+'</p>'}}close(0);return o};
 const acc=(t,b,id)=>`<details${id?` id="${id}"`:''}><summary><span>${t}</span></summary><div class="in">${b}</div></details>`;
 const head=l=>/^(#+\s*)?\*\*(\d+\\?\.|ANNEX)/.test(l.trim());
 fetch('cv/cv.md').then(r=>r.ok?r.text():Promise.reject()).then(md=>{
  const L=md.split('\n');const secs=[];let cur=null,annex=false;
  for(const l of L){if(head(l)){const t=strip(l);if(/^ANNEX/.test(t)){annex=true;continue}cur={t:t.replace(/^\d+\.\s*/,'').replace(/:$/,''),annex,lines:[]};secs.push(cur)}else if(cur)cur.lines.push(l)}
  const S=k=>secs.find(s=>!s.annex&&s.t.toUpperCase().startsWith(k));
  const nice=t=>t.charAt(0)+t.slice(1).toLowerCase().replace(/\bai\b/,'AI').replace(/\bpeer-reviewed\b/,'peer-reviewed');
  // summary (full width)
  const sm=S('PROFESSIONAL SUMMARY');if(sm)document.getElementById('cvsummary').innerHTML=block(sm.lines);
  // experience: entries start with a bold line followed by another bold line (title / organisation), or a lone bold line (e.g. Earlier roles)
  const ex=S('PROFESSIONAL EXPERIENCE');let html='';const photos=window.CV_PHOTOS||{};
  if(ex){const ls=ex.lines;let i=0;while(i<ls.length){const l=ls[i].trim();if(/^\*\*.+\*\*$/.test(l)){let title=strip(l);const fte=(title.match(/\s*\(([\d.,]+\s*FTE)\)/i)||[])[1]||'';if(fte)title=title.replace(/\s*\([\d.,]+\s*FTE\)/i,'');let org='';let j=i+1;if(j<ls.length&&/^\*\*.+/.test(ls[j].trim())){org=inl(ls[j]);j++}
     let k=j;while(k<ls.length&&!/^\*\*.+\*\*\s*$/.test(ls[k].trim()))k++;
     const orgShort=org?strip(ls[i+1]).split('|')[0].split(' – ')[0].trim():'';
     const key=Object.keys(photos).find(p=>(title+orgShort).includes(p));
     const lg=[['MedTech Startup','org-kinematisch'],['Earlier roles',['uq-purple','org-vaxxas','org-shihlin']],['BSI','org-bsi'],['TNO','org-tno'],['Delft','org-tud'],['Queensland','uq-purple']].find(([k])=>(title+' '+orgShort).includes(k));
     html+=acc(`${lg?`<span class="orglogos">${[].concat(lg[1]).map(f=>`<img class="orglogo" src="images/logos/${f}.png" alt="">`).join('')}</span>`:'<span class="orglogo none"></span>'}<span class="orgtxt"><b>${E(title)}</b></span>`,(org?`<p class="mute cvorg">${(()=>{let t=org.replace(/<\/?b>/g,'').trim();if(orgShort&&t.startsWith(orgShort))t=t.slice(orgShort.length).replace(/^\s*[–-]\s*/,'').replace(/^\s*,\s*/,'');if(fte){const k=t.indexOf(' | ');t=k>-1?t.slice(0,k)+' | '+fte+t.slice(k):t+' | '+fte}return (orgShort&&t?E(orgShort)+' | '+t:E(orgShort||t))})()}</p>`:'')+(key?photos[key]:'')+block(ls.slice(j,k)));i=k}else i++}}
  /* Freelance consulting shows the consulting business's own logo, read from wherever that site lives now (site_slug), so a rename carries over */
  const cons=((window.SITE_DATA||{}).services||[]).find(s=>s.id==='consulting'),consLogo=cons&&cons.site_slug?`${cons.site_slug}/favicon.svg`:'';
  for(const k of ['FREELANCE','CREATIVE']){const s=S(k);if(!s)continue;const lgo=k==='FREELANCE'&&consLogo?`<img class="orglogo" src="${E(consLogo)}" alt="${E(cons.site_name||'')}">`:k==='CREATIVE'?`<img class="orglogo" src="${(document.querySelector('link[rel=icon][type="image/svg+xml"]')||{}).getAttribute?.('href')||'images/icons/favicon.svg'}" alt="">`:'<span class="orglogo none"></span>';html+=acc(`${lgo}<span class="orgtxt"><b>${E(nice(s.t))}</b></span>`,block(s.lines))}
  document.getElementById('cvcareer').innerHTML=html;
  // education
  const ed=S('EDUCATION');if(ed){const ls=ed.lines;let o='',i=0;while(i<ls.length){const l=ls[i].trim();if(/^\*\*.+\*\*$/.test(l)){const t=strip(l),[deg,...rest]=t.split(' – ');let k=i+1;while(k<ls.length&&!/^\*\*.+\*\*\s*$/.test(ls[k].trim()))k++;
     const dg=deg.replace(/Mechanical & Aerospace Engineering/,'Mechanical & Aerospace');o+=`<div class="edu"><img class="edulogo" src="images/logos/uq-purple.png" alt="The University of Queensland"><div><h3>${E(dg)}</h3><p class="mute cvorg">${E(rest.join(' – '))}</p>${block(ls.slice(i+1,k))}</div></div>`;i=k}else i++}document.getElementById('cvedu').innerHTML=o}
  // additional information: one fold per bullet
  const ad=S('ADDITIONAL INFORMATION');if(ad){document.getElementById('cvskills').innerHTML=ad.lines.filter(l=>/^\* /.test(l)).map(l=>{const m=l.match(/^\* \*\*(.+?):?\*\*:?\s*(.*)/);return m?acc(`<b>${E(m[1].replace(/:$/,''))}</b>`,'<p>'+inl(m[2])+'</p>'):''}).join('')}
  // research output (annex), minus referees
  const out=secs.filter(s=>s.annex&&!/REFEREE/.test(s.t));
  document.getElementById('cvoutput').innerHTML=out.map(s=>{let b=block(s.lines);const pub=/PUBLICATION/.test(s.t);
   if(pub)b='<p class="note" id="pubsrc">Newer papers appear here automatically from <a href="https://orcid.org/0000-0003-0222-5425">ORCID</a>; citations on <a href="https://scholar.google.com/citations?user=X6t1rS8AAAAJ">Google Scholar</a>.</p>'+b.replace('<ol class="pubs">','<ol class="pubs" id="publist">');
   const t=nice(s.t).replace(/\(selected\)/i,'(selected)');const m=t.match(/^(.*?)(\s*\(selected\))?$/);
   return acc(`<b>${E(m[1])}</b>${m[2]?' (selected)':''}`,b)}).join('');
  document.dispatchEvent(new Event('cv:ready'));
 }).catch(()=>{root.querySelectorAll('.cvwait').forEach(x=>x.textContent='The CV could not be loaded here. Download the PDF instead.')});
})();
/* auto-dim: if a photo behind text is too bright or too busy, lay a 50% black layer over it */
(()=>{const test=img=>{try{const c=document.createElement('canvas'),n=32;c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let s=0,s2=0,e=0;const L=[];for(let i=0;i<d.length;i+=4){const l=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])/255;L.push(l);s+=l;s2+=l*l}
  const m=s/L.length,sd=Math.sqrt(Math.max(0,s2/L.length-m*m));for(let y=0;y<n;y++)for(let k=1;k<n;k++)e+=Math.abs(L[y*n+k]-L[y*n+k-1]);e/=n*(n-1);return m>.5||sd>.24||e>.075}catch(_){return false}};
 const run=()=>document.querySelectorAll('.hero.short .scene img').forEach(img=>{const go=()=>{const box=img.closest('.scene');if(box&&test(img))box.classList.add('dim')};img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true})});
 document.addEventListener('load',e=>{const t=e.target;if(t.tagName==='IMG'&&t.matches('.hero.short .scene img')){const box=t.closest('.scene');box.classList.toggle('dim',test(t))}},true);
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',run):run();setTimeout(run,1500)})();
/* CV download: only once the public mirror (no contact details) exists */
(()=>{const b=document.getElementById('cvdl'),id=(window.SITE_CONFIG||{}).cv_public_doc_id;if(b&&id){b.querySelector('a').href=`https://docs.google.com/document/d/${id}/export?format=pdf`;b.hidden=false}})();
/* ===== homepage hub: open one section at a time, close again ===== */
(()=>{const folds=[...document.querySelectorAll('.fold')];if(!folds.length)return;
 const tiles=[...document.querySelectorAll('[data-open]')],hub=document.getElementById('hub');
 const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let backY=null;const go=y=>window.scrollTo({top:y,behavior:rm?'auto':'smooth'});
 const isPhone=()=>matchMedia('(max-width:600px)').matches;
 /* phones: the open panel starts exactly at the menu's bottom edge, re-measured whenever the menu changes height */
 const pin=()=>{const t=document.querySelector('.top');if(t)document.documentElement.style.setProperty('--navh',Math.round(t.getBoundingClientRect().bottom)+'px')};
 if(window.ResizeObserver){const t=document.querySelector('.top');t&&new ResizeObserver(pin).observe(t)}addEventListener('resize',pin);
 /* glide in step with the section sliding open or shut: the target is re-measured every frame, so the page never stops short while it grows */
 const glide=(target,ms=600)=>{if(rm){window.scrollTo({top:target(),behavior:'instant'});return}const y0=scrollY,t0=performance.now(),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;const step=now=>{const t=Math.min(1,(now-t0)/ms);window.scrollTo({top:y0+(target()-y0)*ease(t),behavior:'instant'});if(t<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
 const topOf=el=>el.getBoundingClientRect().top+scrollY-(document.querySelector('.top')?.offsetHeight||0);
 folds.forEach(f=>{const fin=f.querySelector('.fin');if(fin&&!fin.querySelector('.fbx')){const d=document.createElement('div');d.className='fbx';d.innerHTML='<button type="button" aria-label="Close this section"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';d.querySelector('button').onclick=()=>close(f);const secs=fin.querySelectorAll(':scope>section'),last=secs[secs.length-1];(last?.querySelector('.wrap')||last||fin).appendChild(d)}});
 const open=id=>{const f=folds.find(x=>x.dataset.fold===id);if(!f)return;
  if(f.classList.contains('open')){close(f);return}
  if(!folds.some(x=>x.classList.contains('open')))backY=scrollY;
  // shut any other open section instantly so this one's position doesn't move while it opens
  folds.forEach(x=>{if(x!==f&&x.classList.contains('open')){x.classList.add('instant');x.classList.remove('open');void x.offsetHeight;x.classList.remove('instant')}});
  f.classList.add('open');tiles.forEach(t=>t.classList.toggle('on',t.dataset.open===id));
  history.replaceState(null,'','#'+id);sync();window.__navspy&&window.__navspy();
  if(isPhone()){document.documentElement.classList.add('fold-lock');pin();f.scrollTop=0;return}
  /* room below for the page to glide while the section is still growing; removed once it has grown */
  /* the page moves in proportion to how far the section has grown, frame by frame, so the section's edge and the page travel together */
  document.body.style.paddingBottom=innerHeight+'px';const fin=f.querySelector('.fin'),y0=scrollY,H=fin.scrollHeight||1,t0=performance.now();
  const step=now=>{const h=fin.getBoundingClientRect().height,p=Math.min(1,h/H),d=topOf(f)-y0;window.scrollTo({top:y0+d*p,behavior:'instant'});if(p<.999&&now-t0<1500)requestAnimationFrame(step);else{document.body.style.paddingBottom='';window.scrollTo({top:topOf(f),behavior:'instant'})}};
  rm?(document.body.style.paddingBottom='',window.scrollTo({top:topOf(f),behavior:'instant'})):requestAnimationFrame(step)};
 const close=f=>{if(isPhone()&&f.classList.contains('open')){tiles.forEach(t=>t.classList.remove('on'));history.replaceState(null,'',location.pathname+location.search);f.classList.add('closing');setTimeout(()=>{f.classList.add('instant');f.classList.remove('open','closing');void f.offsetHeight;f.classList.remove('instant');document.documentElement.classList.remove('fold-lock');sync();window.__navspy&&window.__navspy()},rm?0:450);return}
  const y0=f.getBoundingClientRect().top;tiles.forEach(t=>t.classList.remove('on'));history.replaceState(null,'',location.pathname+location.search);
  /* reverse of opening: bring the Portfolio panel back without moving what you see, then fold the section shut while gliding up to it */
  document.body.classList.remove('fold-open');const dy=f.getBoundingClientRect().top-y0;if(dy)window.scrollTo({top:scrollY+dy,behavior:'instant'});
  window.__navspy&&window.__navspy();requestAnimationFrame(()=>{f.classList.remove('open');sync();window.__navspy&&window.__navspy();const ht=topOf(hub),y=backY!=null&&backY>=ht-80&&backY<=ht+hub.offsetHeight?backY:ht;backY=null;const fin=f.querySelector('.fin'),H0=fin.getBoundingClientRect().height||1,ys=scrollY,t0=performance.now();if(rm){window.scrollTo({top:y,behavior:'instant'});return}const step=now=>{const p=Math.max(0,fin.getBoundingClientRect().height/H0);window.scrollTo({top:y+(ys-y)*p,behavior:'instant'});if(p>.001&&now-t0<1500)requestAnimationFrame(step);else window.scrollTo({top:y,behavior:'instant'})};requestAnimationFrame(step)})};
 /* phones and tablets: the close button sits in the top menu, next to Contact */
 const nv=document.getElementById('nav'),hc=document.createElement('button');hc.type='button';hc.className='hclose lbx';hc.setAttribute('aria-label','Close section');hc.innerHTML=document.querySelector('.fold .fclose')?.innerHTML||'×';
 if(nv){const ul=nv.querySelector('ul'),li=document.createElement('li');li.className='hcli';li.appendChild(hc);(ul||nv).appendChild(li)}
 const sync=()=>document.body.classList.toggle('fold-open',folds.some(f=>f.classList.contains('open')));
 /* phones: the Portfolio menu pill's v turns into × while a section is open, and tapping it closes the section */
 const pl=document.querySelector('#nav .dd > a.nl'),phone=matchMedia('(max-width:600px)');
 if(pl){const ch=pl.querySelector('.chev');if(ch&&!pl.querySelector('.xchev')){const x=ch.cloneNode(true);x.classList.remove('chev');x.classList.add('xchev');x.innerHTML='<path d="M3 3l6 6M9 3L3 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';ch.after(x)}
  pl.addEventListener('click',e=>{const f=folds.find(x=>x.classList.contains('open'));if(phone.matches&&f){e.preventDefault();e.stopImmediatePropagation();pl.parentElement.classList.remove('open');pl.setAttribute('aria-expanded','false');close(f)}},true)}
 hc.addEventListener('click',()=>{const f=folds.find(x=>x.classList.contains('open'));if(f)close(f)});
 document.addEventListener('click',e=>{const c=e.target.closest('.fclose');if(c){e.preventDefault();close(c.closest('.fold'));return}
  const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
  const m=h.match(/^(?:\.\/|index(?:\.html)?)?#(projects|creative|interests|services|startup)$/);
  if(m){e.preventDefault();open(m[1])}else if(/^(?:\.\/|index(?:\.html)?)?#portfolio$/.test(h)&&!(a.closest('#nav')&&matchMedia('(hover:none)').matches)){e.preventDefault();go(topOf(hub))}});
 if(location.hash==='#portfolio'){const to=()=>{document.querySelector('.top')?.classList.add('scrolled');window.scrollTo({top:topOf(hub),behavior:'instant'});window.__navspy&&window.__navspy();const d=topOf(hub)-scrollY;if(Math.abs(d)>2)window.scrollTo({top:topOf(hub),behavior:'instant'})};document.documentElement.style.setProperty('--navh',(document.querySelector('.top')?.offsetHeight||82)+'px');to();addEventListener('load',to,{once:true})}
 const h=location.hash.slice(1);if(folds.some(f=>f.dataset.fold===h)){const f=folds.find(x=>x.dataset.fold===h);
  /* arriving from another page: take the #section off for a moment so the browser does not jump on its own, open the section, settle the menu, then land once */
  history.replaceState(null,'',location.pathname+location.search);
  f.classList.add('instant','open');tiles.forEach(t=>t.classList.toggle('on',t.dataset.open===h));sync();document.querySelector('.top')?.classList.add('scrolled');window.__navspy&&window.__navspy();document.documentElement.style.setProperty('--navh',(document.querySelector('.top')?.offsetHeight||80)+'px');
  if(isPhone()){document.documentElement.classList.add('fold-lock');pin();f.classList.remove('instant');window.scrollTo({top:topOf(hub),behavior:'instant'});history.replaceState(null,'','#'+h)}else{
  const land=()=>{const y=topOf(f);if(Math.abs(y-scrollY)>2)window.scrollTo({top:y,behavior:'instant'})};land();
  history.replaceState(null,'','#'+h);requestAnimationFrame(()=>{f.classList.remove('instant');land()});addEventListener('load',land,{once:true})}}
})();

/* gallery tiles take the shape of their photo: 16:10 landscape or square, 10:16 portrait */
(()=>{const g=document.getElementById('gal');if(!g)return;const fit=()=>g.querySelectorAll('.gi').forEach(t=>{const i=t.querySelector('.gimg img'),box=t.querySelector('.gimg');if(!i||!box||t.querySelector('.play'))return;const set=()=>{box.style.aspectRatio=i.naturalHeight>i.naturalWidth*1.05?'10/16':'16/10'};i.complete&&i.naturalWidth?set():i.addEventListener('load',set,{once:true})});
 fit();new MutationObserver(fit).observe(g,{childList:true})})();
/* Creative media + interests: same cards as Services (picture on top, text below, one frame) */
(()=>{const conv=b=>{if(!b)return;const ts=[...b.querySelectorAll(':scope > a.tile')];if(!ts.length)return;ts.forEach(t=>{const sc=t.querySelector('.scene'),cap=t.querySelector('.cap');const a=document.createElement('a');a.className='p';a.href=t.getAttribute('href');
  const art=document.createElement('div');art.className='art';if(sc)art.appendChild(sc);const body=document.createElement('div');body.className='body';
  if(cap){cap.querySelector('.count')?.remove();[...cap.children].forEach(c=>body.appendChild(c))}a.append(art,body);t.replaceWith(a)});
  b.classList.remove('bento');b.classList.add('cards','cardz')};
 const run=()=>['cbento','ifeat'].forEach(id=>conv(document.getElementById(id)));
 run();['cbento','ifeat'].forEach(id=>{const b=document.getElementById(id);b&&new MutationObserver(run).observe(b,{childList:true})})})();
/* gallery masonry that keeps reading order left-to-right: each tile goes to the shortest column, in order */
(()=>{const g=document.getElementById('gal');if(!g)return;let busy=false,t;
 const ncol=()=>innerWidth<=560?1:innerWidth<=860?2:3;
 const lay=()=>{if(g.classList.contains('grouped'))return;if(g.classList.contains('gwide')){const t=[...g.querySelectorAll('.gi')].sort((a,b)=>a.dataset.i-b.dataset.i);if(g.querySelector('.mcol')){g.classList.remove('masonry');g.replaceChildren(...t)}return}const tiles=[...g.querySelectorAll('.gi')].sort((a,b)=>a.dataset.i-b.dataset.i);if(!tiles.length)return;busy=true;
  const n=ncol(),w=(g.clientWidth-(n-1)*18)/n;
  const hOf=el=>{const b=el.querySelector('.gimg');const ar=(b&&b.style.aspectRatio)||'16/10';const [a,c]=ar.split('/').map(Number);return w*(c/a)+(el.offsetHeight-(b?b.offsetHeight:0))};
  const hs=tiles.map(hOf),cols=Array.from({length:n},()=>{const d=document.createElement('div');d.className='mcol';return d}),acc=new Array(n).fill(0);
  tiles.forEach((el,i)=>{let k=0;for(let j=1;j<n;j++)if(acc[j]<acc[k]-1)k=j;cols[k].appendChild(el);acc[k]+=hs[i]+18});
  g.classList.add('masonry');g.replaceChildren(...cols);busy=false};
 const later=()=>{clearTimeout(t);t=setTimeout(lay,60)};
 new MutationObserver(()=>{if(!busy&&[...g.children].some(c=>c.classList.contains('gi')))later()}).observe(g,{childList:true});
 g.addEventListener('load',later,true);addEventListener('resize',later);later();
})();

/* services page: one section per service with an anchor; Visit button goes to the site's own folder (site_slug) */
(()=>{const el=document.getElementById('svclist');if(!el)return;const D=window.SITE_DATA||{},esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const list=(D.services||[]).filter(s=>s.anchor),SP=D.services_page||{};
 /* /services shows the overview; /services#consulting (and the other anchors) shows that one service as its own page */
 const hero=(t,l,img)=>{const h=document.querySelector('.hero h1'),p=document.querySelector('.hero .lead'),sc=document.querySelector('.hero .scene');if(h)h.textContent=t;if(p)p.textContent=l;if(sc&&img){sc.innerHTML=`<img src="${esc(img)}" alt="">`;sc.classList.add('dim')}};
 const visit=s=>s.site_slug?`<a class="btn main" href="${esc(s.site_slug)}/" target="_blank" rel="noopener">Visit ${esc(s.site_name||'site')}</a>`:(s.site_url?`<a class="btn main" href="${esc(s.site_url)}">Visit the shop</a>`:'<p class="note">Website coming soon.</p>');
 const card=s=>`<a class="p" href="services#${esc(s.anchor)}"><div class="art"><img src="${esc(s.thumb||s.image)}" alt="" loading="lazy"></div><div class="body"><h3>${esc(s.title)}</h3><p>${esc(s.summary||'')}</p></div></a>`;
 const svcRec=s=>{const hr=document.getElementById('drec');if(!hr)return;const f=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};const pid=s?s.page_id:hr.dataset.pid,rev=s?(s.revision||1):(hr.dataset.rev||1),up=s?s.updated:hr.dataset.upd;hr.innerHTML=[pid?`Page ID ${pid}`:'',`Revision ${rev}`,up?`Last updated ${f(String(up))}`:''].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('');hr.hidden=false}; const render=()=>{const h=location.hash.slice(1),s=list.find(x=>x.anchor===h);
  svcRec(s||null);if(s){document.title=s.title+' | Dr Jonathan Wei';hero(s.title,s.summary||'',s.hero||s.image);window.setCrumb&&window.setCrumb([['Portfolio','./#portfolio'],['Services & consulting','services']],s.title);window.__dimgs=(s.images||[]).filter(Boolean);
   const imgs=window.__dimgs,fig=imgs[0]?`<figure class="dfig dlead"><button type="button" class="dzoom" data-k="0" aria-label="Enlarge photo">${'<img src="'+esc(imgs[0])+'" alt="" loading="lazy">'}</button></figure>`:'';
   const more=imgs.slice(1).map((x,k)=>`<button type="button" class="dzoom" data-k="${k+1}" aria-label="Enlarge photo ${k+2}"><img src="${esc(x)}" alt="" loading="lazy"></button>`).join('');
   const others=list.filter(x=>x!==s);
   el.innerHTML=`<section class="band"><div class="wrap dart"><div class="dmain">${fig}<div class="prose">${s.body||`<ul class="ticks">${(s.bullets||[]).map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`}</div><div class="btns" style="margin-top:24px">${visit(s)}<a class="btn alt" href="contact">Get in touch</a></div></div><aside class="dside"><h3 class="dsideh">Other services</h3><div class="rcards">${others.map(x=>card(x).replace('class="p"','class="p rcard"')).join('')}</div><p style="margin-top:6px"><a href="services">All services</a></p></aside></div></section>${more?`<section class="band soft"><div class="wrap"><h2 style="font-size:clamp(28px,3.4vw,38px);margin-bottom:20px">More photos</h2><div class="dgal">${more}</div></div></section>`:''}`;
  }else{document.title='Services | Dr Jonathan Wei';hero('Services','What can I do for you?','');window.setCrumb&&window.setCrumb([['Portfolio','./#portfolio']],'Services & consulting');
   el.innerHTML=`<section class="band"><div class="wrap"><div class="sec-head"><h2>What can I do for you?</h2><p>${esc(SP.intro||'')}</p></div><div class="cards">${list.map(card).join('')}</div></div></section>
   <section class="band soft"><div class="wrap"><div class="sec-head"><h2>Why choose me?</h2><p>Scientific, technical or creative, you get personal attention, specialist knowledge and fresh ideas.</p></div><div class="grid hs3">${(SP.why||[]).map(w=>`<div class="p hsbox"><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join('')}</div></div></section>
   <section class="band"><div class="wrap"><div class="sec-head"><h2>How does it work?</h2><p>Every job is a project shaped around what you need. This is the usual process.</p></div><div class="hsflowc">${(SP.how||[]).map((w,i)=>`${i?'<span class="hsarr" aria-hidden="true">→</span>':''}<div class="hsstep"><b>${esc(w.title)}</b><small>${esc(w.text)}</small></div>`).join('')}</div><p style="margin-top:18px">The full <a href="terms">terms and conditions and privacy policy</a> apply to all services.</p></div></section>`}
  scrollTo(0,0)};
 render();addEventListener('hashchange',render)})();

/* location pills on photos: any element with data-loc gets a pin + place in its bottom corner */
(()=>{const pin='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.6" fill="currentColor"/></svg>';
 document.querySelectorAll('[data-loc]').forEach(el=>{const t=(el.dataset.loc||'').trim();if(!t||el.querySelector('.locpill'))return;const s=document.createElement('span');s.className='locpill sm';s.innerHTML=pin;const n=document.createElement('span');n.textContent=t;s.appendChild(n);if(getComputedStyle(el).position==='static')el.style.position='relative';el.appendChild(s)})})();
/* house style cheat sheet: both rows of cards share one height */
(()=>{const fit=()=>{const c=[...document.querySelectorAll('.hsglance>.hsbox')];if(!c.length)return;c.forEach(x=>x.style.minHeight='');const m=Math.max(...c.map(x=>x.offsetHeight));c.forEach(x=>x.style.minHeight=m+'px')};addEventListener('load',fit);addEventListener('resize',fit);setTimeout(fit,800)})();
/* tint stops at the top of the header title */
(()=>{const set=()=>document.querySelectorAll('.hero').forEach(h=>{const t=h.querySelector('h1');if(!t)return;const r=h.getBoundingClientRect(),q=t.getBoundingClientRect();if(r.height)h.style.setProperty('--tt',Math.max(0,r.bottom-q.top)+'px')});addEventListener('load',set);addEventListener('resize',set);setTimeout(set,800);setTimeout(set,2500)})();
/* phones: the Portfolio tile caption flows around the v button, which sits in the bottom-right corner of the text */
(()=>{const cards=[...document.querySelectorAll('.hub6 a.p')];if(!cards.length)return;const mq=matchMedia('(max-width:600px)');
 const lay=()=>{cards.forEach(a=>{const b=a.querySelector('.body'),p=b&&b.querySelector('p'),h=a.querySelector('.harr');if(!p||!h)return;
  let sp=p.querySelector('.hsp');
  if(!mq.matches){if(h.parentElement!==b)b.appendChild(h);sp&&sp.remove();a.classList.remove('hwrap');return}
  a.classList.add('hwrap');if(!sp){sp=document.createElement('span');sp.className='hsp';p.prepend(sp)}if(h.parentElement!==p)sp.after(h);
  sp.style.height=''});
};
 lay();let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;lay()}});/* phones resize the height when the address bar shows or hides: only a width change re-lays the tiles */document.fonts&&document.fonts.ready.then(lay);addEventListener('load',lay)})();

/* every plain panel gets its own climb as a faint topo map: sections, Get in touch, footer and the frosted menu bar. Each page starts at a different climb so neighbouring pages differ */
(()=>{const maps=['stelvio','soulor','galibier','teide','ventoux','oiz','tourmalet','coottha','alpedhuez','gavia','sacalobra','mortirolo','andermatt','zoncolan','dolomites'];
 const els=[document.querySelector('.top'),...document.querySelectorAll('.band:not(.pxband)'),document.querySelector('.foot')].filter(Boolean);
 let k=[...location.pathname].reduce((a,c)=>a+c.charCodeAt(0),0)%maps.length;
 els.forEach(el=>{el.style.setProperty('--topo',`url("images/patterns/${maps[k++%maps.length]}.svg")`)})})();

/* cookie banner: Analytics only after Accept; Accept and Decline are equally easy; the choice is remembered and can be changed from the Impressum */
(()=>{let v=null;try{v=localStorage.getItem('sjCookies')}catch(e){}
 const show=()=>{if(document.querySelector('.ckbar'))return;const b=document.createElement('div');b.className='ckbar';b.setAttribute('role','dialog');b.setAttribute('aria-label','Cookies');
  b.innerHTML='<p>Can I count your visit with Google Analytics? It uses cookies. <a href="impressum#privacy">More</a></p><div><button type="button" class="btn" data-c="no">Decline</button><button type="button" class="btn" data-c="yes">Accept</button></div>';
  b.addEventListener('click',e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(!c)return;try{localStorage.setItem('sjCookies',c)}catch(x){}if(c==='yes'&&window.sjLoadGA)sjLoadGA();if(c==='no'){document.cookie.split(';').forEach(k=>{const n=k.split('=')[0].trim();if(/^_ga/.test(n)){document.cookie=n+'=;max-age=0;path=/';document.cookie=n+'=;max-age=0;path=/;domain=.'+location.hostname.replace(/^www\./,'')}})}b.remove()});
  document.body.appendChild(b)};
 if(v!=='yes'&&v!=='no')show();
 window.sjCookieChoice=()=>{try{localStorage.removeItem('sjCookies')}catch(e){}show()};
 document.addEventListener('click',e=>{if(e.target.closest('[data-cookie-settings]')){e.preventDefault();window.sjCookieChoice()}})})();

/* article photos: tag each inline photo as portrait or landscape once it has loaded */
(()=>{const tag=i=>{const f=i.closest('.dinl');if(f&&i.naturalWidth){f.classList.toggle('port',i.naturalHeight>i.naturalWidth*1.05);f.classList.toggle('land',!(i.naturalHeight>i.naturalWidth*1.05))}};
 const run=()=>document.querySelectorAll('.dinl img').forEach(i=>i.complete?tag(i):i.addEventListener('load',()=>tag(i),{once:true}));
 document.addEventListener('sj:rendered',()=>setTimeout(run,0));run()})();

/* pages without their own trail: Home > page */
(()=>{const c=document.getElementById('dcrumb');if(!c)return;const T={modelling:[['Portfolio','./#portfolio'],['Creative media','./#creative'],['In front of the lens','collection#comp-card']],frametag:[['Portfolio','./#portfolio'],['Startups','./#startup']],kinematisch:[['Portfolio','./#portfolio'],['Startups','./#startup']]};const key=location.pathname.split('/').pop().replace(/\.html$/,'');const h=()=>{if(c.innerHTML.trim())return;if(T[key]){c.innerHTML=T[key].map(([t,u])=>`<a href="${u}">${t}</a>`).join('<span class="sep" aria-hidden="true">›</span>');return}const t=(document.querySelector('.hero h1')||{}).textContent||document.title;c.innerHTML=`<a href="./">Home</a>`};document.addEventListener('sj:rendered',h);setTimeout(h,0)})();

/* page record for pages without their own data: Page ID, revision, last updated from the page's front matter */
(()=>{const hr=document.getElementById('drec');if(!hr||!hr.hidden||!hr.dataset.pid)return;const d=hr.dataset.upd;let u='';try{u=d?new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):''}catch(e){u=d}
 hr.innerHTML=[`Page ID ${hr.dataset.pid}`,`Revision ${hr.dataset.rev||1}`,u?`Last updated ${u}`:''].filter(Boolean).map(x=>`<span>${x.replace(/[<&>]/g,'')}</span>`).join('');hr.hidden=false})();

/* homepage hero: the background slowly cross-fades to the next photo every 8 seconds; the location pill follows */
(()=>{const h=document.querySelector('.hero[data-slides]');if(!h)return;let S;try{S=JSON.parse(h.dataset.slides)}catch(e){return}
 const sc=h.querySelector('.scene');const first=sc&&sc.querySelector('img');if(!first||!S.length)return;
 const list=[{el:first,loc:h.dataset.loc||''}];
 S.forEach(x=>{const i=document.createElement('img');i.src=x.image;i.alt='';i.className='hslide';if(x.position)i.style.objectPosition=x.position;sc.appendChild(i);list.push({el:i,loc:x.location||''})});
 first.classList.add('hslide','on');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let k=0;setInterval(()=>{if(document.hidden)return;list[k].el.classList.remove('on');k=(k+1)%list.length;list[k].el.classList.add('on');
  const n=h.querySelector('.locpill span:last-child');if(n){n.style.opacity=0;setTimeout(()=>{n.textContent=list[k].loc;n.style.opacity=1},600)}},8000)})();


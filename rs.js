/* responsive images, loaded in <head> before any picture: each <img> from images/ gets 480/1200 px copies (from images/_s/sizes.json) and the browser picks the smallest sharp one */
(()=>{let man=null;try{const x=new XMLHttpRequest();x.open('GET','images/_s/sizes.json',false);x.send();if(x.status===200)man=JSON.parse(x.responseText)}catch(e){}
 if(!man)return;
 const fix=img=>{if(img.dataset.rs)return;const s=img.getAttribute('src')||'';const m=s.match(/^(?:\.\/|\/)?images\/(?!_s\/)(.+)$/);if(!m)return;img.dataset.rs=1;if(!img.closest('.hero')&&!img.hasAttribute('loading'))img.loading='lazy';const ws=man[decodeURI(m[1])];if(!ws)return;
  img.sizes=img.closest('.hero')?'100vw':'(max-width:600px) 50vw, (max-width:860px) 100vw, 40vw';
  img.srcset=ws.map(w=>`images/_s/${w}/${m[1]} ${w}w`).concat(`${s} 2400w`).join(', ');
  requestAnimationFrame(()=>{const r=img.getBoundingClientRect();if(r.width>8)img.sizes=Math.ceil(r.width)+'px'})};
 const scan=n=>{if(n.tagName==='IMG')fix(n);else if(n.querySelectorAll)n.querySelectorAll('img').forEach(fix)};
 new MutationObserver(ms=>ms.forEach(m=>{m.addedNodes.forEach(n=>n.nodeType===1&&scan(n));if(m.type==='attributes'&&m.target.tagName==='IMG'){delete m.target.dataset.rs;fix(m.target)}})).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
 document.addEventListener('DOMContentLoaded',()=>scan(document.body))})();

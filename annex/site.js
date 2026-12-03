(async () => {
/* ---- Site settings: change these in one place ---- */
const SITE = {name:"Annex",tagline:"Science & engineering · Data analytics · Quality & regulatory",email:"",bookingUrl:"",formEndpoint:"",locations:"",kvk:"",vat:"",abn:""};
/* Settings are edited in content/settings.json (Pages CMS) */
try { Object.assign(SITE, await (await fetch("content/settings.json")).json()); } catch(e) {}

/* theme: light by default, remembered per browser */
const root=document.documentElement;
let saved=null; try{saved=localStorage.getItem("theme");}catch(e){}
root.dataset.mode = (saved==="dark") ? "dark" : "light";
const THEME_BTN=`<button class="theme-btn" id="themeBtn" aria-label="Switch light or dark mode" title="Light / dark"><svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>`;

const MARK = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#418FDE"/><stop offset=".45" stop-color="#8e5cf0"/><stop offset=".75" stop-color="#ff6fae"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 23 16 8l7 15M11.6 17.5h8.8" fill="none" stroke="url(#mg)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const page = document.body.dataset.page || "";
const nav = [
  ["approach.html","How I work for you","approach"],
  ["about.html","About","about"],
];
const SVC = [
  ["engineering.html","Science & engineering","Medical device design, from idea to launch","engineering"],
  ["eng-services.html","Engineering services in detail","","eng-services",true],
  ["eng-lifecycle.html","Idea-to-launch guide","","eng-lifecycle",true],
  ["data.html","Data analytics","Modelling, imaging, physiology and performance","data"],
  ["data-services.html","Data services in detail","","data-services",true],
  ["cycling.html","Cycling & sports performance","","cycling",true],
  ["qara.html","Quality & regulatory","QMS, MDR, FDA, TGA and audits","qara"],
  ["services.html","QA/RA services in detail","","services",true],
  ["mdr.html","Regulatory guide","","mdr",true]
];
const inSvc = SVC.some(x=>x[3]===page);
const book = SITE.bookingUrl || "contact.html";

const header = document.getElementById("top");
if (header) header.outerHTML = `
<header class="top"><div class="wrap">
  <a class="brand" href="index.html" aria-label="${SITE.name} home">${MARK}<span><b>${SITE.name}</b><small>${SITE.tagline}</small></span></a>
  <nav class="nav" id="nav">
    <div class="dd">
      <button class="dd-btn${inSvc?" cur":""}" id="ddBtn" aria-expanded="false" aria-controls="ddMenu">Services <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <div class="dd-menu" id="ddMenu">
        ${SVC.map(([h,t,d,k,sub])=>`<a href="${h}" class="${sub?"sub":""}"${k===page?' aria-current="page"':''}><b>${t}</b>${d?`<small>${d}</small>`:""}</a>`).join("")}
      </div>
    </div>
    ${nav.map(([h,t,k])=>`<a href="${h}"${k===page?' aria-current="page"':''}>${t}</a>`).join("")}
    <a class="btn" href="contact.html">Contact</a>
  </nav>
  ${THEME_BTN}
  <button class="menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false" aria-controls="nav"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
</div></header>`;

const footer = document.getElementById("foot");
if (footer) footer.outerHTML = `
<footer class="foot"><div class="wrap">
  <div>
    <a class="brand" href="index.html">${MARK}<span><b>${SITE.name}</b><small>${SITE.tagline}</small></span></a>
    <p style="margin-top:18px;max-width:42ch">Medtech consulting in engineering & R&amp;D, data &amp; statistics, and quality &amp; regulatory affairs. Based in the Netherlands and Australia, working worldwide, remote or on-site.</p>
    <p>${SITE.locations}</p>
    ${SITE.taglineZh||SITE.taglineNl?`<p class="foot-tl">${SITE.taglineZh?`<span lang="zh-Hant">${SITE.taglineZh}</span>`:""}${SITE.taglineNl?`<span lang="nl">${SITE.taglineNl}</span>`:""}</p>`:""}
  </div>
  <div><h4>Services</h4><ul>
    <li><a href="engineering.html">Science &amp; engineering</a></li>
    <li><a href="data.html">Data analytics</a></li>
    <li><a href="cycling.html">Cycling &amp; sports performance</a></li>
    <li><a href="qara.html">Quality &amp; regulatory</a></li>
    <li><a href="services.html">QA/RA services in detail</a></li>
    <li><a href="mdr.html">Regulatory guide</a></li>
  </ul></div>
  <div><h4>Company</h4><ul>
    <li><a href="approach.html">How I work for you</a></li>
    <li><a href="approach.html#pricing">Pricing</a></li>
    <li><a href="approach.html#models">Fees &amp; engagement</a></li>
    <li><a href="approach.html#faq">FAQ</a></li>
    <li><a href="about.html">About</a></li>
  </ul></div>
  <div><h4>Contact</h4><ul>
    <li><a href="contact.html">Start a conversation</a></li>${SITE.linkedin?`<li><a href="${SITE.linkedin}">LinkedIn</a></li>`:""}
  </ul></div>
  <div class="legal">
    <span>© <span id="yr"></span> ${SITE.name}. ${SITE.kvk} · ${SITE.vat} · ${SITE.abn}</span>
    <span><a href="terms.html">Terms of engagement</a> · <a href="privacy.html">Privacy</a> · <a href="admin.html">Admin</a></span>
  </div>
</div></footer>`;

const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();
for (const el of document.querySelectorAll("[data-linkedin]")) { if (SITE.linkedin) el.href = SITE.linkedin; else el.hidden = true; }
for (const el of document.querySelectorAll("[data-email-btn]")) el.href = "mailto:"+SITE.email;
for (const el of document.querySelectorAll("[data-email]")) { el.textContent = SITE.email; if (el.tagName==="A") el.href = "mailto:"+SITE.email; }
for (const el of document.querySelectorAll("[data-book]")) el.href = (!SITE.bookingUrl && page==="contact") ? "#brief" : book;

const tb=document.getElementById("themeBtn");
if (tb) tb.addEventListener("click",()=>{const n=root.dataset.mode==="dark"?"light":"dark";root.dataset.mode=n;try{localStorage.setItem("theme",n);}catch(e){}});
const dd=document.getElementById("ddBtn"), ddm=document.getElementById("ddMenu");
if (dd) { dd.addEventListener("click",e=>{e.stopPropagation();const o=dd.parentElement.classList.toggle("open");dd.setAttribute("aria-expanded",o);});
  document.addEventListener("click",e=>{ if(!dd.parentElement.contains(e.target)){dd.parentElement.classList.remove("open");dd.setAttribute("aria-expanded","false");} });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"){dd.parentElement.classList.remove("open");dd.setAttribute("aria-expanded","false");} }); }
const btn = document.getElementById("menuBtn"), navEl = document.getElementById("nav");
if (btn) btn.addEventListener("click", () => { const o = navEl.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });

/* reveal on scroll + stacked-table labels; pages call window.siteEnhance() after rendering content */
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin:"0px 0px -8% 0px"}) : null;

/* gradient line icons: <i data-ic="name"></i> anywhere on a page */
const IC={"idea": "<path d=\"M9 18h6M10 21h4\"/><path d=\"M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z\"/>", "list": "<path d=\"M9 6h11M9 12h11M9 18h11\"/><circle cx=\"4.5\" cy=\"6\" r=\"1\"/><circle cx=\"4.5\" cy=\"12\" r=\"1\"/><circle cx=\"4.5\" cy=\"18\" r=\"1\"/>", "cube": "<path d=\"M12 2.5 20.5 7v10L12 21.5 3.5 17V7z\"/><path d=\"M3.5 7 12 11.5 20.5 7M12 11.5v10\"/>", "printer": "<path d=\"M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z\"/>", "gauge": "<path d=\"M4.5 17a8.5 8.5 0 1 1 15 0\"/><path d=\"M12 14l4-5\"/><circle cx=\"12\" cy=\"14\" r=\"1.3\"/>", "scan": "<path d=\"M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8M12 8v8\"/>", "steth": "<path d=\"M6 3v6a5 5 0 0 0 10 0V3\"/><path d=\"M11 14v1.5a4.5 4.5 0 0 0 9 0V13\"/><circle cx=\"20\" cy=\"11\" r=\"2\"/>", "factory": "<path d=\"M3 21V10l6 4V10l6 4V6h6v15z M7 17h2M12 17h2M17 17h2\"/>", "calendar": "<path d=\"M4 6h16v15H4z M4 10h16 M8 3v5M16 3v5\"/>", "rocket": "<path d=\"M12 15l-3-3c1.5-5 5-8.5 11-9-.5 6-4 9.5-8 12z\"/><path d=\"M9 12H5.5l2-4H11M12 15v3.5l4-2V13\"/><circle cx=\"15\" cy=\"9\" r=\"1.3\"/><path d=\"M6 16c-1.2.8-2 2.6-2 4 1.4 0 3.2-.8 4-2\"/>", "pen": "<path d=\"M4 20l4-1 11-11-3-3L5 16zM14 6l3 3\"/>", "brain": "<circle cx=\"5\" cy=\"12\" r=\"2\"/><circle cx=\"12\" cy=\"5\" r=\"2\"/><circle cx=\"12\" cy=\"19\" r=\"2\"/><circle cx=\"19\" cy=\"12\" r=\"2\"/><path d=\"M6.5 10.5l4-4M13.5 6.5l4 4M17.5 13.5l-4 4M10.5 17.5l-4-4M7 12h10\"/>", "pulse": "<path d=\"M2 12h4l2-5 4 10 2-5h8\"/>", "image": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 16l5-5 4 4 3-3 6 6\"/><circle cx=\"15.5\" cy=\"9\" r=\"1.3\"/>", "joint": "<circle cx=\"13\" cy=\"4\" r=\"2\"/><path d=\"M13 7l-2 6 3.5 3v5M11 13l-3.5 2.5V21M12.5 8.5 16 11l2.5-1M12.5 8.5 9 10l-1 3\"/>", "bike": "<circle cx=\"6\" cy=\"17\" r=\"3.5\"/><circle cx=\"18\" cy=\"17\" r=\"3.5\"/><path d=\"M6 17 10 9l2 8H6M10 9h6l-4 8M16 9l2 8M16 9l-1-3h2.5M8.5 8h3\"/>", "moon": "<path d=\"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z\"/>", "users": "<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6\"/><circle cx=\"17\" cy=\"9\" r=\"2.5\"/><path d=\"M17.5 14c2.4.3 4 2.2 4 5\"/>", "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7\"/>", "chart": "<path d=\"M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3\"/>", "db": "<ellipse cx=\"12\" cy=\"5.5\" rx=\"7.5\" ry=\"2.5\"/><path d=\"M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5\"/>", "dna": "<path d=\"M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9M9 6.5h6M9 17.5h6\"/>", "shield": "<path d=\"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4\"/>", "pill": "<rect x=\"2.6\" y=\"8.5\" width=\"18.8\" height=\"7\" rx=\"3.5\" transform=\"rotate(-45 12 12)\"/><path d=\"M8.5 8.5l7 7\"/>", "bone": "<path d=\"M17 10c.7-.7 1.8-.6 2.5-1.5a2.1 2.1 0 0 0-3-3c-.4-.4-.3-1.2-.9-1.7a2.1 2.1 0 0 0-3 3c-.5.6-.2 1.6-.9 2.3L7.3 13.6c-.7.7-1.7.4-2.3.9a2.1 2.1 0 0 0 3 3c.5.6.3 1.4.9 1.8a2.1 2.1 0 0 0 3-3c-.8-.8-.6-1.9.1-2.6z\"/>", "watch": "<rect x=\"6\" y=\"6\" width=\"12\" height=\"12\" rx=\"3\"/><path d=\"M9 6l1-3h4l1 3M9 18l1 3h4l1-3M9 12h1.5l1-2 1.5 4 1-2H15\"/>", "tool": "<path d=\"M14.7 6.3a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3l8.7-8.7a4 4 0 0 1-2-2z\"/>", "flask": "<path d=\"M9 3h6M10 3v6L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-10V3\"/>", "road": "<path d=\"M8 3 4 21M16 3l4 18M12 5v2M12 11v2M12 17v2\"/>", "helmet": "<path d=\"M3 15a9 9 0 0 1 18 0z\"/><path d=\"M8 9.5l2 5.5M14 8l1 7\"/><path d=\"M5 15v2h14v-2\"/>", "globe": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18\"/>", "briefcase": "<path d=\"M3 7h18v13H3z M8 7V4h8v3 M3 12h18\"/>", "target": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>", "route": "<circle cx=\"6\" cy=\"19\" r=\"2\"/><circle cx=\"18\" cy=\"5\" r=\"2\"/><path d=\"M6 17V9a3 3 0 0 1 6 0v6a3 3 0 0 0 6 0V7\"/>", "wind": "<path d=\"M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8\"/>", "chat": "<path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9.5h8M8 12.5h5\"/>", "lock": "<rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V8a4 4 0 0 1 8 0v3\"/>", "pin": "<path d=\"M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z\"/><circle cx=\"12\" cy=\"9\" r=\"2.5\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>", "euro": "<path d=\"M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9\"/>", "doc": "<path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4M9 12h6M9 16h6\"/>", "check": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12.5l2.5 2.5L16 9.5\"/>", "handshake": "<path d=\"M3 12l4-4 4 2 3-2 7 5-4 4-3-2-2 2-3-2z\"/><path d=\"M11 10l3 3\"/>"};
const IDEFS="<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs><linearGradient id=\"ig\" gradientUnits=\"userSpaceOnUse\" x1=\"2\" y1=\"2\" x2=\"22\" y2=\"22\"><stop offset=\"0\" stop-color=\"#418FDE\"/><stop offset=\".45\" stop-color=\"#8e5cf0\"/><stop offset=\".75\" stop-color=\"#ff6fae\"/><stop offset=\"1\" stop-color=\"#FF8A3D\"/></linearGradient></defs></svg>";
function icons(){
  const els=document.querySelectorAll("i[data-ic]"); if(!els.length) return;
  if(!document.getElementById("ig")) document.body.insertAdjacentHTML("afterbegin",IDEFS);
  for(const el of els){ const n=el.dataset.ic, c=el.dataset.size==="big"?"ic big":el.dataset.size==="sm"?"ic sm":"ic";
    el.outerHTML=`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="url(#ig)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||IC.target}</svg>`; }
}
function enhance(){
  icons();
  for (const el of document.querySelectorAll(".reveal:not(.seen)")) { el.classList.add("seen"); io ? io.observe(el) : el.classList.add("in"); }
  for (const c of document.querySelectorAll(".stack td:not([data-l])")) { let i=0,p=c; while(p=p.previousElementSibling) i+=p.colSpan; c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""; }
  for (const el of document.querySelectorAll("[data-book]")) el.href = (!SITE.bookingUrl && page==="contact") ? "#brief" : book;
}
window.siteEnhance = enhance; enhance();
window.dispatchEvent(new Event("site-ready"));

/* contact form */
const form = document.getElementById("brief");
if (form) {
  const pre = location.hash.slice(1);
  if (pre) { const o = form.querySelector(`select[name="area"] option[value="${pre}"]`); if (o) o.selected = true; }
  const done = document.getElementById("done"), out = document.getElementById("summary");
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const lines=[], seen=new Set();
    for (const el of form.querySelectorAll("input[name],select[name],textarea[name]")) {
      const n=el.name; if (seen.has(n) || n==="consent" || n==="message") continue; seen.add(n);
      const lab=(el.closest("fieldset")?.querySelector("legend")||el.closest("label"))?.childNodes[0]?.textContent.trim()||n;
      let v;
      if (el.type==="checkbox") v=[...form.querySelectorAll(`input[name="${n}"]:checked`)].map(x=>x.parentElement.textContent.trim()).join(", ");
      else if (el.type==="radio") v=form.querySelector(`input[name="${n}"]:checked`)?.parentElement.textContent.trim()||"";
      else v=d.get(n);
      lines.push(`${lab}: ${(el.tagName==="SELECT"?el.selectedOptions[0]?.textContent:v)||"-"}`);
    }
    const body = lines.join("\n") + "\n\n" + (d.get("message")||"");
    let sent = false;
    if (SITE.formEndpoint) {
      try { const r = await fetch(SITE.formEndpoint, {method:"POST", headers:{"Accept":"application/json"}, body:d}); sent = r.ok; } catch(e) {}
    }
    out.textContent = body;
    document.getElementById("doneTitle").textContent = sent ? "Thanks, your message has been received." : "Your message is ready to send.";
    document.getElementById("doneText").innerHTML = sent
      ? "You'll get a reply within one business day, usually with two or three times for a short call."
      : `Your email app should open with this message filled in. If it doesn't, copy the text below and send it to <a href="mailto:${SITE.email}">${SITE.email}</a>.`;
    form.hidden = true; done.classList.add("show"); done.scrollIntoView({behavior:"smooth", block:"start"});
    if (!sent) { try { location.href = `mailto:${SITE.email}?subject=${encodeURIComponent((form.dataset.subject||"Enquiry")+": "+(d.get("company")||d.get("name")))}&body=${encodeURIComponent(body)}`; } catch(e) {} }
  });
  const copy = document.getElementById("copyBrief");
  if (copy) copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(out.textContent); copy.textContent = "Copied"; } catch(e) { copy.textContent = "Select the text and copy it"; } });
  const again = document.getElementById("again");
  if (again) again.addEventListener("click", () => { form.hidden = false; done.classList.remove("show"); });
}



})();

/* hero parallax (off for reduced motion) */
(() => {
  const h = document.querySelector(".hero.banner, .phead.banner"); if (!h) return;
  const p = document.createElement("div"); p.className = "plx"; p.setAttribute("aria-hidden", "true"); h.prepend(p);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let t = false;
  const run = () => { const y = Math.min(scrollY, h.offsetHeight); p.style.transform = `translate3d(0,${y * 0.35}px,0)`; t = false; };
  addEventListener("scroll", () => { if (!t) { t = true; requestAnimationFrame(run); } }, { passive: true }); run();
})();

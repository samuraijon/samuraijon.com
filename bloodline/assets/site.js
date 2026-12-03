{
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem('fx-theme'); } catch (e) {}
  if (saved && !root.dataset.theme) root.dataset.theme = saved;
  const btn = document.querySelector('.tbtn');
  if (btn) btn.addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('fx-theme', root.dataset.theme); } catch (e) {}
  });
  for (const f of document.querySelectorAll('form.f')) {
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const out = f.parentElement.querySelector('.sent');
      const lines = [...new FormData(f)].filter(([k, v]) => v).map(([k, v]) => k + ': ' + v).join('\n');
      if (out) {
        out.classList.add('on');
        const pre = out.querySelector('pre');
        if (pre) pre.textContent = lines;
        out.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }
  for (const b of document.querySelectorAll('[data-copy]')) {
    b.addEventListener('click', async () => {
      const t = document.querySelector(b.dataset.copy);
      try { await navigator.clipboard.writeText(t.textContent); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Select and copy the text'; }
    });
  }
  new MutationObserver(() => {
    for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
      let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan;
      c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || '';
    }
  }).observe(document, { childList: true, subtree: true });
}

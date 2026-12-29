// WalkIn landing page script (kept in a file so the CSP can stay script-src 'self')
{
 const base = 'https://m.me/1556060167580705?text=';  // Messenger only since 2026-12-29: the old WhatsApp number now belongs to another business
 // a paid ad links to ?ref=<code>; the code rides in the Messenger message, so each lead shows which ad brought it
 const ref = (new URLSearchParams(location.search).get('ref') || '').toUpperCase();
 const code = /^[A-Z0-9]{1,6}$/.test(ref) ? ref : '';
 const def = code ? 'היי, הגעתי מהמודעה של WalkIn ואשמח לשמוע על סרטון סיור לנכס' : 'היי, ראיתי את WalkIn ואשמח לשמוע על סרטון סיור לנכס';
 for (const a of document.querySelectorAll('a.wa')) a.href = base + encodeURIComponent((a.dataset.msg || def) + (code ? ` (${code})` : ''));

 const vids = [...document.querySelectorAll('.phone video')];
 const viewer = document.getElementById('viewer'), big = document.getElementById('big'), closeBtn = document.getElementById('close');
 const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const held = new WeakSet();
 // WCAG 2.2.2: one button pauses every autoplaying video; reduced motion starts paused
 let stopped = reduce;
 const play = (v) => { if (stopped && v !== big) return; const p = v.play(); if (p) p.catch(() => {}); };
 const onScreen = (x) => { const r = x.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
 const pauseBtn = document.getElementById('pauseAll');
 const showPause = () => {
  pauseBtn.setAttribute('aria-pressed', String(stopped));
  document.getElementById('pauseTxt').textContent = stopped ? 'הפעלת הסרטונים' : 'עצירת הסרטונים';
  document.getElementById('pauseIco').setAttribute('d', stopped ? 'M4 2l10 6-10 6z' : 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z');
 };
 pauseBtn.addEventListener('click', () => {
  stopped = !stopped;
  showPause();
  vids.forEach((v) => { if (stopped) v.pause(); else if (!held.has(v) && onScreen(v)) { v.preload = 'auto'; play(v); } });
 });
 showPause();
 if ('IntersectionObserver' in window) {
  const watch = new IntersectionObserver((es) => {
   for (const e of es) {
    const v = e.target;
    if (e.isIntersecting && !held.has(v)) play(v); else if (!e.isIntersecting) v.pause();
   }
  }, {threshold: 0.55});
  vids.forEach((v) => watch.observe(v));
 }
 if (reduce) vids.forEach((v) => { v.preload = 'metadata'; });

 // fullscreen viewer: the full-resolution copy at 9:16, with controls
 const open = (v) => {
  big.src = v.dataset.hd || v.currentSrc || v.src;
  big.poster = v.poster;
  big.setAttribute('aria-label', v.getAttribute('aria-label') || '');
  vids.forEach((x) => { held.add(x); x.pause(); });
  if (viewer.showModal) viewer.showModal(); else viewer.setAttribute('open', '');
  closeBtn.focus();
  play(big);
 };
 const shut = () => { big.pause(); big.removeAttribute('src'); big.load(); if (viewer.open) viewer.close(); };
 viewer.addEventListener('close', () => {
  big.pause();
  vids.forEach((x) => {
   held.delete(x);
   if (onScreen(x)) play(x);
  });
 });
 viewer.addEventListener('click', (e) => { if (e.target === viewer) shut(); });
 closeBtn.addEventListener('click', shut);
 vids.forEach((v) => {
  v.addEventListener('click', () => open(v));
  v.parentElement.querySelector('.full').addEventListener('click', () => open(v));
 });

 const reel = document.getElementById('reel');
 const items = [...reel.children];
 const current = () => {
  const r = reel.getBoundingClientRect(), mid = r.left + r.width / 2;
  let best = 0, d = Infinity;
  items.forEach((it, i) => { const b = it.getBoundingClientRect(); const x = Math.abs(b.left + b.width / 2 - mid); if (x < d) { d = x; best = i; } });
  return best;
 };
 // scroll the reel only (scrollIntoView would also move the page)
 const centre = (i, behavior) => {
  const r = reel.getBoundingClientRect(), b = items[i].getBoundingClientRect();
  const dx = (b.left + b.width / 2) - (r.left + r.width / 2), from = reel.scrollLeft;
  reel.scrollBy({left: dx, behavior});
  // a smooth scroll that never started (throttled tab, old browser): jump there
  if (behavior === 'smooth' && Math.abs(dx) > 2) setTimeout(() => { if (Math.abs(reel.scrollLeft - from) < 1) reel.scrollBy({left: dx}); }, 450);
 };
 const go = (step) => centre(Math.max(0, Math.min(items.length - 1, current() + step)), reduce ? 'auto' : 'smooth');
 // the user's choice (2026-12-07): › brings in the video on the left, ‹ the one on the right; › sits on the left, ‹ on the right
 document.getElementById('toRight').addEventListener('click', () => go(1));
 document.getElementById('toLeft').addEventListener('click', () => go(-1));
 reel.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
 });
 if (matchMedia('(max-width:900px)').matches) requestAnimationFrame(() => centre(1, 'auto'));
}

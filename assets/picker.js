/* MOCKUP ONLY: package picker for Elisha's three packages. Shows at the plain URL (?nooptions hides).
   Copy to sites/<slug>/assets/picker.js, fill NAME + PKGS, load it from p1–p3.html with <script src="assets/picker.js" defer>.
   Strip this file when the person takes the site and a package is locked. */
(() => {
  const NAME = 'Elisha Mayor';
  const PKGS = [
    ['1', 'Leading Lady', 'noir thriller · a blade of hard light finds her on load · black, bone and blood red'],
    ['2', 'Monsoon', 'the romantic lead · soft focus pulls sharp in golden light · love stories behind rain-streaked glass'],
    ['3', 'Miniature', 'the dancer · a Punjab Hills miniature in lapis and gold leaf · a lamp crosses the gilding · phulkari'],
    ['4', 'Three looks, one switch', 'all three on one site · a switch under the hero (it rides up into the menu) swaps every photo, reel and colour'],
    ['5', 'Three acts', 'one site that changes as you scroll · leading lady → romantic lead → dancer, each act with its own photos'],
  ];  if (/[?&]nooptions/.test(location.search)) return;
  const cur = (location.pathname.match(/p([1-5])\.html$/) || [, '1'])[1];
  const css = document.createElement('style');
  css.textContent = `
  .pk{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:9999;width:262px;background:#fff;color:#16171a;border-radius:12px;
      box-shadow:0 18px 50px rgba(0,0,0,.35);font:500 13px/1.3 system-ui,-apple-system,sans-serif;overflow:hidden}
  .pk h6{margin:0;padding:11px 14px;font:700 11px system-ui;letter-spacing:.12em;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;background:#16171a;color:#fff;cursor:pointer}
  .pk p{margin:0;padding:8px 14px;font-size:11px;color:#666;background:#faf8f5}
  .pk a{display:block;padding:10px 14px;text-decoration:none;color:inherit;border-top:1px solid #eee}
  .pk a b{display:block;font-size:14px}.pk a span{color:#777;font-size:12px}
  .pk a.on{background:#f6efe6;box-shadow:inset 3px 0 #a4804c}.pk a:hover{background:#f6f6f6}
  .pk.min a,.pk.min p{display:none}
  @media (max-width:700px){.pk{width:auto;left:12px;right:12px}}`;
  document.head.append(css);
  const el = document.createElement('div'); el.className = 'pk';
  el.innerHTML = `<h6>Pick a look <span>&#9662;</span></h6>`
    + `<p>Five packages for ${NAME} · pick one</p>`
    + PKGS.map(([n, t, s]) => `<a href="p${n}.html" class="${n === cur ? 'on' : ''}"><b>Package ${n} · ${t}</b><span>${s}</span></a>`).join('');
  if (innerWidth < 700) el.classList.add('min');
  el.querySelector('h6').addEventListener('click', () => el.classList.toggle('min'));
  document.body.append(el);
})();

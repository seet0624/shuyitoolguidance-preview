// offscreen-pause.js — pause decorative looping animations while they are scrolled out of view.
// Each running loop keeps the browser repainting every frame, which drains phones even when nothing is visible.
(function () {
  if (!('IntersectionObserver' in window)) return;
  var SEL = '.step-sketch, .footer-pan, .footer-seam, .flagship-bg, .bn-rule, .ce-silk, .ce-mist';
  var seen = new WeakSet(), queued = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('is-offscreen', !e.isIntersecting); });
  });
  function scan() {
    queued = false;
    document.querySelectorAll(SEL).forEach(function (el) {
      if (!seen.has(el)) { seen.add(el); io.observe(el); }
    });
  }
  // The app renders pages on navigation, so watch for new ones; batch to one scan per frame.
  new MutationObserver(function () { if (!queued) { queued = true; requestAnimationFrame(scan); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();

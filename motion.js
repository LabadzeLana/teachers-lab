/* Scroll-reveal fallback for browsers without CSS scroll timelines (Safari, Firefox).
   Load once, at the end of <body> or as a deferred module.
   If the cards are rendered by a framework (React, Vue…), call window.glRevealScan()
   after each re-render (e.g. after a filter or view change). */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var native = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (reduce || native || !('IntersectionObserver' in window)) {
    window.glRevealScan = function () {};
    return;
  }
  document.documentElement.classList.add('js-reveal');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  window.glRevealScan = function () {
    document.querySelectorAll('.reveal:not(.is-visible)').forEach(function (el) { io.observe(el); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.glRevealScan);
  else window.glRevealScan();
})();

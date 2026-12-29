/* Premium animations (2026-12-29): scroll reveal, hero stagger, image zoom.
   Transform/opacity only; respects prefers-reduced-motion; content stays
   visible if this file fails to load (head script removes the gate class). */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("premium-anim");
  window.__premiumAnimReady = true;

  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("premium-in"); io.unobserve(e.target); }
    });
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" }) : null;

  // Hero entrance stagger on the first section.
  var first = document.querySelector("main section");
  if (first) {
    var items = Array.prototype.slice.call(first.querySelectorAll("h1, h2, p, .cta-row, .chips, figure, img"))
      .filter(function (el) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        var p = el.parentElement;
        while (p && p !== first) { if (p.hasAttribute("data-premium-hero")) return false; p = p.parentElement; }
        return true;
      }).slice(0, 7);
    items.forEach(function (el, i) {
      el.setAttribute("data-premium-hero", (el.tagName === "IMG" || el.tagName === "FIGURE") ? "fade" : "");
      el.style.setProperty("--premium-delay", (i * 90) + "ms");
    });
    requestAnimationFrame(function () { first.classList.add("premium-in"); });
  }

  document.querySelectorAll("main section, footer").forEach(function (el) {
    if (el.tagName === "FOOTER") el.setAttribute("data-premium-reveal", "");
    if (el.classList.contains("premium-in")) return;
    var r = el.getBoundingClientRect();
    if (r.bottom < 0 || (r.top < window.innerHeight * 0.92 && r.bottom > 0)) { el.classList.add("premium-in"); return; }
    if (io) io.observe(el); else el.classList.add("premium-in");
  });

  // Gentle image zoom only where a clipping ancestor contains it.
  document.querySelectorAll("main img").forEach(function (img) {
    var r = img.getBoundingClientRect();
    if (r.width < 200 || r.height < 140) return;
    var p = img.parentElement, clipped = false;
    for (var d = 0; p && d < 3; d++, p = p.parentElement) {
      var s = getComputedStyle(p);
      if (s.overflow === "hidden" || s.overflowX === "hidden") { clipped = true; break; }
    }
    if (clipped) img.setAttribute("data-premium-zoom", "");
  });
})();

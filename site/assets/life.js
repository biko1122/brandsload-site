// Brandsload "life": the 3D headline follows the pointer (and sways by itself), cards tilt a little.
(function () {
  var d = document, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  var h = d.querySelector(".hero-grid h1"), hero = h && h.closest(".hero");
  if (h && hero) {
    var tx = 0, ty = 0, cx = 0, cy = 0, inside = false, last = 0, vis = true, raf = 0, t0 = performance.now();
    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; inside = true;
    });
    hero.addEventListener("pointerleave", function () { inside = false; });
    var step = function (now) {
      raf = 0; if (!vis || d.hidden) return;
      var t = (now - t0) / 1000;
      var gx = inside ? tx : Math.sin(t * .45) * .22, gy = inside ? ty : Math.cos(t * .35) * .12;
      cx += (gx - cx) * .08; cy += (gy - cy) * .08;
      var rtl = d.documentElement.dir === "rtl";
      h.style.setProperty("--ry", (cx * 14).toFixed(2) + "deg");
      h.style.setProperty("--rx", (-cy * 10).toFixed(2) + "deg");
      h.style.setProperty("--ex", (0.55 - cx * 1.5).toFixed(2) + "px");
      h.style.setProperty("--ey", (0.8 - cy * 1.1).toFixed(2) + "px");
      raf = requestAnimationFrame(step);
    };
    var go = function () { if (!raf && vis) raf = requestAnimationFrame(step); };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { vis = en[en.length - 1].isIntersecting; go(); }).observe(hero);
    d.addEventListener("visibilitychange", go);
    setTimeout(go, 900);
  }
  if (!coarse) {
    d.querySelectorAll(".svc,.work").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty("--ty", (x * 7).toFixed(2) + "deg"); c.style.setProperty("--tx", (-y * 7).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", function () { c.style.setProperty("--tx", "0deg"); c.style.setProperty("--ty", "0deg"); });
    });
  }
})();

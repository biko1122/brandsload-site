// Smooth scrolling (Lenis) for pointer devices. Skipped for touch screens and reduced motion.
(function () {
  var w = window;
  if (!w.Lenis || !w.matchMedia) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;
  try {
    w.__lenis = new w.Lenis({
      autoRaf: true, anchors: true, lerp: 0.12,
      prevent: function (node) { return !!(node.closest && node.closest(".demo-stage,.nav.open,.dd-menu,.cookie")); }
    });
  } catch (e) {}
})();

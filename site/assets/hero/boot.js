// Loads the 3D hero only when it will not compete with the first paint:
// on the first visitor interaction (move, touch, scroll, key), or after a delay if the visitor just reads.
// Small or low-power devices wait longer; the static poster is shown meanwhile.
(function () {
  if (!document.querySelector("[data-hero3d]")) return;
  var me = document.currentScript, q = me && me.src.indexOf("?") > -1 ? me.src.slice(me.src.indexOf("?")) : "";
  var c = navigator.connection; if (c && c.saveData) return; // data saver: keep the static poster
  var low = (window.matchMedia && matchMedia("(max-width:900px)").matches) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  var done = false, ev = ["pointerdown", "pointermove", "touchstart", "wheel", "keydown", "scroll"];
  var go = function () {
    if (done) return; done = true;
    ev.forEach(function (n) { window.removeEventListener(n, go); });
    (window.requestIdleCallback || function (f) { setTimeout(f, 50); })(function () { import("./hero.js" + q); }, { timeout: 1500 });
  };
  var arm = function () {
    ev.forEach(function (n) { window.addEventListener(n, go, { passive: true, once: true }); });
    setTimeout(go, low ? 12000 : 6000);
  };
  if (document.readyState === "complete") arm(); else window.addEventListener("load", arm, { once: true });
})();

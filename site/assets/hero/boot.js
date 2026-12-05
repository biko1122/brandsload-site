// Loads the 3D hero only after the page has finished loading and the browser is idle,
// so the Three.js download and WebGL setup never compete with the first paint.
(function () {
  if (!document.querySelector("[data-hero3d]")) return;
  var c = navigator.connection; if (c && c.saveData) return; // data saver: keep the static poster
  var load = function () { import("./hero.js"); };
  var idle = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 400); })(load, { timeout: 3000 }); };
  if (document.readyState === "complete") idle(); else window.addEventListener("load", idle, { once: true });
})();

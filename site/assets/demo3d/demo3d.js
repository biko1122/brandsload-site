// Brandsload homepage demo scenes (Three.js r180, procedural, no network).
// mount("chat"|"video"|"flow", hostDiv, opts) -> Promise<{dispose()}>
const SCENES = { chat: "./chat.js", video: "./video.js", flow: "./flow.js" };

export async function mount(kind, host, opts) {
  const none = { dispose() {} };
  opts = opts || {};
  if (!host || !SCENES[kind]) return none;
  let ctx = null;
  try {
    const mod = await import(SCENES[kind] + new URL(import.meta.url).search);
    if (!host.isConnected) return none;
    ctx = await mod.build(host, opts);
    if (!ctx) return none;
    if (!host.isConnected) { ctx.dispose(); return none; }
    ctx.start();
    return { dispose: () => ctx.dispose() };
  } catch (e) {
    if (ctx && ctx.dispose) { try { ctx.dispose(); } catch (x) { /* ignore */ } }
    return none;
  }
}

// One promise per emitted screen chunk, not per pose. The two bar maps,
// for example, both select exports from the very same script.
export function screenRequests(onFailure = () => {}) {
  // Only the opening plan and its selected pose can report a Title stall.
  // Let a single rejected import recover quietly on its next URL.
  const titleWait = name => {
    if (/^\.\/(?:map_title-|layouts-\w+-title-)/.test(name)) {
      globalThis.dispatchEvent?.(new Event('dusk-title-wait'));
    }
  };
  const chunks = new Map();
  const waiting = new Set();
  let interrupted = new Set();
  const screen = (name, reload) => {
    if (chunks.has(name)) return chunks.get(name);
    let next = 0, held;
    const request = first => {
      if (held) return held;
      let timer, lost, retry;
      const loading = new Promise((resolve, reject) => {
        lost = () => reject(new Error('Screen did not load: ' + name));
        globalThis.addEventListener?.('offline', lost, { once: true });
        const start = () => {
          const attempt = next++;
          const answer = attempt ? reload(attempt) : first();
          // The first good answer wins. A late failure from an abandoned
          // URL must not cancel the replacement or undo a recovered screen.
          answer.then(resolve, error => { if (attempt === next - 1) reject(error); });
        };
        // A native import cannot be aborted. Go around a silent module-map
        // entry once, then give control to the existing Back / Try Again UI.
        retry = () => {
          if (!waiting.delete(retry)) return;
          clearTimeout(timer);
          timer = setTimeout(lost, 18_000);
          start();
        };
        waiting.add(retry);
        timer = setTimeout(() => { titleWait(name); retry(); }, 12_000);
        start();
      });
      held = loading.finally(() => {
        waiting.delete(retry);
        interrupted.delete(retry);
        clearTimeout(timer);
        globalThis.removeEventListener?.('offline', lost);
      }).catch(error => {
        held = undefined;
        if (next > 1) titleWait(name);
        // A replacement URL still points to the old build. Check the entry
        // independently; do not hold up Back / Try Again on that request.
        onFailure();
        throw error;
      });
      return held;
    };
    chunks.set(name, request);
    return request;
  };
  // Back alone spends no request. On the next launch, bring forward the
  // single retry only for imports still waiting from the abandoned ride.
  screen.ride = action => {
    if (action === 'back') interrupted = new Set(waiting);
    else if (action === 'start') {
      for (const retry of interrupted) retry();
      interrupted.clear();
    }
  };
  return screen;
}

// One promise per emitted screen chunk, not per pose. The two bar maps,
// for example, both select exports from the very same script.
export function screenRequests(onFailure = () => {}) {
  const chunks = new Map();
  return (name, reload) => {
    if (chunks.has(name)) return chunks.get(name);
    let next = 0, held;
    const request = first => {
      if (held) return held;
      let timer, lost;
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
        timer = setTimeout(() => {
          timer = setTimeout(lost, 18_000);
          start();
        }, 12_000);
        start();
      });
      held = loading.finally(() => {
        clearTimeout(timer);
        globalThis.removeEventListener?.('offline', lost);
      }).catch(error => {
        held = undefined;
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
}

// One promise per emitted screen chunk, not per pose. The two bar maps,
// for example, both select exports from the very same script.
export function screenRequests(onFailure = () => {}) {
  // Only the opening plan and its selected pose can report a Title stall.
  // Let a single rejected import recover quietly on its next URL.
  const title = /^\.\/(?:map_title-|layouts-\w+-title-)/;
  const titleWait = name => {
    if (title.test(name)) {
      globalThis.dispatchEvent?.(new Event('dusk-title-wait'));
    }
  };
  const chunks = new Map();
  const waiting = new Map();
  let interrupted = new Set();
  const screen = (name, reload) => {
    if (chunks.has(name)) return chunks.get(name);
    let next = 0, held;
    const request = first => {
      if (held) return held;
      const opening = next === 0 && title.test(name) && globalThis.document?.getElementById('boot');
      let race = !!opening;
      let timer, lost, retry;
      const loading = new Promise((resolve, reject) => {
        lost = () => reject(new Error('Screen did not load: ' + name));
        globalThis.addEventListener?.('offline', lost, { once: true });
        let pending = 0;
        const start = () => {
          const attempt = next++;
          const answer = attempt ? reload(attempt) : first();
          // The first good answer wins. A late failure from an abandoned
          // URL must not cancel the replacement or undo a recovered screen.
          pending++;
          answer.then(resolve, error => {
            // Even a failed alternate can still be rescued by the original.
            if (race ? --pending === 0 : attempt === next - 1) reject(error);
          });
        };
        // A native import cannot be aborted. Go around a silent module-map
        // entry once, then give control to the existing Back / Try Again UI.
        retry = (demand = false) => {
          if (!waiting.delete(retry)) return;
          race ||= demand;
          clearTimeout(timer);
          // Race the small opening plan early, without bringing the visible
          // offer or final timeout forward. Only one timer is live at a time.
          if (opening) timer = setTimeout(() => {
            titleWait(name);
            timer = setTimeout(lost, 18_000);
          }, 9_000);
          else timer = setTimeout(lost, 18_000);
          start();
        };
        waiting.set(retry, next === 0 ? name : null);
        timer = opening ? setTimeout(retry, 3_000)
          : setTimeout(() => { titleWait(name); retry(); }, 12_000);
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
  // The map and its selected layout load in series. Spend at most one
  // alternate on the actual outstanding chunk, never on another pose.
  screen.demand = (id, family, pct, moment) => {
    const map = './map_' + id + '-';
    const layout = './layouts-' + family + (pct === 100 ? '' : '_t' + pct) + '-' + id + '-';
    // Match layoutScript's device twins as well as its unsuffixed poses.
    const device = /^.+_(keys|pad)(?:_not_approved)?$/.exec(moment)?.[1];
    for (const [retry, name] of waiting) {
      if (!name) continue;
      if (!name.startsWith(map)) {
        if (!name.startsWith(layout)) continue;
        if (/^(keys|pad)-/.exec(name.slice(layout.length))?.[1] !== device) continue;
      }
      retry(true);
      return;
    }
  };
  // Back alone spends no request. On the next launch, bring forward the
  // single retry only for imports still waiting from the abandoned ride.
  screen.ride = action => {
    if (action === 'back') interrupted = new Set(waiting.keys());
    else if (action === 'start') {
      for (const retry of interrupted) retry();
      interrupted.clear();
    }
  };
  return screen;
}

// The dev page's hook after the app's boot. Since T29 the app itself calls the world's door at boot
// (`install()` of src/world/index.ts through src/app/world.ts, kit/REQUESTS.md R8), and the door names the
// marks' painters each time: a line a dev page names BEFORE the app's module is named over by the door. What
// a dev page changes of the register it therefore changes here, once the game stands: the page's entry
// (src/app/main.ts) puts the game on `window.game` right after it is made, and the door was called in its
// making. No clock is asked: the hook is the setting of that one name.
const waiting: (() => void)[] = [];

/** Run `then` once the app has made its game (and so has called the world's door). */
export function afterBoot(then: () => void): void {
  const page = window as unknown as { game?: unknown };
  if (page.game !== undefined) { then(); return; }
  waiting.push(then);
  if (waiting.length > 1) return;
  Object.defineProperty(window, 'game', {
    configurable: true,
    enumerable: true,
    get: () => undefined,
    set(value: unknown) {
      Object.defineProperty(window, 'game', { configurable: true, enumerable: true, writable: true, value });
      for (const each of waiting.splice(0)) each();
    },
  });
}

// The stand-ins of a browser the tests of the save's trouble share (tests/app/trouble.test.ts,
// tests/app/no-dead-control.test.ts): a store that refuses, and the locks and the channel of one browser as
// its pages see them, the parts src/app/save/claim.ts names WebLocks and WebChannel (as
// tests/app/save/tabs.test.ts makes them). No number of the game is typed here.
import { memoryDoor, webClaim, webLine } from '../../src/app/save/index';
import type { SaveDoor, TabLine, WebChannel, WebLocks, WriterClaim } from '../../src/app/save/index';

/** A store that refuses while `shut`: every ask is answered with a fault, as a browser with storage blocked answers. */
export function shutDoor(map: Map<string, string>): { door: SaveDoor; shut: boolean } {
  const inner = memoryDoor(map);
  const box = { shut: true, door: null as unknown as SaveDoor };
  const through = <A extends unknown[], R>(ask: (...args: A) => Promise<R>) => (...args: A): Promise<R> => (box.shut ? Promise.reject(new Error('storage is blocked')) : ask(...args));
  box.door = { read: through((key: string) => inner.read(key)), write: through((key: string, value: string) => inner.write(key, value)), remove: through((key: string) => inner.remove(key)) };
  return box;
}

/** The locks and the channel of one browser, as its pages see them: one page holds the lock, the others wait or are told no. */
export function browser(): { tab(): { claim: WriterClaim; line: TabLine } } {
  const NAME = 'trouble-test';
  let held: object | null = null;
  let waiting: Array<{ grant: () => void }> = [];
  const ears: Array<{ page: number; listener: (event: { data: unknown }) => void }> = [];
  let pages = 0;
  return {
    tab() {
      const page = pages++;
      const locks: WebLocks = {
        request(_name, options, callback) {
          return new Promise((resolve, reject) => {
            const grant = (): void => {
              const mine = {};
              held = mine;
              callback(mine).then(() => { if (held === mine) { held = null; waiting.shift()?.grant(); } resolve(undefined); }, reject);
            };
            if (held === null) return grant();
            if (options.ifAvailable === true) return void callback(null).then(resolve, reject);
            const ask = { grant };
            waiting.push(ask);
            options.signal?.addEventListener('abort', () => { if (waiting.includes(ask)) { waiting = waiting.filter((w) => w !== ask); reject(new Error('the wait was left')); } });
          });
        },
      };
      const channel: WebChannel = {
        postMessage(message) { for (const ear of ears) if (ear.page !== page) setTimeout(() => ear.listener({ data: message }), 0); },
        addEventListener(_type, listener) { ears.push({ page, listener }); },
      };
      return { claim: webClaim(locks, NAME), line: webLine(channel) };
    },
  };
}

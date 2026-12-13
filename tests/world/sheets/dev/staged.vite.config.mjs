// A DEV BUILD FOR A MEASURE, OUTSIDE THE BUILD OF THE PAGE (the lead's answer 4 of Dec 7, 2026, 11:33 PM MT:
// "under src/world/sheets/dev/, dev alone, outside the build of the page"; MOVED here with its probe by the lead's
// order of Dec 8, 2026, 4:35 AM MT: the probe times its own work, and no file of src/ reads a clock of the
// machine, tests/no-clock.test.ts): the game's own build with a door for the probe beside it
// (tests/world/sheets/dev/staged-probe.mjs). NOTHING OF THE TREE IS EDITED, and `npm run build` never reads this file.
// SINCE THE APP'S OWN LINES OF THE STAGES STAND IN src/app/world.ts AND src/app/game.ts (`begin(level, ride)`,
// `renew`, `tend(state, atRest)`; the screens app builder's), this build puts in none of them: it swapped words
// that no longer stand there, and did not build (MEASURED Dec 11, 2026: "holds no ..."). What it adds now is
// the probe's own alone:
//   src/app/world.ts   `tend`: each sending written into `globalThis.__sent` with its tick, whether a screen
//                      stood, whether the Pause stood, the sheets' names and the page's word `atRest`;
//                      `begin`: a row in `globalThis.__log` (whether the level stood already: the played
//                      order, entered again with the ride's state and no leave).
//   STAGED_INDEX=FILE  the door is built from that file's text in the place of src/world/index.ts (a before
//                      and after of a cure of the door, with no edit of the tree).
//   src/world/index.ts `globalThis.__staged`: what stands, the stages' plan, `holdLeaving` (read by the probe).
//
//   env -u NODE_ENV node node_modules/vite/bin/vite.js build --config tests/world/sheets/dev/staged.vite.config.mjs --outDir /dev/shm/staged --emptyOutDir --logLevel error
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfigFromFile, mergeConfig } from 'vite';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));

/** One place of a file: the words that must stand there, and what stands there in the dev build. */
const swap = (file, code, from, to) => {
  if (!code.includes(from)) throw new Error(`staged dev build: ${file} holds no "${from}"`);
  return code.replace(from, to);
};

const DOOR_TAIL = `
;(globalThis as unknown as { __staged: unknown }).__staged = {
  has: (pack: string, group: string): boolean | null => standing.get(pack)?.loaded.has(group) ?? null,
  keeps: (pack: string, group: string): boolean | null => standing.get(pack)?.loaded.keeps(group) ?? null,
  plan: (pack: string): unknown => {
    const st = stagings.get(pack);
    return st ? { level: st.level, early: st.plan.early, late: st.plan.late, last: st.plan.last, resortAt: ticksOf(st.plan.atS) - ticksOf(st.plan.leadS), dueAt: ticksOf(st.plan.atS), inLast: st.last, leaving: [...st.leaving], fresh: st.fresh.size } : null;
  },
  holdLeaving,
  askedLate: (): readonly string[] => askedLate(),
};
`;

/** @type {import('vite').Plugin} */
const staged = {
  name: 'staged-dev',
  enforce: 'pre',
  transform(code, id) {
    const file = id.split('?')[0].replaceAll('\\', '/');
    if (file.endsWith('/src/world/index.ts')) return { code: (process.env.STAGED_INDEX ? readFileSync(process.env.STAGED_INDEX, 'utf8') : code) + DOOR_TAIL, map: null };
    if (file.endsWith('/src/app/world.ts')) {
      // the probe's own: every sending is written down, with the rules' tick it fell at and the screen that stood
      let out = swap(file, code, `    try { due = this.door.tend(this.level, state, atRest); } catch { return; }
    this.sendEach(due);`, `    try { due = this.door.tend(this.level, state, atRest); } catch { return; }
    this.sendEach(due);
    if (due.length > 0) { const st = state as unknown as { clock: { tick: number }; run: { overlay: unknown; pause: unknown } }; ((globalThis as unknown as { __sent?: unknown[] }).__sent ??= []).push([performance.now(), st.clock.tick, due.length, st.run.overlay !== null, st.run.pause !== null, due.map((x) => String((x as { source?: { label?: string } }).source?.label ?? '').split('/').pop()).join(' '), atRest]); }`);
      // the probe's own: what the page did at a beginning, with its stamp
      out = swap(file, out, `    const mine = this.enter(level, ride);
    if (stood) this.renew(level, ride);`, `    const mine = this.enter(level, ride);
    LOG('begin', stood, ride === null ? null : (ride as unknown as { clock: { tick: number } }).clock.tick);
    if (stood) this.renew(level, ride);`);
      out += '\nfunction LOG(...a: unknown[]): void { ((globalThis as unknown as { __log?: unknown[][] }).__log ??= []).push([performance.now(), ...a]); }\n';
      return { code: out, map: null };
    }
    return null;
  },
};

export default async () => {
  const base = await loadConfigFromFile({ command: 'build', mode: 'production' }, `${ROOT}vite.config.ts`);
  if (!base) throw new Error('staged dev build: the page\'s own vite.config.ts did not load');
  return mergeConfig(base.config, { plugins: [staged] });
};

// A DEV BUILD FOR A MEASURE, OUTSIDE THE BUILD OF THE PAGE (the lead's answer 4 of Dec 7, 2026, 11:33 PM MT:
// "under src/world/sheets/dev/, dev alone, outside the build of the page"; MOVED here with its probe by the lead's
// order of Dec 8, 2026, 4:35 AM MT: the probe times its own work, and no file of src/ reads a clock of the
// machine, tests/no-clock.test.ts): the game's own build with THE APP'S
// TWO LINES OF THE STAGES put in as Vite reads the files, and a door for the probe beside them
// (tests/world/sheets/dev/staged-probe.mjs). NOTHING OF THE TREE IS EDITED, and `npm run build` never reads this file.
// The two lines are the screens app builder's to place, by the lead's order (the contract: src/world/index.ts,
// WorldDoor.enter and WorldDoor.tend); here they stand as the contract says them, so that the door is measured
// on a built page before they land:
//   src/app/world.ts   `door.enter(level, looks, ride)`: the ride's own state, or null at the press; at the
//                      same level again (Retry, Restart) the door is entered again and waited for before the
//                      ride's first step, where `globalThis.__retryLine` is not false (the probe measures both);
//                      `tendDoor(state, atRest)`: the door's `tend`, each sheet it gives back sent and told
//                      `carded` (and, the probe's own, each sending written into `globalThis.__sent` with its tick);
//   src/app/game.ts    `paint`: `world.tendDoor(state, atRest)` where the world is shown, before `scene.draw`;
//                      `atRest`, the page's word that the standing screen rests: a hand whose moment is at rest
//                      (`core.ui().handMoment.name === 'rest'`: its input has opened), the Treasure show past
//                      its reveal, a prompt at once. `globalThis.__restAlways = true` (the probe's `rest=always`)
//                      says every standing screen rests, the way of before the ruling of Dec 8, 2:35 AM MT.
//   src/world/index.ts `globalThis.__staged`: what stands, the stages' plan, `holdLeaving` (read by the probe).
//
//   env -u NODE_ENV node node_modules/vite/bin/vite.js build --config tests/world/sheets/dev/staged.vite.config.mjs --outDir /dev/shm/staged --emptyOutDir --logLevel error
import { fileURLToPath } from 'node:url';
import { loadConfigFromFile, mergeConfig } from 'vite';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));

/** One place of a file: the words that must stand there, and what stands there in the dev build. */
const swap = (file, code, from, to) => {
  if (!code.includes(from)) throw new Error(`staged dev build: ${file} holds no "${from}"`);
  return code.replace(from, to);
};

const RIDE = '((globalThis as unknown as { __ride?: () => unknown }).__ride?.() ?? null) as never';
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
    if (file.endsWith('/src/world/index.ts')) return { code: code + DOOR_TAIL, map: null };
    if (file.endsWith('/src/app/world.ts')) {
      let out = swap(file, code, 'this.door.enter(level, this.looks(level))', `this.door.enter(level, this.looks(level), ${RIDE})`);
      out = swap(file, out, '    const mine = this.enter(level);', `    const same = this.level === level && this.waiting !== null && this.entered && (globalThis as unknown as { __retryLine?: boolean }).__retryLine !== false;
    let mine = this.enter(level);
    if (same) {
      // the same level again: the door is entered with the new ride's state and waited for before its first step
      const waits = this.waiting;
      this.entered = false;
      mine = this.door.enter(level, this.looks(level), ${RIDE})
        // THE CLOCK BEGINS ANEW: the answer is held until one picture has passed with the land waited for, so the
        // page's clock takes the ride's next picture as its first (src/app/frame-clock.ts, \`next\`: drawn with no
        // step, the card waited for). Without it an answer that comes between two pictures leaves the clock running.
        .then(() => (globalThis as unknown as { __clockAnew?: boolean }).__clockAnew === false ? undefined : new Promise<void>((done) => { requestAnimationFrame(() => done()); }))
        .then(() => { if (this.waiting === waits) this.entered = true; LOG('entered again', this.waiting === waits); return this.stands; });
    }
    LOG('begin', same, this.entered, ((${RIDE}) as { clock?: { tick: number }; fightsDone?: number[] } | null)?.clock?.tick ?? null, (((${RIDE}) as { fightsDone?: number[] } | null)?.fightsDone ?? []).length);`);
      out = swap(file, out, '  begin(level: string): Promise<boolean> {', `  tendDoor(state: unknown, atRest: boolean): void {
    if (this.level === null || !this.entered || this.toCard === null || this.door.tend === undefined) return;
    const due = this.door.tend(this.level, state as never, atRest);
    for (const sheet of due) {
      try { this.toCard(sheet); } catch { continue; }
      if (this.tells) { try { this.door.carded?.(sheet); } catch { /* the door's word says it never throws */ } }
    }
    // the probe's own: every sending is written down, with the rules' tick it fell at and the screen that stood
    if (due.length > 0) { const st = state as { clock: { tick: number }; run: { overlay: unknown; pause: unknown } }; ((globalThis as unknown as { __sent?: unknown[] }).__sent ??= []).push([performance.now(), st.clock.tick, due.length, st.run.overlay !== null, st.run.pause !== null, due.map((x) => String((x as { source?: { label?: string } }).source?.label ?? '').split('/').pop()).join(' ')]); }
  }
  begin(level: string): Promise<boolean> {`);
      // the probe's own: what the page did at a beginning, with its stamp
      out += '\nfunction LOG(...a: unknown[]): void { ((globalThis as unknown as { __log?: unknown[][] }).__log ??= []).push([performance.now(), ...a]); }\n';
      return { code: out, map: null };
    }
    if (file.endsWith('/src/app/game.ts')) {
      return { code: swap(file, code, '    if (shown) scene.draw(state, alpha);', `    (globalThis as unknown as { __ride?: () => unknown }).__ride ??= () => core.state();
    if (shown) {
      // THE SCREEN AT REST (the page's word, the third thing of the door's \`tend\`): a hand whose moment is at
      // rest (its input has opened), the Treasure show past its reveal, a prompt at once
      const over = state.run.overlay as { kind: string; stage?: string } | null;
      const moment = (core.ui() as { handMoment?: { name: string } | null }).handMoment;
      const atRest = over !== null && (over.kind === 'hand' ? moment !== undefined && moment !== null && moment.name === 'rest' : over.kind === 'chest' ? over.stage !== 'reveal' : true);
      (world as unknown as { tendDoor(state: unknown, atRest: boolean): void }).tendDoor(state, (globalThis as unknown as { __restAlways?: boolean }).__restAlways === true ? over !== null : atRest);
      scene.draw(state, alpha);
    }`), map: null };
    }
    return null;
  },
};

export default async () => {
  const base = await loadConfigFromFile({ command: 'build', mode: 'production' }, `${ROOT}vite.config.ts`);
  if (!base) throw new Error('staged dev build: the page\'s own vite.config.ts did not load');
  return mergeConfig(base.config, { plugins: [staged] });
};

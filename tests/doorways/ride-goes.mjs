// A PLAYED CHECK WAITS UNTIL THE RIDE GOES (the lead's finding of Dec 7, 2026, 4:47 AM MT on
// tests/doorways/lost-context-check.mjs: "it waits until the ride goes (some ticks past the first) before it
// presses pause, and if the page has paused before the press it says so by name as a line of its own and does
// not read as a failed pause").
//
// THE CAUSE (read in the code): the played page pauses a ride by itself when one picture of the browser lasts
// longer than the plan's stall (src/sim/loop/accumulator.ts `frame`: a frame over `stallS` gives no tick and
// is told as stalled; src/app/core.ts `frame`: the stalled frame takes one step with the page's own input
// `focusLost`, so the Pause shows, where the player's switch `pause_on_focus_loss` is on, which it is from the
// start; the stall is src/data/views.json `frameStallPause`, game-plan/BALANCE-feel.md l.412; only the land's
// first picture is free of the rule, src/app/game.ts `loop`). On a machine that works beside the check a
// picture at the ride's first ticks lasts longer than that, the Pause stands before the check has pressed, and
// the check's own press on `pause` is not taken.
//
// `rideGoes` runs IN THE PAGE (it is handed over as text by `rideGoesScript`, so it holds nothing of this file
// but its own lines). It reads the game through window.game alone (src/contracts/game.ts), picture by picture:
//   - the ride GOES when, since the start or since the last Pause, `need` pictures have each shown a higher tick
//     than the picture before and the tick stands `past` ticks beyond the first one seen;
//   - a Pause that stands with no press of the check's is one the page laid by itself: it is written down (the
//     tick, the rules' steps, the rules' last input, the screen, the length of the picture before, whether the
//     window was in focus and in sight), the Pause's own row is pressed once, and the ride is waited for again;
//     a Pause that still stands after the press with more inputs taken than the press's own is a new one;
//   - after `tries` such Pauses the next one ends the wait: the ride does not go on this machine now;
//   - the wait ends at the caller's own patience (`late`) and says whether a run stood at all.
// It types no number of the game: the counts are the caller's, the stall is read by name (`stallSeconds`).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Where the plan's stall is kept, and its name there. */
export const STALL_FILE = 'src/data/views.json';
export const STALL_NAME = 'frameStallPause';

/** The plan's stall in seconds (game-plan/BALANCE-feel.md l.412), read by its name. */
export function stallSeconds() {
  const row = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', STALL_FILE), 'utf8'))[STALL_NAME];
  if (row === undefined || typeof row.value_s !== 'number') throw new Error(`${STALL_FILE} holds no ${STALL_NAME} in seconds.`);
  return row.value_s;
}

/** In the page: wait until the ride goes. See the head of this file. */
export async function rideGoes({ game, picture, late, sight, resume, need, past, tries }) {
  const pauses = [];
  let pictures = 0;
  let rises = 0;
  let from = null;
  let last = null;
  let lastT = null;
  let gapMs = null;
  // The inputs the rules held when the Pause's row was last pressed and taken; null when no press is waited on.
  let pressedAt = null;
  const inputsOf = () => { const r = game.replay(); return r ? r.inputs : []; };
  for (;;) {
    const s = game.state();
    if (s !== null && s.run.pause !== null) {
      const inputs = inputsOf();
      // The press's own input is one; more than that since the press is the page's doing again.
      if (pressedAt === null || inputs.length > pressedAt + 1) {
        const r = game.replay();
        const end = inputs.length ? inputs[inputs.length - 1] : null;
        pauses.push({ tick: s.clock.tick, steps: r ? r.steps : null, last: end === null ? null : (end.input ? end.input.type : end.type) ?? null, inputs: inputs.length, screen: game.screen().id, gapMs, ...sight() });
        if (pauses.length > tries) return { goes: false, why: 'paused', pauses, pictures, rises: 0, from, tick: s.clock.tick, screen: game.screen().id };
        let taken = false;
        try { taken = game.pressControl(resume) === true; } catch (e) { taken = false; }
        // A row not yet laid is pressed again at the next picture, as the same Pause.
        pressedAt = taken ? inputs.length : null;
        if (!taken) pauses.pop();
      }
      rises = 0; from = null; last = null;
    } else if (s !== null) {
      pressedAt = null;
      const tick = s.clock.tick;
      if (tick > 0) {
        if (from === null) from = tick;
        if (last !== null && tick > last) rises += 1;
        last = tick;
        if (rises >= need && tick - from >= past) return { goes: true, why: null, pauses, pictures, rises, from, tick, screen: game.screen().id };
      }
    }
    if (late()) return { goes: false, why: s === null ? 'no run' : 'late', pauses, pictures, rises, from, tick: s === null ? null : s.clock.tick, screen: game.screen().id };
    const t = await picture();
    gapMs = lastT === null ? null : Math.round((t - lastT) * 10) / 10;
    lastT = t;
    pictures += 1;
  }
}

/** The call of `rideGoes` as text for the page: its game is window.game, its pictures the browser's, its patience the caller's. */
export function rideGoesScript({ resume, need, past, tries, patienceMs }) {
  const told = JSON.stringify({ resume, need, past, tries });
  return `(${rideGoes.toString()})({ game: window.game, picture: () => new Promise((done) => requestAnimationFrame(done)), late: ((end) => () => performance.now() > end)(performance.now() + ${Number(patienceMs)}), sight: () => ({ focus: document.hasFocus(), hidden: document.hidden === true }), ...${told} })`;
}

/** The rule of the page a Pause came by, named by what was read with it. */
function ruleOf(p, stallS) {
  if (p.hidden) return 'the page was out of sight';
  if (!p.focus) return 'the window was out of focus';
  const over = p.gapMs !== null && p.gapMs > stallS * 1000;
  if (p.last === 'focusLost') return `the page's rule of the stalled picture (${STALL_FILE} ${STALL_NAME}, ${stallS} s; src/app/core.ts \`frame\`): the window stood in focus and in sight, and the picture before lasted ${p.gapMs === null ? 'a length not read (the first the check saw)' : `${p.gapMs} ms`}${over || p.gapMs === null ? '' : ', not over the stall as the check read it between its own two pictures'}`;
  return 'a rule of the page the check does not know by this input';
}

/** One line's words for the Pauses the page laid by itself while the check waited. */
export function selfPauseWords(pauses, stallS) {
  const each = pauses.map((p, i) => `(${i + 1}) on screen ${p.screen} at tick ${p.tick}, step ${p.steps}, the rules' last input \`${p.last}\` of ${p.inputs}: ${ruleOf(p, stallS)}`);
  return `THE PAGE PAUSED THE RIDE ITSELF ${pauses.length === 1 ? 'once' : `${pauses.length} times`} before the check pressed anything: ${each.join('; ')}. This is no failed pause of the player and no fault of the lost context: the machine's pictures were too long for a ride by the clock at that moment`;
}

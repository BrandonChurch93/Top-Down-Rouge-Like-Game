// THE MOMENTS OF THE FROSTFIRE MAELSTROM'S SHATTERS, THROUGH THEIR LIVES, on a ride that meets them (the lead's fx58,
// fault (iii): "say in your record which ride meets a shatter"). Reads what rings_moments.mjs wrote for that ride
// (EVERY shatter of it: the beat's step and place, by the rules' own event) and the ride's scan (the knight and
// the view a step, assets-src/fx-curse/rooted_ride.mjs), and writes, for rings_cells.py, the steps to show.
//
//   node assets-src/fx-maelstrom/shatter_moments.mjs --moments <rings_moments' file> --scan <the ride's scan> --out <moments.json>
//
// THE LIFE: the scene lists a burst from the beat's tick for its own burst life (src/scenes/level/model.ts, "THE
// SHATTERS OF THE FROSTFIRE MAELSTROM"; the life is the scene's word LIFE_S.burst of standin-style.ts, turned to
// ticks by the contract's ticksOf: both read here by name, no number of the game typed). A still stands at its
// tick's END (src/capture/game-interface.ts, renderGame: `alpha` 1 unless asked), so on a still the burst's share
// of its life is (age + 1) / life: on the last tick of its life the share is whole and the painter lays nothing.
//
// A GROUP: bursts whose lives overlap and that stand within JOIN of one another are shown together, as a player
// meets them. THE MOMENTS of a group, from its first beat to the last tick of its last burst: every beat's own
// step, the SHARES of that span, the last step on which paint is laid and the step after it. Where an overlay
// covers the group before its end (a card opens and the world stands), the group is shown to its last open step
// and that is said (`shut`: the first covered step). A group past the ride's end is left out and said.
import { readFileSync, writeFileSync } from 'node:fs';
import { args } from '../../tools/lib.mjs';
import { openTs } from '../../tools/load-ts.mjs';

const a = args();
const SHARES = [[1, 8], [1, 4], [1, 2], [3, 4]];   // PICKS: the shares of a group's span shown between its first step and its last
const JOIN = 3;      // PICK, L: two bursts whose lives overlap are one group where they stand so near (the cell of rings_cells.py is so wide)
const CELL = 3;      // PICK, L: the cell of a burst alone, as rings_cells.py's own; a group's is wider by its spread
const src = JSON.parse(readFileSync(a.moments, 'utf8'));
const scan = JSON.parse(readFileSync(a.scan, 'utf8'));
if (!Array.isArray(src.everyShatter)) throw new Error('shatter moments: the moments hold no everyShatter (made by an older rings_moments.mjs: make them anew)');
const ts = await openTs();
try {
  const { LIFE_S } = await ts.load('src/scenes/level/standin-style.ts');
  const { ticksOf } = await ts.load('src/sim/contract/ticks.ts');
  const life = ticksOf(LIFE_S.burst);
  const covered = new Set(scan.covered);
  const beats = src.everyShatter.map((s) => ({ beat: s.step, at: [s.x, s.y] })).sort((p, q) => p.beat - q.beat);
  const groups = [];
  for (const b of beats) {
    const g = groups[groups.length - 1];
    if (g && b.beat <= g[g.length - 1].beat + life - 1 && g.some((o) => Math.hypot(o.at[0] - b.at[0], o.at[1] - b.at[1]) <= JOIN)) g.push(b);
    else groups.push([b]);
  }
  const moments = [], said = [], shown = [];
  for (const g of groups) {
    const first = g[0].beat, whole = g[g.length - 1].beat + life - 1;
    const n = shown.length + 1;
    // the first step of the group that an overlay covers (a card opens: the world stands and the player sees the card)
    let shut = null;
    for (let s = first; s <= Math.min(whole, scan.steps); s++) if (covered.has(s)) { shut = s; break; }
    if (whole > scan.steps || shut === first) { said.push(`the group of step ${first}: past the ride's end or covered from its first step, left out`); continue; }
    const end = shut === null ? whole : shut - 1, span = end - first;
    const steps = [...new Set([...g.map((b) => b.beat).filter((s) => s <= end), ...SHARES.map(([p, q]) => first + Math.round((span * p) / q)), ...(shut === null ? [end - 1] : []), end])].sort((p, q) => p - q);
    if (shut !== null) said.push(`the group of step ${first}: an overlay covers it from step ${shut}, shown to step ${end}`);
    const at = [0, 1].map((i) => (Math.min(...g.map((b) => b.at[i])) + Math.max(...g.map((b) => b.at[i]))) / 2);
    const spread = Math.max(...g.map((b) => Math.hypot(b.at[0] - at[0], b.at[1] - at[1])));
    for (const show of steps) {
      const k = scan.track[show - 1];
      moments.push({ asked: `group${n}-s${show}`, group: n, show, kind: 'shatter', life, shut, beats: g, at, cell: CELL + 2 * spread, knight: [k[0], k[1]], view: { x: k[2], y: k[3], w: k[4], h: k[5] } });
    }
    shown.push({ group: n, beats: g.map((b) => b.beat), steps, shut });
  }
  if (shown.length === 0) throw new Error('shatter moments: no shatter of the ride can be shown whole');
  writeFileSync(a.out, JSON.stringify({ weapon: src.weapon, level: src.level, window: src.window, seed: src.seed, steps: src.steps, until: src.until, end: src.end, cooldowns: src.cooldowns, shatters: src.shatters,
    picks: { ...src.picks, SHARES, JOIN, CELL }, life, groups: shown, moments }));
  console.log(`shatter moments: ${src.level} ${src.window}: ${src.shatters} shatters in ${src.steps} steps, a life of ${life} ticks; ${shown.map((s) => `group ${s.group}: beats ${s.beats.join(' ')}, steps ${s.steps.join(' ')}`).join('; ')}${said.length ? '; ' + said.join('; ') : ''}`);
} finally { await ts.close(); }

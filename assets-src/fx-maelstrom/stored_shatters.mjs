// WHICH STORED RIDE MEETS A SHATTER OF THE FROSTFIRE MAELSTROM (the lead's fx58, fault (iii) of fx54: "say in
// your record which ride meets a shatter, or that none does"). Every committed replay (replays/ and judged/,
// tools/lib/replay-run.mjs committedReplays) is played by the rules of this tree from its own start, its own
// seed and its own inputs, one step after another as tools/lib/replay-run.mjs playFile plays it, and on every
// step the rules' own beats are read: the beat of the shatter (src/scenes/level/kinds.ts MAELSTROM_SHATTER) of
// the weapon frostfire_maelstrom. It also says on which step, if any, the ride's build first holds the fusion.
// It reads the files and the state and changes nothing; it stores no ride.
//
//   node assets-src/fx-maelstrom/stored_shatters.mjs --out out/work/stored-shatters.json
//
// A ride the rules refuse (another data set or format than this tree's) is named as refused with the rules' own
// words and counted as not played: its answer is UNKNOWN, not "none".
// No number of the game is typed here.
import { writeFileSync } from 'node:fs';
import { args, at } from '../../tools/lib.mjs';
import { openRules, committedReplays, readReplay, replayFaults } from '../../tools/lib/replay-run.mjs';
const a = args();
const WEAPON = 'frostfire_maelstrom';
const rules = await openRules();
try {
  const { sim, data } = rules;
  const { MAELSTROM_SHATTER } = await rules.load('src/scenes/level/kinds.ts');
  const rows = [];
  for (const name of committedReplays()) {
    const { replay: file } = readReplay(at(name));
    const row = { ride: name, steps: file.steps ?? null, played: 0, refused: null, holdsFrom: null, shatters: [], sameEnd: null };
    try {
      sim.refuseReplay(file, data);
      const faults = replayFaults(file);
      if (faults.length) throw new Error(faults.join('; '));
    } catch (e) {
      row.refused = String(e.message ?? e).split('\n')[0];
      rows.push(row);
      console.log(`stored shatters: ${name}: NOT PLAYED: ${row.refused}`);
      continue;
    }
    const byTick = new Map();
    for (const input of file.inputs) {
      const { tick, ...body } = input;
      const list = byTick.get(tick);
      if (list) list.push(body); else byTick.set(tick, [body]);
    }
    const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
    const state = run.state;
    while (row.played < file.steps) {
      const sent = run.step(byTick.get(row.played) ?? []);
      row.played += 1;
      if (row.holdsFrom === null && state.build.weapons.some((w) => w.item === WEAPON)) row.holdsFrom = row.played;
      for (const e of sent?.events ?? []) if (e.weapon === WEAPON && e.beat === MAELSTROM_SHATTER) row.shatters.push({ step: row.played, tick: e.tick });
    }
    // the ride played here is the ride its file holds: the end of the file against the end the rules reach
    const end = state.run.end === null ? null : state.run.end;
    row.sameEnd = JSON.stringify(end?.route ?? null) === JSON.stringify(file.end?.route ?? null) && (end?.tick ?? null) === (file.end?.tick ?? null);
    row.end = end === null ? null : { route: end.route, tick: end.tick };
    row.weapons = state.build.weapons.map((w) => w.item);
    rows.push(row);
    console.log(`stored shatters: ${name}: ${row.played} steps, end ${JSON.stringify(row.end)} (as its file: ${row.sameEnd}); holds the fusion: ${row.holdsFrom === null ? 'never' : `from step ${row.holdsFrom}`}; shatters: ${row.shatters.length}`);
  }
  const played = rows.filter((r) => r.refused === null);
  const met = played.filter((r) => r.shatters.length > 0);
  console.log(`stored shatters: ${rows.length} stored rides, ${played.length} played, ${rows.length - played.length} not played; ${played.filter((r) => r.holdsFrom !== null).length} hold the fusion; ${met.length} meet a shatter${met.length ? `: ${met.map((r) => r.ride).join(', ')}` : ''}`);
  if (typeof a.out === 'string') writeFileSync(at(a.out), JSON.stringify({ weapon: WEAPON, beat: MAELSTROM_SHATTER, rides: rows }, null, 1));
} finally {
  await rules.close?.();
}

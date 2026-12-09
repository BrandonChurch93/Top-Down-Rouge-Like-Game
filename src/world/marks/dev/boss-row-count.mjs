// MARKS 145: HOW OFTEN A BOSS'S ROW CHANGES in the stored and the judged rides (the lead's order of Dec 7,
// 2026, 11:40 PM MT: "counted in the rules alone on the stored and judged rides that hold a boss fight: for
// each fight how many times a status mark of the boss begins or ends, and the shortest time between two
// changes, with the rides named").
//
//   node src/world/marks/dev/boss-row-count.mjs [--rides <file>,<file>] [--out <file.json>]
//   node src/world/marks/dev/boss-row-count.mjs --recount <file.json> [--out <file.json>]
//   node src/world/marks/dev/boss-row-count.mjs --pins <file.json>
//
// --of "<words>" (MARKS 149): the words say what a written file is a count of (`of`). A ride's line in a
// written file bears the sha256 of the ride's file (`sha256`): as it was read where the ride is played;
// with --recount, where a line has none, as the file stands on the disk at the recount, and the tool says so.
// --pins (MARKS 149): NO RIDE IS PLAYED: says of a count's file whether each ride it names is still the
// tree's file, sha for sha, and which rides of replays/ and judged/ it does not name; ends 1 where any is not.
// --recount (MARKS 147): NO RIDE IS PLAYED: the changes a count's file holds, fight by fight, are handed to
// the counter again as the rows they make (a row of none before the first), and each fight gets the moves
// of a row grown from a kept left end (`movesLeft`) beside those of the row as now. A fight whose changes do
// not give back the begins, the ends, the moments and the moves its file says stops the tool: so the new
// figure stands on the very rows the first count saw.
// Each ride (every file of replays/ and judged/ where none is named) is played headless on the rules of
// this tree, READ ONLY, from its whole stored start with its stored inputs (tools/lib/replay-run.mjs; a
// replay the rules or the data have left is refused, as tools/replay.mjs refuses it). No picture is drawn
// and no ride is stored. After each step in which the world moved, the body of the fight that stands
// (BossFight.enemyId of the contract) is looked up among the enemies and what it shows (Enemy.shown, written
// by the weapons once a tick) is handed to the counter (dev/row-changes.ts, held by
// tests/world/marks/status-row-changes.test.ts): a change, a moment, the shortest time, a move.
// HELD BESIDE IT, a second way: the rules' own events statusLaid on that body, of the five of the row, are
// counted and each line says whether they are as many as the marks that begin.
// A BLINK: a mark that ended and began again within BLINK_S (the measure's own span): how long it was off.
// WHAT IS NOT COUNTED, said so that no line says more than was counted: a fight's helpers and parts (the
// body the bar is of alone); the stacks of a mark (the pips); the warning before the body stands; whether
// the body was in the window. The time is the world's ticks over the data's step rate.
// It types no number of the game.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { args, at } from '../../../../tools/lib.mjs';
import { JUDGED_DIR, REPLAY_DIR, openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';

const a = args();
/** A mark that ends and begins again within this many seconds is counted as a blink: the measure's own, no number of the game. */
const BLINK_S = 0.25;
const middle = (list) => {
  if (list.length === 0) return null;
  const s = [...list].sort((p, q) => p - q);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/** The sha256 of a ride's file as it stands on the disk; null where it is not there. */
const shaOf = (ride) => (fs.existsSync(at(ride)) ? createHash('sha256').update(fs.readFileSync(at(ride))).digest('hex') : null);
/** Every ride of the tree: each file of replays/ and judged/. */
const ridesOfTree = () => [REPLAY_DIR, JUDGED_DIR].flatMap((dir) => fs.readdirSync(at(dir)).filter((n) => n.endsWith('.json')).sort().map((n) => `${dir}/${n}`));
if (typeof a.pins === 'string') {
  const stored = JSON.parse(fs.readFileSync(at(a.pins), 'utf8'));
  let off = 0;
  for (const ride of stored.rides) {
    const now = shaOf(ride.ride);
    if (now !== ride.sha256) { off += 1; console.log(`  ${ride.ride}: ${now === null ? 'NOT THERE' : 'ANOTHER FILE'} (the count's ${String(ride.sha256).slice(0, 16)}, the tree's ${now === null ? 'none' : now.slice(0, 16)})`); }
  }
  const unnamed = ridesOfTree().filter((name) => !stored.rides.some((r) => r.ride === name));
  for (const name of unnamed) console.log(`  ${name}: a ride of the tree the count does not name`);
  console.log(`boss row count: PINS of ${a.pins}${stored.of ? ` (${stored.of})` : ''}, no ride played: ${stored.rides.length} rides named, ${stored.rides.length - off} of them the tree's files sha for sha, ${off} not; ${unnamed.length} rides of the tree not named.`);
  process.exit(off + unnamed.length > 0 ? 1 : 0);
}
const said = typeof a.of === 'string' ? { of: a.of } : {};

const rules = await openRules();
try {
  const { sim, data } = rules;
  const { rowWatch } = await rules.load('src/world/marks/dev/row-changes.ts');
  const { statusRowOf } = await rules.load('src/world/marks/status.ts');
  const isRowMark = (status) => statusRowOf([status]).length > 0;
  const hz = data.stepHz;
  if (!(hz > 0)) throw new Error('boss row count: the data name no step rate');
  const secs = (ticks) => (ticks / hz).toFixed(2);
  if (typeof a.recount === 'string') {
    const stored = JSON.parse(fs.readFileSync(at(a.recount), 'utf8'));
    if (stored.stepHz !== hz) throw new Error(`boss row count: ${a.recount} was counted at ${stored.stepHz} steps a second, the data name ${hz}`);
    const tot = { fights: 0, moments: 0, moves: 0, movesLeft: 0 };
    let pinned = 0;
    for (const ride of stored.rides) if (typeof ride.sha256 !== 'string') { const now = shaOf(ride.ride); if (now === null) throw new Error(`boss row count: ${ride.ride} is not there to be pinned`); ride.sha256 = now; pinned += 1; }
    if (pinned > 0) console.log(`boss row count: ${pinned} rides PINNED NOW by the sha256 of their files as they stand on the disk at this recount, not as they were read at the play`);
    for (const ride of stored.rides) for (const f of ride.fights) {
      const watch = rowWatch();
      const row = new Set();
      const first = f.changes.length ? f.changes[0].tick : 0;
      watch.see(first - 1, []);
      for (let i = 0; i < f.changes.length;) {
        const tick = f.changes[i].tick;
        for (; i < f.changes.length && f.changes[i].tick === tick; i++) {
          const c = f.changes[i];
          if ((c.kind === 'begins') === row.has(c.look)) throw new Error(`boss row count: ${ride.ride} fight ${f.fight}: at tick ${tick} ${c.look} ${c.kind} twice`);
          if (c.kind === 'begins') row.add(c.look); else row.delete(c.look);
        }
        watch.see(tick, [...row]);
      }
      const t = watch.told();
      for (const key of ['begins', 'ends', 'moments', 'moves']) if (t[key] !== f[key]) throw new Error(`boss row count: ${ride.ride} fight ${f.fight}: the changes give ${t[key]} ${key}, the file says ${f[key]}`);
      f.movesLeft = t.movesLeft;
      if (f.ticks > 0) { tot.fights += 1; tot.moments += t.moments; tot.moves += t.moves; tot.movesLeft += t.movesLeft; }
      console.log(`  ${ride.ride} fight ${f.fight} (${f.card}): ${t.moments} moments; a mark that stays moves at ${t.moves} as now, at ${t.movesLeft} in a row grown from a kept left end, at 0 with kept places`);
    }
    console.log(`boss row count: RECOUNT of ${a.recount}, no ride played: ${stored.rides.length} rides, ${tot.fights} fights whose body stood, ${tot.moments} moments; a mark that stays moves at ${tot.moves} as now, at ${tot.movesLeft} in a row grown from a kept left end, at 0 with kept places. Every fight's changes gave back its begins, ends, moments and moves.`);
    if (typeof a.out === 'string') {
      fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
      const { of: was, ...rest } = stored;
      fs.writeFileSync(at(a.out), JSON.stringify({ ...(was ? { of: was } : {}), ...said, ...rest, rides: stored.rides.map(({ ride, sha256, ...more }) => ({ ride, sha256, ...more })) }, null, 1));
      console.log(`boss row count: ${a.out}: ${fs.statSync(at(a.out)).size} B`);
    }
  } else {
  const files = typeof a.rides === 'string' ? a.rides.split(',') : ridesOfTree();
  const out = [];
  for (const name of files) {
    const sha256 = shaOf(name);
    const { replay } = readReplay(name);
    sim.refuseReplay(replay, data);
    const inputs = new Map();
    for (const input of replay.inputs) {
      const { tick, ...body } = input;
      if (inputs.has(tick)) inputs.get(tick).push(body); else inputs.set(tick, [body]);
    }
    const run = sim.createSim(replay.start, replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
    const fights = [];
    let now = null;
    let lastTick = -1;
    for (let s = 0; s < replay.steps; s++) {
      const report = run.step(inputs.get(s) ?? []);
      const state = run.state;
      // A step in which the world stood (a hand, a pause, the ride's end) shows the tick before it again.
      if (!report.worldTick || state.clock.tick === lastTick) continue;
      lastTick = state.clock.tick;
      const fight = state.boss;
      // The fight is over (or another stands): what its body still showed went with it.
      if (now && (!fight || now.fight !== fight.fight)) { now.watch.see(state.clock.tick, null); now = null; }
      if (!fight) continue;
      if (!now) {
        now = { fight: fight.fight, card: fight.card, last: fight.last, stronger: fight.stronger === true, phases: fight.phases ?? 1, firstStep: s + 1, firstTick: null, lastTick: null, watch: rowWatch(), looks: new Set(), laid: 0 };
        fights.push(now);
      }
      // THE RULES' OWN WORD, held beside the count: each statusLaid of the contract ("a status was laid on a body
      // that did not hold it") on the fight's body, of the five of the row.
      for (const e of report.events) if (e.type === 'statusLaid' && e.id === fight.enemyId && isRowMark(e.status)) now.laid += 1;
      const body = fight.enemyId < 0 ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
      if (!body) { now.watch.see(state.clock.tick, null); continue; }
      if (now.firstTick === null) now.firstTick = state.clock.tick;
      now.lastTick = state.clock.tick;
      now.watch.see(state.clock.tick, body.shown ?? []);
    }
    const end = replay.end && typeof replay.end === 'object' ? (replay.end.kind ?? replay.end.type ?? replay.end.how ?? '') : '';
    console.log(`boss row count: ${name}: ${replay.steps} steps${end ? `, ends in ${end}` : ''}; ${fights.length} ${fights.length === 1 ? 'fight' : 'fights'}`);
    const rows = [];
    for (const f of fights) {
      const t = f.watch.told();
      for (const c of t.changes) f.looks.add(c.look);
      const row = {
        fight: f.fight + 1, card: f.card, last: f.last, stronger: f.stronger, phases: f.phases, firstTick: f.firstTick, lastTick: f.lastTick,
        ticks: t.ticks, shownTicks: t.shownTicks, begins: t.begins, ends: t.ends, moments: t.moments, moves: t.moves, movesLeft: t.movesLeft, most: t.most,
        shortest: t.shortest, middleGap: middle(t.gaps), goneWithBody: t.goneWithBody, left: t.begins - t.ends - t.goneWithBody, laid: f.laid, looks: [...f.looks].sort(), changes: t.changes,
      };
      // A MARK THAT ENDS AND BEGINS AGAIN: the ticks it was off, each time, by the changes in their order.
      const endedAt = new Map();
      const offs = [];
      for (const c of t.changes) {
        if (c.kind === 'ends') endedAt.set(c.look, c.tick);
        else if (endedAt.has(c.look)) { offs.push({ look: c.look, ticks: c.tick - endedAt.get(c.look), at: c.tick }); endedAt.delete(c.look); }
      }
      row.offs = offs;
      row.blinks = offs.filter((o) => o.ticks <= BLINK_S * hz).length;
      const briefest = offs.reduce((p, o) => (!p || o.ticks < p.ticks ? o : p), null);
      rows.push(row);
      const whole = t.ticks > 0 ? `${t.ticks} ticks with its body (${secs(t.ticks)} s), a mark in the row on ${t.shownTicks} of them (${(100 * t.shownTicks / t.ticks).toFixed(1)} in 100)` : 'its body never stood';
      console.log(`  fight ${row.fight} (${f.card}${f.stronger ? ', the stronger form' : ''}${f.phases > 1 ? `, ${f.phases} phases` : ''}): ${whole}; `
        + `${t.begins} begin, ${t.ends} end (${t.begins + t.ends} changes at ${t.moments} moments), the most marks at once ${t.most}${row.looks.length ? ` (${row.looks.join(', ')})` : ''}; `
        + `${t.moves} moments move a mark that stays (${t.movesLeft} in a row grown from a kept left end); `
        + (t.shortest ? `the shortest time between two moments ${t.shortest.ticks} ticks (${secs(t.shortest.ticks)} s, ticks ${t.shortest.from} and ${t.shortest.to}), the middle one ${secs(middle(t.gaps))} s` : 'no two moments')
        + `; ${offs.length} times a mark that had ended began again, ${row.blinks} of them within ${BLINK_S} s${briefest ? ` (the briefest ${briefest.look}, off ${briefest.ticks} ticks, back at tick ${briefest.at})` : ''}`
        + `; ${t.goneWithBody} marks gone with the body, ${row.left} still shown at the ride's last step`
        + `; the rules' own statusLaid events on that body, of the five: ${f.laid}${f.laid === t.begins ? ' (as many as begin)' : ' (NOT as many as begin)'}`);
    }
    out.push({ ride: name, sha256, steps: replay.steps, fights: rows });
  }
  const all = out.flatMap((r) => r.fights.map((f) => ({ ride: r.ride, ...f }))).filter((f) => f.ticks > 0);
  const withRow = all.filter((f) => f.begins + f.ends > 0);
  const sum = (key) => all.reduce((n, f) => n + f[key], 0);
  const least = withRow.filter((f) => f.shortest).reduce((p, f) => (!p || f.shortest.ticks < p.shortest.ticks ? f : p), null);
  console.log(`boss row count: ALL: ${out.length} rides, ${all.length} fights whose body stood, ${withRow.length} of them with a change of the row; `
    + `${sum('begins')} begin, ${sum('ends')} end, at ${sum('moments')} moments, ${sum('moves')} of them moving a mark that stays; ${all.reduce((n, f) => n + f.offs.length, 0)} times a mark that had ended began again, ${sum('blinks')} of them within ${BLINK_S} s; `
    + `${sum('ticks')} ticks with a body (${secs(sum('ticks'))} s), a mark in the row on ${sum('shownTicks')} (${sum('ticks') ? (100 * sum('shownTicks') / sum('ticks')).toFixed(1) : '0'} in 100)`
    + (least ? `; the shortest time between two moments ${least.shortest.ticks} ticks (${secs(least.shortest.ticks)} s) in ${least.ride}, fight ${least.fight}` : '; no two moments in any fight')
    + `. The step rate ${hz} a second.`);
  if (typeof a.out === 'string') {
    fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
    fs.writeFileSync(at(a.out), JSON.stringify({ ...said, stepHz: hz, rides: out }, null, 1));
    console.log(`boss row count: ${a.out}: ${fs.statSync(at(a.out)).size} B`);
  }
  }
} finally {
  await rules.close();
}

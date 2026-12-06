// WHAT A HELD ELITE SHOWS, counted over whole rides in the rules alone (no page, no picture), with the hold's word
// and without it: the lead's ruling of Dec 6, 2026, 7:48 AM MT, "A HELD GIANT HOLDS HIS KEY as a regular does",
// taken for the two elites too (./elite.ts, `alive`).
//
//   node src/world/bodies/big/dev/elite-held-count.mjs replays/la1-1-all-seed-0.json judged/la1-1-none-seed-20261202-wide.json
//   --out out/work/giants/elite-held-count.json   where the same is written as JSON (under out/, git ignores it)
//
// Each ride is played again from its file by the capture's own library, unedited (tools/lib/replay-run.mjs:
// checkFile; a ride that does not end as recorded on this tree is REFUSED by name and not counted). Then it is
// stepped in the rules, and on every step the moment of every living elite is made AS THE SCENE MAKES ITS ITEM
// (src/scenes/level/model.ts: `speed` the length of Enemy.vel; `state`, `until`, `card` of Enemy.act; `hitAt` the
// tick of its last `enemyHit` no guard halved; `since` its onScreenTick; `held` its bit of a stun, stunUntil past
// the tick) and handed to the body's own code (elitePoseAt of its clips: the call its painter makes) twice: with
// the hold's word and with none (the code as it was before). Counted of the held steps, each way: those that name
// a hit key; those whose pose is another than the held step's before it; those whose pose is another at 3/4 of
// the tick than at its start.
// What it does NOT say: whether the elite stood inside the window on a step.
// No number of the game is typed: the times are the bodies' clips' and the data's.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { args, at } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';

const a = args();
const RIDES = a._;
if (RIDES.length === 0) throw new Error('Name the rides: node src/world/bodies/big/dev/elite-held-count.mjs <ride.json> ...');
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/elite-held-count.json';
const LATER_SHARE = 3 / 4;
const WAYS = ['withTheHold', 'withNone'];

const rules = await openRules();
const all = [];
let failed = false;
try {
  const { sim, data } = rules;
  // the folder's own front first: a body's file loaded before it meets the circle of its imports half made
  await rules.load('src/world/bodies/big/index.ts');
  const elite = await rules.load('src/world/bodies/big/elite.ts');
  const kinds = await rules.load('src/scenes/level/kinds.ts');
  const BODIES = new Map();
  for (const [file, make] of [['src/world/bodies/big/houndmaster.ts', 'houndmasterBody'], ['src/world/bodies/big/captain.ts', 'captainBody']]) { const b = (await rules.load(file))[make](); BODIES.set(b.id, b); }

  for (const ride of RIDES) {
    if (!existsSync(at(ride))) throw new Error(`No ride ${ride}`);
    const replay = JSON.parse(readFileSync(at(ride), 'utf8'));
    if (replay.dataHash !== data.hash) { failed = true; all.push({ ride, refused: 'of other data' }); console.log(`elite held count: ${ride}: REFUSED: of other data`); continue; }
    const check = checkFile(rules, replay);
    if (!check.equal) { failed = true; all.push({ ride, refused: differenceWords(check) }); console.log(`elite held count: ${ride}: REFUSED: it does not play again as recorded on this tree: ${differenceWords(check)}`); continue; }
    const by = new Map();
    for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
    const hitAt = new Map(), looks = new Map(), before = new Map(), seen = new Set();
    const count = { elites: 0, stepsOfAnEliteAlive: 0, held: 0, heldByState: {}, firstHeldSteps: [] };
    for (const way of WAYS) count[way] = { hitKey: 0, changedFromTheHeldStepBefore: 0, anotherLaterInTheTick: 0, keys: {} };
    for (let s = 1; s <= replay.steps; s++) {
      const sent = run.step(by.get(s - 1) ?? []).events;
      const st = run.state, now = st.clock.tick;
      for (const ev of sent) if (ev.type === 'enemyHit' && ev.guarded !== true) hitAt.set(ev.id, typeof ev.tick === 'number' ? ev.tick : now);
      for (const e of st.enemies) {
        if (!(e.hp > 0) || e.gone) continue;
        if (!looks.has(e.body)) looks.set(e.body, kinds.bodyLook(e.body).id);
        const body = BODIES.get(looks.get(e.body));
        if (!body) continue;
        if (!seen.has(e.id)) { seen.add(e.id); count.elites += 1; }
        count.stepsOfAnEliteAlive += 1;
        if (!(e.stunUntil > now)) continue;
        count.held += 1;
        const act = e.act ?? null, state = act && typeof act.state === 'string' ? act.state : undefined;
        count.heldByState[state ?? '(no word)'] = (count.heldByState[state ?? '(no word)'] ?? 0) + 1;
        if (count.firstHeldSteps.length < 5) count.firstHeldSteps.push(s);
        const m = { id: e.id, state, until: act && typeof act.until === 'number' ? act.until : undefined, card: act && typeof act.card === 'string' ? act.card : undefined, since: e.onScreenTick >= 0 ? e.onScreenTick : undefined, hitAt: hitAt.get(e.id), speed: Math.hypot(e.vel.x, e.vel.y), deadAt: undefined };
        for (const way of WAYS) {
          const mine = { ...m, held: way === 'withTheHold' }, c = count[way];
          const pose = elite.elitePoseAt(body.clips, mine, now), word = JSON.stringify(pose);
          if (pose.clip === 'hit') c.hitKey += 1;
          c.keys[pose.frame] = (c.keys[pose.frame] ?? 0) + 1;
          const was = before.get(`${way} ${e.id}`);
          if (was !== undefined && was.step === s - 1 && was.state === state && was.word !== word) c.changedFromTheHeldStepBefore += 1;
          if (JSON.stringify(elite.elitePoseAt(body.clips, mine, now + LATER_SHARE)) !== word) c.anotherLaterInTheTick += 1;
          before.set(`${way} ${e.id}`, { step: s, state, word });
        }
      }
    }
    all.push({ ride, steps: replay.steps, level: replay.level ?? null, seed: replay.seed, playsAgainEqual: true, ...count });
    console.log(`elite held count: ${ride}: ${replay.steps} steps, plays again equal; ${count.elites} elites, ${count.stepsOfAnEliteAlive} steps of an elite alive, held by the rules in ${count.held} ${JSON.stringify(count.heldByState)}`);
    for (const way of WAYS) { const c = count[way]; console.log(`  ${way}: a hit key in ${c.hitKey}; another pose than the held step before in ${c.changedFromTheHeldStepBefore}; another at ${LATER_SHARE} of the tick in ${c.anotherLaterInTheTick}; keys ${JSON.stringify(c.keys)}`); }
  }
} finally {
  await rules.close();
}
mkdirSync(dirname(at(OUT)), { recursive: true });
writeFileSync(at(OUT), JSON.stringify({ made: 'src/world/bodies/big/dev/elite-held-count.mjs', laterShare: LATER_SHARE, rides: all }, null, 1));
console.log(`elite held count: written ${OUT}`);
if (failed) process.exitCode = 1;

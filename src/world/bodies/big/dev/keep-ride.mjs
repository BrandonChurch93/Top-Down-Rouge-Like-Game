// A RIDE IN WHICH THE RIDER KEEPS THE DISTANCE OF A GIANT'S ADDED ATTACK, for the big bodies' dev page (a dev tool
// of the giants' painter; no code of the game, no stored ride).
//
//   node src/world/bodies/big/dev/keep-ride.mjs --level LA6.1 [--rider none] [--seed 20261202] [--window wide]
//        [--plays 3] [--out out/work/giants/rides]
//
// WHY. A giant's added attack (the Giant Hellhound's Pounce Chain, the Giant Iron Juggernaut's Wall Breaker) begins
// only where its When holds on the loop's last place (src/sim/boss/index.ts, beginStep; added-when.mjs says the
// rider's distance there). The riders of bots/ fight a giant from nearer than that When, so in their rides of
// level-ride.mjs the attack is never begun and its painted keys are never seen at play. A knight who keeps the
// distance meets it. This tool rides that knight.
//
// HOW. The ride is a rider's of bots/ as level-ride.mjs records it (the same start, the same mind, the app's
// telling of the view), unedited, to the step a giant's body stands in its fight. From there, while that fight
// stands, the mind's own choices of cards, chests and prompts go on as his, and his STEERING alone is this tool's:
// at each thought of his (bots/policy.ts, thoughtSteps) the heading of his own ring of headings whose place one
// look ahead lies nearest the distance kept, never past the locked ring's wall. The distance kept is read from the
// rules' kit (src/sim/boss/kit.ts, kitOf: by name, none typed): the middle of the When where it has two ends, as
// far as the ring lets him where it has a near end alone. The ride stops when the added attack was told `--plays`
// times and the loop came round again, or the fight is over, or at the guard of the riders' own command
// (bots/play.ts, STEP_GUARD). It is played again from its file and the tool stops unless the two are equal.
//
// Written under out/ (git ignores it; NOT a stored ride, no file of replays/ or judged/ is written):
// <level>-<rider>-keeps-seed-<seed>-<window>.json, a ride with no end where it stopped inside the level; and what
// it met is said. level-ride.mjs with `--rider <rider>-keeps` then reads that file as it lies and writes its facts;
// added-when.mjs says the When met. Reads no clock and no random number; no number of the game is typed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { BOTS, replayName, windowStart } from '../../../../../tools/lib/judged-ride.mjs';

const a = args();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/rides';
if (!OUT.startsWith('out/')) throw new Error('keep-ride: --out is a folder under out/');
if (typeof a.level !== 'string') throw new Error('keep-ride: --level names the level (LA6.1)');
const LEVEL = a.level;
const SEED = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const RIDER = typeof a.rider === 'string' ? a.rider : 'none';
const WINDOW = typeof a.window === 'string' ? a.window : 'wide';
const PLAYS = typeof a.plays === 'string' ? Number(a.plays) : 3;
if (!Number.isInteger(PLAYS) || PLAYS < 1) throw new Error('keep-ride: --plays is a whole count, 1 or more');
// The tool's own two numbers, of no rule of the game: how much a place past the ring's wall costs for each L past
// it, beside a cost of 1 for each L off the distance kept; and what holding the heading he has is worth, in L.
const PAST_WALL = 20;
const KEEP_HEADING = 0.05;
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();

mkdirSync(at(OUT), { recursive: true });
const rules = await openRules();
try {
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  const bots = await rules.load(BOTS);
  const { kitOf } = await rules.load('src/sim/boss/kit.ts');
  const { STEER_GRID } = await rules.load('src/sim/contract/index.ts');
  if (!bots.RIDER_NAMES.includes(RIDER)) throw new Error(`There is no rider "${RIDER}". The riders are: ${bots.RIDER_NAMES.join(', ')}.`);
  const start0 = await windowStart(rules, config(), WINDOW);
  // the start and the mind of a recorded ride, as tools/lib/judged-ride.mjs (recordRide) makes them
  const score = bots.readCardScore(io.read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(io.read(bots.SYSTEMS_FILE), io.read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const barView = bots.barViewOf(start0.hudTop, data, LEVEL, start0.viewOfKind);
  const start = bots.riderStart(RIDER, { level: LEVEL, view: barView.start, modelWay: false, data });
  const run = sim.createSim(structuredClone(start), SEED, start0.capRow, sim.buildModules(), { data, buildCommit: head });
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed: SEED, score, recipes, modelWay: false, lord: bots.levelFactsOf(LEVEL, data).lord });
  const tell = barView.teller();
  const state = run.state;
  const guard = data.level(state.meta.start.level).lengthS * data.stepHz * bots.STEP_GUARD;
  const thought = bots.thoughtSteps(mind);

  /** The added attack of a giant's fight and the distance kept for it; null for a fight that is no giant's or has no When of distance. */
  const addedOf = (own) => {
    const g = kitOf(data, state.meta.level.land).giant;
    if (own.giant === 'Pack Flanker') return { name: g.pounce.name, code: g.pounce.code, fromL: g.pounce.fromL, toL: g.pounce.toL };
    if (own.giant === 'Charger') return { name: g.wallbreaker.name, code: g.wallbreaker.code, fromL: g.wallbreaker.fromL, toL: null };
    if (own.giant === 'Heavy') return { name: g.bulwark.name, code: g.bulwark.code, fromL: null, toL: g.bulwark.withinL };
    return null;
  };
  /** The heading kept: of the ring of headings and standing still, the one whose place one look ahead is nearest the distance kept. */
  const keep = (body, added, sent) => {
    const p = state.rider.pos, ring = state.boss?.ring ?? null;
    const reach = state.build.derived.mountSpeed * mind.senses.lookS;
    let best = { x: 0, y: 0 }, bestCost = Infinity;
    const judge = (sx, sy) => {
      const x = p.x + (sx / STEER_GRID) * reach, y = p.y + (sy / STEER_GRID) * reach;
      const away = Math.hypot(x - body.pos.x, y - body.pos.y);
      let cost = added.fromL !== null && added.toL !== null ? Math.abs(away - (added.fromL + added.toL) / 2)
        : added.fromL !== null ? -away
        : Math.abs(away - added.toL / 2);
      if (ring && ring.locked) cost += PAST_WALL * Math.max(0, Math.hypot(x - ring.x, y - ring.y) - (ring.r - mind.senses.bodyR));
      if (sx === sent.x && sy === sent.y) cost -= KEEP_HEADING;
      if (cost < bestCost) { bestCost = cost; best = { x: sx, y: sy }; }
    };
    judge(0, 0);
    for (let i = 0; i < bots.OWN.headings; i++) {
      const t = (2 * Math.PI * i) / bots.OWN.headings;
      judge(Math.round(Math.cos(t) * STEER_GRID) + 0, Math.round(Math.sin(t) * STEER_GRID) + 0);
    }
    return best;
  };

  let steps = 0, sent = { x: mind.steer.x, y: mind.steer.y };
  let fight = null, stop = '';
  while (state.run.end === null) {
    if (steps >= guard) { stop = `the guard of the riders' command, ${guard} calls of step()`; break; }
    const told = tell?.(state) ?? null;
    const canSteer = state.run.phase === 'live' && !state.run.pause && !state.run.frozen && !state.run.overlay && state.clock.tick % thought === 0;
    let inputs = bots.decide(state, mind);
    const f = state.boss ?? null, own = f?.own ?? null;
    const body = f ? state.enemies.find((e) => e.id === f.enemyId) ?? null : null;
    const added = own && own.kind === 'giant' && body ? addedOf(own) : null;
    if (added) {
      if (fight === null || fight.id !== f.enemyId) fight = { id: f.enemyId, look: body.body, giant: own.giant, added, from: steps + 1, to: steps + 1, told: 0, last: -1, lastPlaces: 0, tellNow: false, toldAt: [], round: false };
      inputs = inputs.filter((i) => i.type !== 'steer');
      if (canSteer) {
        const mine = keep(body, added, sent);
        if (mine.x !== sent.x || mine.y !== sent.y) { inputs.push({ type: 'steer', x: mine.x, y: mine.y }); sent = mine; }
      }
      mind.steer = { x: sent.x, y: sent.y };
    } else {
      for (const i of inputs) if (i.type === 'steer') sent = { x: i.x, y: i.y };
    }
    run.step(told === null ? inputs : [...inputs, told]);
    steps++;
    if (fight !== null) {
      const g = state.boss ?? null, gown = g?.own ?? null;
      const gbody = g ? state.enemies.find((e) => e.id === g.enemyId) ?? null : null;
      if (!g || !gown || !gbody || g.enemyId !== fight.id) { stop = `the fight is over at step ${steps}`; break; }
      fight.to = steps;
      const card = gbody.act?.card ?? '';
      // the rules name the card of an added attack by its code (src/sim/boss/kit.ts, `code`), read here from the kit
      const tellNow = g.pose === 'tell' && card === fight.added.code;
      if (tellNow && !fight.tellNow) { fight.told += 1; fight.toldAt.push(steps); }
      fight.tellNow = tellNow;
      if (gown.step !== fight.last) {
        // the loop stands in a new place: once the added attack was told often enough, the next first place ends the ride
        if (fight.told >= PLAYS && gown.step < fight.last) fight.round = true;
        fight.last = gown.step;
      }
      if (fight.round) { stop = `the added attack was told ${fight.told} times and the loop came round at step ${steps}`; break; }
    }
  }
  if (stop === '') stop = `the run ended: ${JSON.stringify(state.run.end)}`;
  const replay = run.replay();
  const again = checkFile(rules, replay);
  if (!again.equal) throw new Error(`The ride does not play again from its file: ${differenceWords(again)}`);
  const name = replayName(LEVEL, `${RIDER}-keeps`, SEED, WINDOW);
  const path = `${OUT}/${name}`;
  writeFileSync(at(path), JSON.stringify(replay));
  console.log(`keep ride: ${path}: recorded now and played again equal; ${replay.steps} steps, end ${JSON.stringify(replay.end)}; stopped because ${stop}`);
  if (fight === null) console.log('keep ride: NO GIANT with an added attack of distance stood in this ride');
  else console.log(`keep ride: ${fight.look} (${fight.giant}), steps ${fight.from} to ${fight.to}: "${fight.added.name}" (the card ${fight.added.code}) told ${fight.told} times${fight.toldAt.length ? `, first at steps ${fight.toldAt.join(', ')}` : ''}`);
} finally {
  rules.close?.();
}

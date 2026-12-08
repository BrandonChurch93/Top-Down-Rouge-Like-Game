// The big bodies' further moments in the iPad and the two phones (the mapper's O392 and O695, my own remainders):
// the Giant Boar Raider's Warcry Rally, the Captain's Shield-Wall Rally, the Ogre's second loop, and each body frozen.
//   node src/world/bodies/big/dev/window-moments.mjs
//   --windows ipad,phoneUpright,phoneSideways   the windows (these three where none is named)
//   --out out/work/giants/window                another folder under out/ for what it writes
//   --no-stills                                 the rides and the table's moments alone, no picture
//   --seed 20261202                             another seed than the committed replay's (a seed the tree names: the
//                                               judged list's, config/showcase.json); it writes under <out>-seed-<n>
//   --moments "Ogre,hit"                        the moments whose words hold one of these alone (all where absent)
//   --hits                                      each body's hit as well, a still a word of the player's `flashing`
//                                               (on, reduced, off): it needs tools/view.mjs --flashing (kit/REQUESTS.md
//                                               R77, the capture agent's), and says so where the tree's tool has none
//   --level LA1.2                               another level than the committed replay's (a level the data names): the
//                                               rides are recorded on it; a body whose fight the level does not hold
//                                               has no moment there and the tool says NONE (the Hound and the Rammer
//                                               giants and the Houndmaster stand in other levels of their land than the
//                                               committed replay's)
// One tool rules what a window shows (the lead's ruling of Dec 3, 2026, 5:21 PM MT), so nothing of the page of
// this folder is used here: (1) a ride a window is RECORDED on this tree, begun in that window's own shape, by the
// capture agent's own library, unedited (tools/lib/judged-ride.mjs: windowStart, recordRide; the level and the seed
// are the committed replay's, the rider its name's), and played again from its file (tools/lib/replay-run.mjs,
// checkFile); (2) the ride is played in the rules alone and the moments are read from the rules' state: a fight's
// own phase, attack and loop (state.boss.own), an elite's hand (ai.elite) with its card's name, and the steps the
// rules hold a body stunned with `frozen` among the statuses it shows; (3) each still is drawn by tools/view.mjs
// in the ride's own window; (4) the table GIANTS-STILLS.md is written as the capture agent wrote its own (its
// mail of Dec 3, 2026, 5:51 PM MT), so that dev/window-proof.py lays the sheets from it and refuses a still that
// is not the table's.
// Of the times a moment stands in a ride, the one taken is the first with the body as painted whole inside the
// view under the top strip and the knight not over it; where there is none, the first with its feet inside the
// view; where there is none, the first. The row says which. A tell's still is taken at its share of the tell, or
// at the first step after it at which the body's flash of a hit has ended (a body that lost health shows white for
// the plan's HitFlash_s, src/scenes/level/kinds.ts, hitFlashS; reckoned here from the health the rules hold, so the
// painted body is seen and not a white shape); the ice likewise at a step outside a flash where the span has one.
// A still made before for the same ride and step is kept (stills/made.json holds each still's ride).
// The hit (--hits): the step at which the rules send `enemyHit` of the body, not `guarded` (a guarded hit shows a
// spark and no flash, src/scenes/level/model.ts, onEvent), with no hit of it before inside the flash's length and
// the rest the scene keeps between two flashes of one body (kinds.ts, hitFlashS, hitFlashMostPerS), so that the
// scene begins a flash at that very step and the tint under `reduced` its own shorter time (src/world/bodies/plan.ts,
// reducedHitTint); the first such step with the body whole inside, the knight not over it and no ice on it; one
// still a word of `flashing`, the ride and the step the same, so that window-proof.py can hold the three against
// each other inside the body's own box. SEEN before the events were read: a step at which health alone fell showed
// no flash under any word (a guarded hit, or one inside another's rest).
// Everything goes under out/ (git ignores it). No number of the game is typed: the page's own choices are named.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { recordRide, replayName, windowStart } from '../../../../../tools/lib/judged-ride.mjs';

const a = args();
const cfg = config();
/** The seed asked for by word, or null: the committed replay's. Whole, not negative; no seed is made up here. */
const ASKED = a.seed === undefined ? null : Number(a.seed);
if (ASKED !== null && !(Number.isInteger(ASKED) && ASKED >= 0)) { console.error(`window moments: --seed takes a whole number, not "${a.seed}"`); process.exit(1); }
const OUT = `${typeof a.out === 'string' ? a.out : 'out/work/giants/window'}${ASKED === null ? '' : `-seed-${ASKED}`}`;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['ipad', 'phoneUpright', 'phoneSideways'];
for (const n of WINDOWS) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`window moments: there is no window "${n}" in config/showcase.json`); process.exit(1); }
/** The committed replay whose level and seed the rides take, and the rider its name carries. */
const COMMITTED = 'replays/la1-1-none-seed-0.json';
const RIDER = 'none';
/** The status the rules show on a frozen body (src/sim/contract/types.ts, SHOWN_STATUSES). */
const FROZEN = 'frozen';
/** The page's own, as still.mjs and state.mjs have it: where the knight stands over a body, in the body's drawn lengths (here also up to the body's drawn top). */
const SEEN_RIDER = { side: 0.75, below: 1 };
/** The page's own: the ice is looked at from this many steps into a frozen span. */
const FROZEN_IN = 3;
/** The page's own: a body's going or standing is looked at from this many steps into it (a stride under way, a rest settled). */
const GOING_IN = 12;
/** The page's own: how far through a tell the still is taken (the capture agent's table has the same two). */
const SHARE_FIGHT = 0.85;
const SHARE_ELITE = 0.9;
const KEYS = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts;
const TOPS = JSON.parse(readFileSync(at('src/world/bodies/big/tops.json'), 'utf8')).parts;
const BODIES = {
  giant: { part: 'body-la1-giant-boar-raider', elite: false, said: 'Giant Boar Raider' },
  ogre: { part: 'body-la1-siege-breaker-ogre', elite: false, said: 'Siege-Breaker Ogre' },
  captain: { part: 'body-la1-ironclad-captain', elite: true, said: 'Ironclad Captain' },
  hound: { part: 'body-la1-giant-gargoyle-hound', elite: false, said: 'Giant Gargoyle Hound' },
  rammer: { part: 'body-la1-giant-battering-rammer', elite: false, said: 'Giant Battering Rammer' },
  houndmaster: { part: 'body-la1-houndmaster', elite: true, said: 'Houndmaster' },
  jackal: { part: 'body-la4-giant-jackal-raider', elite: false, said: 'Giant Jackal Raider' },
  skitterer: { part: 'body-la4-giant-sand-skitterer', elite: false, said: 'Giant Sand Skitterer' },
  golem: { part: 'body-la4-giant-sandstone-golem', elite: false, said: 'Giant Sandstone Golem' },
  draugr: { part: 'body-la5-giant-frost-draugr', elite: false, said: 'Giant Frost Draugr' },
  stalker: { part: 'body-la5-giant-snow-stalker', elite: false, said: 'Giant Snow Stalker' },
  glacialRam: { part: 'body-la5-giant-glacial-ram', elite: false, said: 'Giant Glacial Ram' },
  redcap: { part: 'body-la7-giant-redcap-cutthroat', elite: false, said: 'Giant Redcap Cutthroat' },
  gloamHound: { part: 'body-la7-giant-gloam-hound', elite: false, said: 'Giant Gloam Hound' },
  blackthorn: { part: 'body-la7-giant-blackthorn-knight', elite: false, said: 'Giant Blackthorn Knight' },
  eyeWheel: { part: 'body-la8-giant-brazen-eye-wheel', elite: false, said: 'Giant Brazen Eye-Wheel' },
  dawnLancer: { part: 'body-la8-giant-dawn-lancer', elite: false, said: 'Giant Dawn Lancer' },
  acolyte: { part: 'body-la8-giant-marble-acolyte', elite: false, said: 'Giant Marble Acolyte' },
  warchief: { part: 'body-la1-skull-banner-warchief', elite: false, said: 'Skull-Banner Warchief' },
};
for (const b of Object.values(BODIES)) { b.look = KEYS[b.part].look; b.top = TOPS[b.part]; b.L = JSON.parse(readFileSync(at(`assets-src/${b.part}/part.json`), 'utf8')).size.L; }
/**
 * The key of a body's sheet that reaches highest (tops.json, `topFrame`: the outline or the rim of a key), as the
 * place of that key among its clip's keys (keys.json): where a moment asks for the body's highest pose.
 */
const TOP_KEY = Object.fromEntries(Object.entries(BODIES).map(([name, b]) => {
  const found = /^(?:edge|rim|flash)-(.+)-(\d+)$/.exec(b.top.topFrame);
  if (!found || !(KEYS[b.part].clips[found[1]] > 0)) throw new Error(`window moments: tops.json names ${b.top.topFrame} as the highest frame of ${b.part}, which is no key of keys.json`);
  return [name, { clip: found[1], nth: Number(found[2]), of: KEYS[b.part].clips[found[1]] }];
}));
/**
 * The moments: the words a row begins with (window-proof.py finds a row by them), the body, and what the rules
 * must say: a tell of the attack the boss module names (src/sim/boss/index.ts, AttackName; null: of any) in a loop, a tell of
 * the elite's card of that place among his cards, or the ice.
 */
const MOMENTS = [
  { words: 'Boar Warcry Rally tell', body: 'giant', attack: 'warcry', loop: (n) => true, loopWords: 'any loop' },
  { words: 'Boar Hook tell', body: 'giant', attack: 'hook', loop: (n) => true, loopWords: 'any loop' },
  { words: 'Boar frozen', body: 'giant', frozen: true },
  { words: 'Ogre second loop Breaker Charge tell', body: 'ogre', attack: 'charge', loop: (n) => n > 0, loopWords: 'after the first loop' },
  { words: 'Ogre second loop Overhead Smash tell', body: 'ogre', attack: 'smash', loop: (n) => n > 0, loopWords: 'after the first loop' },
  { words: 'Ogre second loop Quake Stomp tell', body: 'ogre', attack: 'quake', loop: (n) => n > 0, loopWords: 'after the first loop' },
  { words: 'Ogre frozen', body: 'ogre', frozen: true },
  { words: 'Captain Shield-Wall Rally tell', body: 'captain', card: 'Shield-Wall Rally' },
  { words: 'Captain Shield-Wall Rally strike', body: 'captain', card: 'Shield-Wall Rally', hand: 'strike', key: TOP_KEY.captain },
  { words: 'Captain frozen', body: 'captain', frozen: true },
  { words: 'Houndmaster Kennel Call tell', body: 'houndmaster', card: 'Kennel Call' },
  { words: 'Houndmaster Chain-Collar Lash tell', body: 'houndmaster', card: 'Chain-Collar Lash', key: TOP_KEY.houndmaster },
  { words: 'Houndmaster frozen', body: 'houndmaster', frozen: true },
  { words: 'Boar hit', body: 'giant', hit: true },
  { words: 'Ogre hit', body: 'ogre', hit: true },
  { words: 'Captain hit', body: 'captain', hit: true },
  { words: 'Hound hit', body: 'hound', hit: true },
  { words: 'Rammer hit', body: 'rammer', hit: true },
  { words: 'Houndmaster hit', body: 'houndmaster', hit: true },
  // the giants of lands 4, 5, 7 and 8, each in its own level of its land (--level): a tell of any attack of its fight, and its hit
  ...[['Jackal', 'jackal'], ['Skitterer', 'skitterer'], ['Golem', 'golem'], ['Draugr', 'draugr'], ['Stalker', 'stalker'], ['Glacial Ram', 'glacialRam'],
    ['Redcap', 'redcap'], ['Gloam Hound', 'gloamHound'], ['Blackthorn Knight', 'blackthorn'],
    ['Eye-Wheel', 'eyeWheel'], ['Dawn Lancer', 'dawnLancer'], ['Marble Acolyte', 'acolyte']].flatMap(([word, body]) => [
    { words: `${word} giant tell`, body, attack: null, loop: (n) => true, loopWords: 'any loop' },
    { words: `${word} giant hit`, body, hit: true },
    // a hit that lands while the fight rests or walks up: there alone the flinch's own keys show (big.ts, poseAt)
    { words: `${word} giant flinch`, body, hit: true, phases: ['rest', 'approach'] },
  ]),
  // the Skull-Banner Warchief at play (LA1.6, 8, 9 and 10 hold his fight; --level): a fight of a role, so the attack
  // is the code of the card played (ownOf): a tell of each card of his loop, the strikes of W2 and W3, and the
  // standard's raising (the pose `raise`, no card)
  { words: 'Warchief W1 tell', body: 'warchief', attack: 'W1', loop: (n) => true, loopWords: 'any loop' },
  { words: 'Warchief W2 tell', body: 'warchief', attack: 'W2', loop: (n) => true, loopWords: 'any loop' },
  { words: 'Warchief W2 strike', body: 'warchief', attack: 'W2', phase: 'strike', loop: (n) => true, loopWords: 'any loop' },
  { words: 'Warchief W3 tell', body: 'warchief', attack: 'W3', loop: (n) => true, loopWords: 'any loop' },
  { words: 'Warchief W3 strike', body: 'warchief', attack: 'W3', phase: 'strike', loop: (n) => true, loopWords: 'any loop' },
  { words: 'Warchief raises the standard', body: 'warchief', attack: null, phase: 'raise', loop: (n) => true, loopWords: 'any loop' },
  // his walk and his rest (the lead's row of Dec 5, 2026, 6:19 PM MT: "two stills of his WALK and his REST by the
  // standard"): the phases in which the rules walk him (to the one place of his standard before his loop, back
  // toward the banner after a Reave) while he goes, and his rest while he stands; `going` is the rules' own word
  // of it, his velocity, which the scene hands the painter as the item's speed (src/scenes/level/model.ts)
  { words: 'Warchief walks to his place', body: 'warchief', attack: null, phase: 'toPlace', going: true, loop: (n) => true, loopWords: 'any loop' },
  { words: 'Warchief walks back to his standard', body: 'warchief', attack: null, phase: 'back', going: true, loop: (n) => true, loopWords: 'any loop' },
  { words: 'Warchief rests by his standard', body: 'warchief', attack: null, phase: 'rest', going: false, loop: (n) => true, loopWords: 'any loop' },
].filter((m) => (a.hits !== undefined || !m.hit) && (typeof a.moments !== 'string' || a.moments.split(',').some((w) => m.words.includes(w.trim()))));
if (MOMENTS.length === 0) { console.error(`window moments: no moment holds one of "${a.moments}"${a.hits === undefined ? ' (the hits are made with --hits)' : ''}`); process.exit(1); }
/** The words of the player's `flashing` a hit is drawn under, the setting's start first (tools/view.mjs draws under it where no word is given). */
const FLASHINGS = ['on', 'reduced', 'off'];

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const r3 = (n) => Math.round(n * 1000) / 1000;
const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).stdout.trim();
const committed = JSON.parse(readFileSync(at(COMMITTED), 'utf8'));
/** The rides' seed: the one asked for, else the committed replay's. */
const SEED = ASKED ?? committed.seed;
/** The rides' level: the one asked for by word, else the committed replay's. */
const LEVEL = typeof a.level === 'string' ? a.level : committed.start.level;
mkdirSync(at(OUT, 'stills'), { recursive: true });

/** What stands of a body at a step, for a row: the view shown, the places, and whether it is whole inside and the knight over it. */
function seenOf(st, e, body, step, strip) {
  // the top strip at this step: its share of the ride's start view (the camera's one number, the window's strip times the zoom)
  const v = st.view, r = st.rider.pos, top = strip * v.h;
  const dx = e.pos.x - v.x, dy = e.pos.y - v.y;
  const feet = Math.abs(dx) <= v.w / 2 && dy >= -v.h / 2 + top && dy <= v.h / 2;
  const whole = Math.abs(dx) + body.top.sideL <= v.w / 2 && dy - body.top.topL >= -v.h / 2 + top && dy <= v.h / 2;
  // the knight over the body: to a side as the page has it, and from the body's drawn top down to below its feet
  // (SEEN in the upright phone's still of the Smash's tell: the scene draws the knight over a body he stands behind too)
  const covered = Math.abs(r.x - e.pos.x) <= SEEN_RIDER.side * body.L && r.y - e.pos.y >= -body.top.topL && r.y - e.pos.y <= SEEN_RIDER.below * body.L;
  return { step, tick: st.clock.tick, id: e.id, view: { w: r3(v.w), h: r3(v.h), x: r3(v.x), y: r3(v.y), hudTop: r3(top) }, body: { x: r3(e.pos.x), y: r3(e.pos.y) }, rider: { x: r3(r.x), y: r3(r.y) }, feet, whole, covered };
}
/** The frame's phase while a role fights (src/sim/boss/role.ts; dev.ts, ROLE_PHASE). */
const ROLE_PHASE = 'role';
/**
 * The fight's own state of the rules (state.boss.own), or null. A fight of a role holds the one word `role` as its
 * phase and the role's bag under its own key: it is said in the words the scene's item carries, as dev.ts says it
 * (own): the fight's pose, the body's own act, its end and its card's code.
 */
function ownOf(st) {
  const fight = st.boss ?? null;
  if (fight === null) return null;
  const o = fight.own ?? null;
  if (o === null || o.phase !== ROLE_PHASE) return o;
  const act = st.enemies.find((x) => x.id === fight.enemyId)?.act;
  return { phase: fight.pose ?? '', until: act?.until ?? 0, attack: act?.card ?? '', loop: o.loop ?? 0, step: o.step ?? 0, rose: false };
}
/** The time taken of a moment's times: whole and the knight not over it; else its feet inside; else the first. */
function taken(times) {
  const clear = times.find((t) => t.whole && !t.covered), feet = times.find((t) => t.feet);
  const t = clear ?? feet ?? times[0] ?? null;
  if (!t) return null;
  const nth = times.indexOf(t);
  return { ...t, nth, of: times.length, why: clear ? 'the first time it is whole inside the view under the top strip and the knight not over it' : feet ? 'never whole inside with the knight not over it; the first time its feet stand inside the view' : 'its feet never stand inside the view at that tick; the first time' };
}

const rules = await openRules();
const rides = [];
try {
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  const captain = (await rules.load('src/world/bodies/big/captain.ts')).captainBody();
  const houndmaster = (await rules.load('src/world/bodies/big/houndmaster.ts')).houndmasterBody();
  /** The name of an elite's card by its place among his cards: each elite's own (the Captain's, the Houndmaster's). */
  const ELITES = { captain, houndmaster };
  const cardName = (body, i) => ELITES[body]?.clips.attacks[i]?.names[0] ?? '';
  const kinds = await rules.load('src/scenes/level/kinds.ts');
  const flashTicks = sim.ticksOf(kinds.hitFlashS());
  /** The ticks a hit must stand clear of the one before it for the scene to begin a flash at it: the flash's length and the rest between two. */
  const flashClear = flashTicks + sim.ticksOf(1 / kinds.hitFlashMostPerS());
  const LOOKS = new Set(Object.values(BODIES).map((b) => b.look));
  for (const window of WINDOWS) {
    // (1) the ride of this tree, begun in the window's own shape
    const start = await windowStart(rules, cfg, window);
    const name = replayName(LEVEL, RIDER, SEED, window);
    const path = `${OUT}/${name}`;
    let replay;
    // a ride kept under out/ is taken again where this tree's rules play it equal from its file; else one is recorded
    const kept = existsSync(at(path)) ? JSON.parse(readFileSync(at(path), 'utf8')) : null;
    if (kept && kept.dataHash === data.hash && checkFile(rules, kept).equal) { replay = kept; console.log(`window moments: ${window}: the ride kept under out/ (recorded at ${String(kept.buildCommit).slice(0, 8)}) plays again equal on this tree`); }
    else {
      replay = await recordRide(rules, io, { level: LEVEL, rider: RIDER, seed: SEED, start, buildCommit: head });
      const again = checkFile(rules, replay);
      if (!again.equal) throw new Error(`The ride of ${window} does not play again from its file: ${differenceWords(again)}`);
      writeFileSync(at(path), JSON.stringify(replay));
      console.log(`window moments: ${window}: the ride recorded and played again equal`);
    }
    if (replay.dataHash !== data.hash) throw new Error(`The ride ${path} is of data ${String(replay.dataHash).slice(0, 8)}, this tree's is ${data.hash.slice(0, 8)}`);
    console.log(`window moments: ${window}: ${path}, cap row ${replay.capRow}, family ${start.family}, start view ${r3(replay.start.view.w)} x ${r3(replay.start.view.h)} (hudTop ${r3(replay.start.view.hudTop)}), ${replay.steps} steps, end ${JSON.stringify(replay.end).slice(0, 120)}`);

    // (2) the rules alone: the times of each moment
    const by = new Map();
    for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
    const times = Object.fromEntries(MOMENTS.map((m) => [m.words, []]));
    const tells = new Map(); // a tell in hand: the key of the moment and the body's id, to its start, end and whether its still is noted
    const spans = Object.fromEntries(MOMENTS.filter((m) => m.frozen).map((m) => [m.words, []]));
    const loops = {};
    const said = {}; // a body of a fight to the phases and attacks the rules held it in, each once, as they came
    const hit = new Map();
    const blow = new Map(); // a body's id to the world tick of its last hit that was not guarded, and of the one before it
    const strip = replay.start.view.hudTop / replay.start.view.h;
    for (let s = 1; s <= replay.steps; s++) {
      const sent = run.step(by.get(s - 1) ?? []).events;
      const st = run.state, now = st.clock.tick;
      const struck = new Set();
      for (const ev of sent) {
        if (ev.type !== 'enemyHit' || ev.guarded === true || struck.has(ev.id)) continue;
        struck.add(ev.id);
        blow.set(ev.id, { at: now, before: blow.get(ev.id)?.at ?? -Infinity });
      }
      // the tick each of the bodies last lost health: its flash of a hit stands flashTicks from it
      for (const e of st.enemies) {
        if (!LOOKS.has(e.body)) continue;
        const was = hit.get(e.id);
        hit.set(e.id, { hp: e.hp, at: was && e.hp < was.hp ? now : was ? was.at : -Infinity, lost: was && e.hp < was.hp ? was.hp - e.hp : 0 });
      }
      for (const m of MOMENTS) {
        const body = BODIES[m.body];
        const own = ownOf(st);
        const these = body.elite
          ? st.enemies.filter((x) => x.body === body.look && x.hp > 0)
          : st.enemies.filter((x) => st.boss && x.id === st.boss.enemyId && x.body === body.look && x.hp > 0);
        for (const e of these) {
          const flash = now - (hit.get(e.id)?.at ?? -Infinity) <= flashTicks;
          if (m.hit) {
            // the step of a hit not guarded, clear of the one before it, the body not held in ice (the ice is another moment's)
            const b = struck.has(e.id) ? blow.get(e.id) : null;
            if (b && now - b.before > flashClear && !(e.shown ?? []).includes(FROZEN) && (!m.phases || (own !== null && m.phases.includes(own.phase)))) times[m.words].push({ ...seenOf(st, e, body, s, strip), said: `${body.said}${body.elite ? ` (enemy ${e.id})` : ''}: the rules sent enemyHit of it, not guarded, at this step (world tick ${now}); ${Number.isFinite(b.before) ? `its hit before stands ${now - b.before} ticks back` : 'its first hit'}, the flash and the rest between two are ${flashClear} ticks; ${r3(hit.get(e.id)?.lost ?? 0)} of its health taken, ${r3(e.hp)} left${body.elite || own === null ? '' : `; the fight's phase ${own.phase}`}` });
            continue;
          }
          if (m.frozen) {
            if (!(e.stunUntil > now && (e.shown ?? []).includes(FROZEN))) continue;
            const list = spans[m.words], last = list[list.length - 1];
            const span = last && last.id === e.id && last.to === s - 1 ? last : (list.push({ id: e.id, from: s, to: s, seen: [] }), list[list.length - 1]);
            span.to = s;
            if (s >= span.from + FROZEN_IN) span.seen.push({ ...seenOf(st, e, body, s, strip), flash, phase: body.elite ? `the hand ${e.ai?.elite?.st ?? 'none'}` : own ? `the fight's phase ${own.phase}${own.attack ? ` of ${own.attack}` : ''}` : `the stage ${st.boss?.stage ?? 'none'}` });
            continue;
          }
          let tell = null;
          if (body.elite) {
            const bag = e.ai?.elite;
            if (bag && bag.st === (m.hand ?? 'tell') && cardName(m.body, bag.card) === m.card) tell = { until: bag.until, said: `${m.hand ?? 'tell'} of ${m.card} (card ${bag.card})` };
          } else if (own && st.boss.stage === 'fight') {
            loops[m.body] = Math.max(loops[m.body] ?? 0, own.loop ?? 0);
            (said[m.body] ??= new Set()).add(`${own.phase}${own.attack ? ` of ${own.attack}` : ''}`);
            // a moment that names a phase of the fight is taken in that phase; a tell where none is named
            const goes = Math.hypot(e.vel?.x ?? 0, e.vel?.y ?? 0) > 0;
            if (own.phase === (m.phase ?? 'tell') && (m.attack === null || own.attack === m.attack) && m.loop(own.loop ?? 0) && (m.going === undefined || m.going === goes)) tell = { until: own.until, said: `${m.phase ?? 'tell'} of ${own.attack === '' ? 'no attack' : own.attack}, loop ${own.loop} step ${own.step}${own.rose ? ', risen' : ''}` };
          }
          const key = `${m.words}\n${e.id}`;
          if (tell === null) { tells.delete(key); continue; }
          let hand = tells.get(key);
          if (!hand || hand.until !== tell.until) { hand = { from: now, until: tell.until, noted: false }; tells.set(key, hand); }
          // a moment of his going or his standing is taken once he has gone or stood so for GOING_IN steps, outside a flash of a hit
          if (m.going !== undefined) {
            if (!hand.noted && now >= hand.from + GOING_IN && !flash) {
              hand.noted = true;
              times[m.words].push({ ...seenOf(st, e, body, s, strip), flash, said: `${body.said}: ${tell.said}, ${m.going ? 'going' : 'standing'} since tick ${hand.from}, ${now - hand.from} ticks` });
            }
            continue;
          }
          // a moment that names a key is taken in the middle of that key's share of the hand (the keys of a clip share its time evenly)
          const share = m.key ? (m.key.nth - 0.5) / m.key.of : body.elite ? SHARE_ELITE : SHARE_FIGHT;
          const due = hand.from + Math.floor((hand.until - hand.from) * share);
          if (!hand.noted && now >= due && (!flash || now >= hand.until - 1)) {
            hand.noted = true;
            times[m.words].push({ ...seenOf(st, e, body, s, strip), flash, said: `${body.said}${body.elite ? ` (enemy ${e.id})` : ''}: ${tell.said}, ${Math.round(share * 100)} percent through${now > due ? ` and ${now - due} ticks on` : ''}${flash ? ', IN ITS FLASH OF A HIT to the end of it' : now > due ? ', its flash of a hit ended' : ''} (${body.elite ? m.hand ?? 'tell' : m.phase ?? 'tell'} from tick ${hand.from} to ${hand.until})` });
          }
        }
      }
    }
    // the ice: of each span the first step whole and clear, else the first with its feet inside, else its middle
    for (const m of MOMENTS.filter((x) => x.frozen)) {
      for (const sp of spans[m.words]) {
        const t = sp.seen.find((x) => x.whole && !x.covered && !x.flash) ?? sp.seen.find((x) => x.whole && !x.covered) ?? sp.seen.find((x) => x.feet && !x.flash) ?? sp.seen.find((x) => x.feet) ?? sp.seen[Math.floor(sp.seen.length / 2)];
        if (t) times[m.words].push({ ...t, said: `${BODIES[m.body].said}${BODIES[m.body].elite ? ` (enemy ${sp.id})` : ''}: stunned with \`${FROZEN}\` shown, steps ${sp.from} to ${sp.to}, ${t.phase}${t.flash ? ', IN ITS FLASH OF A HIT' : ''}` });
      }
    }
    const rows = [];
    for (const m of MOMENTS) {
      const t = taken(times[m.words]);
      if (!t) { console.log(`window moments: ${window}: ${m.words}: NONE in this ride${m.hit ? ' (the rules send no hit of it that stands clear of the one before)' : m.frozen ? ' (the rules never hold it frozen)' : m.attack !== undefined ? ` (the fight's highest loop: ${loops[m.body] ?? 'no fight'}${said[m.body] ? `; the rules held it in: ${[...said[m.body]].join(', ')}` : ''})` : ''}`); continue; }
      console.log(`window moments: ${window}: ${m.words}: step ${t.step}, tick ${t.tick}, time ${t.nth} of ${t.of}: ${t.why}`);
      if (m.hit) for (const flashing of FLASHINGS) rows.push({ moment: `${m.words}, Flashing ${flashing}`, flashing, ...t });
      else rows.push({ moment: m.words, ...t });
    }
    rides.push({ window, name, path, replay: { buildCommit: replay.buildCommit, capRow: replay.capRow, view: replay.start.view, steps: replay.steps, end: replay.end, sha256: sha(readFileSync(at(path))) }, rows });
  }
} finally { await rules.close(); }

// (3) the stills, by the capture agent's tool, each ride in its own window
let failed = false;
const MADE = `${OUT}/stills/made.json`;
const made_ = existsSync(at(MADE)) ? JSON.parse(readFileSync(at(MADE), 'utf8')) : {};
if (a['no-stills'] === undefined) {
  for (const ride of rides) {
    for (const row of ride.rows) {
      // the capture agent's own name of a view's file: the word of `flashing` in it where it is not the setting's start
      const word = row.flashing === undefined || row.flashing === FLASHINGS[0] ? null : row.flashing;
      const file = `${ride.name.replace(/\.json$/, '')}-s${row.step}-${ride.window}${word === null ? '' : `-flashing-${word}`}.png`;
      if (made_[file] === ride.replay.sha256 && existsSync(at(OUT, 'stills', file))) {
        row.file = file;
        row.sha256 = sha(readFileSync(at(OUT, 'stills', file)));
        console.log(`window moments: ${ride.window}: ${row.moment}: ${file}  ${row.sha256.slice(0, 12)}  kept, made before of this ride`);
        continue;
      }
      const made = spawnSync(process.execPath, [at('tools/view.mjs'), '--replay', ride.path, '--tick', String(row.step), '--window', ride.window, ...(word === null ? [] : ['--flashing', word]), '--out', `${OUT}/stills`], { cwd: at('.'), encoding: 'utf8', maxBuffer: 1 << 26 });
      if (made.status !== 0 || !existsSync(at(OUT, 'stills', file))) { failed = true; console.error(`window moments: ${ride.window}: ${row.moment}: tools/view.mjs wrote no still (exit ${made.status}): ${(made.stderr || made.stdout).trim().split('\n').slice(-3).join(' | ')}`); continue; }
      row.file = file;
      row.sha256 = sha(readFileSync(at(OUT, 'stills', file)));
      made_[file] = ride.replay.sha256;
      writeFileSync(at(MADE), JSON.stringify(made_, null, 1));
      console.log(`window moments: ${ride.window}: ${row.moment}: ${file}  ${row.sha256.slice(0, 12)}`);
    }
  }
}

// (4) the table, in the capture agent's own form
const lines = [
  `# Stills for the giants' painter, made by the giants' painter: ${LEVEL}, rider ${RIDER}, seed ${SEED}, each ride BEGUN in its window's own shape`,
  '',
  `Tree: ${head}. All MEASURED by src/world/bodies/big/dev/window-moments.mjs: the rides by recordRide and windowStart of tools/lib/judged-ride.mjs, each played again equal from its file; the moments read from the rules' state of each ride played again headless; the stills by tools/view.mjs in the ride's own window (the build of this tree, the packs of public/assets/ as the tree holds them).`,
  '',
  'View: size w x h and middle (x, y) of State.view (the rectangle really shown, world units). Body and rider: pos of the rules\' state.',
  '',
];
for (const ride of rides) {
  lines.push(`## ${ride.window}: ${ride.name}, cap row ${ride.replay.capRow}, start view ${r3(ride.replay.view.w)} x ${r3(ride.replay.view.h)} (hudTop ${r3(ride.replay.view.hudTop)}), ${ride.replay.steps} steps, recorded at ${String(ride.replay.buildCommit).slice(0, 8)}, ride sha256 ${ride.replay.sha256.slice(0, 12)}`, '');
  lines.push('| moment | still (stills/) | sha256 | step | world tick | view w x h | view middle | body | rider | read from the state |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const row of ride.rows.filter((x) => x.file)) {
    lines.push(`| ${row.moment} | ${row.file} | ${row.sha256.slice(0, 12)} | ${row.step} | ${row.tick} | ${row.view.w} x ${row.view.h} | (${row.view.x}, ${row.view.y}) | (${row.body.x}, ${row.body.y}) | (${row.rider.x}, ${row.rider.y}) | ${row.said}; time ${row.nth} of ${row.of}: ${row.why}; the strip ${row.view.hudTop} L of the view at that step${row.covered ? '; the knight stands over it' : ''} |`);
  }
  lines.push('');
}
writeFileSync(at(OUT, 'stills', 'GIANTS-STILLS.md'), lines.join('\n'));
writeFileSync(at(OUT, 'FACTS-window.json'), JSON.stringify({ tree: head, rides }, null, 1));
console.log(`window moments: ${OUT}/stills/GIANTS-STILLS.md and ${OUT}/FACTS-window.json written${failed ? '; SOME STILLS FAILED' : ''}`);
process.exit(failed ? 1 : 0);

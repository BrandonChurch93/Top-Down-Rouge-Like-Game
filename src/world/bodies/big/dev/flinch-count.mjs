// WHERE THE THREE BAKED FLINCH KEYS OF A BIG BODY ARE NAMED, counted over whole rides in the rules alone (no page,
// no picture): the lead's ruling of Dec 6, 2026, 6:20 AM MT, (b): "COUNTED over every judged and stored ride in
// which these two fight ... the steps that name a flinch key".
//
//   node src/world/bodies/big/dev/flinch-count.mjs judged/la1-1-none-seed-20261202-wide.json replays/la1-1-all-seed-0.json
//   --out out/work/giants/flinch-count.json     where the same is written as JSON (under out/, git ignores it)
//   --steps enemy_la1_brigand_quarrelmaster     also, for each fight of the body by that look, a row a step in the JSON
//                                               (`rows`): the step, the rules' tick, the fight's word, the speed, the hold,
//                                               the key and the clip its code named, whether a blow of it was sent on that
//                                               step (a hit no guard halved and no tick of a status), whether that blow
//                                               begins a flash by the scene's rest between two, whether a status's tick
//                                               was sent, the view the rules show and where it and the rider stand;
//                                               and after its death a row a step for as long as the scene lays its dead
//                                               body (big.ts, deathTicks) and AFTER more: what the dead item's pose names.
//                                               With --share 1 the keys are those of the capture's pictures: it draws
//                                               the state as it is (src/capture/game-interface.ts, gamePng, `alpha` 1).
//                                               A sheet tool finds the game's own frames of a moment by these steps
//                                               (dev/at-play-sheet.py). ON A STEP THE SCENE HANDS THE ITEM A COUNT OF
//                                               ITS CRANK (src/scenes/level/crank-wind.ts, crankSpinOf: the scene's own
//                                               reading of the fight's bag, asked here as the scene asks it) the row
//                                               holds `crank` too: the count, and the picture of the bow the body's code
//                                               names with that count handed (./layered.ts, bowAt) at the rules' aim for
//                                               a body that looks the aim's way (as dev/crank-strip.mjs takes it: the
//                                               scene's facing with its dead zone is the scene's, so the LAYER named may
//                                               be the other near straight up or down; the place of the turn is the
//                                               count's alone). A row of a step with no count holds no `crank`.
//   --ground                                    also, for each fight, what its body's own feet feel of the map (`ground` in
//                                               the JSON, a line in the print): the map's shape (src/sim/field/maps.ts,
//                                               mapShape) and whether the field wrote walls of the map (state.field.bounds);
//                                               over the steps the fight has a ring and its body lives, of the solids the
//                                               bosses' footing hands it (src/sim/boss/role.ts, footingOf: the standing
//                                               solids of the field's list about the window, the map's own walls left
//                                               out): those of which any part lies inside the ring's wall, by class; the
//                                               least clear ground between its body's edge and one of them, and the step;
//                                               the steps that gap is within the feelers' length, and those it is nothing
//                                               or less; and the least clear ground to a wall of the map
//   --share 0                                   the part of the next tick the pose is asked at (0 to 1; 0 unless --keys)
//   --keys out/work/giants/keys-boar-after/KEYS-fight0-wide.json   with ONE ride: the record `still.mjs --keys` wrote of
//                                               the same ride, step by step as the page drew it; every painted step
//                                               of it is held against the key counted here, and the first that
//                                               differ are printed (how this count is known to be the drawn one)
//
// Each ride is played again from its file by the capture's own library, unedited (tools/lib/replay-run.mjs:
// checkFile; a ride that does not end as recorded on this tree is REFUSED by name and not counted). Then it is
// stepped in the rules, and on every step a fight stands the moment of the fight's body is made AS THE SCENE
// MAKES ITS ITEM (src/scenes/level/model.ts: `speed` the length of Enemy.vel; `state` the fight's pose, else
// Enemy.act.state; `stateSince`, `until`, `card` of Enemy.act; `hitAt` the tick of its last `enemyHit` no guard
// halved and no tick of a status (the scene's `blow`); `since` its onScreenTick; open by the fight; `held` its bit of a stun, stunUntil past the tick; no
// `first`: the scene says none and the dev page hands none on since Dec 6, 2026) and handed to the body's own code (BigBody.poseAt, or
// bigPoseAt of its clips: the call its painter makes). Counted, by the word of the fight's pose:
//   - the steps; those with a speed of 0; those in which the rules hold the body (Enemy.stunUntil above the tick:
//     a Freeze or a stun);
//   - the steps a flinch key is named, and of them: held by the rules; its body meeting the rider's (the giant's
//     walk stops there, src/sim/boss/index.ts, walk); neither; a pose of the body's own that stands on a flinch
//     key (the Quarrelmaster's jam) is no flinch and is counted apart, by the name of its clip;
//   - THE DYING: the body's last step alive, then its death's hitstop as the scene lays a dead body (layDead:
//     speed 0, the last hit's tick, `deadAt`, no state; and the bit of the hold where it died inside a Freeze,
//     the rules having shown it frozen on its last tick alive, src/scenes/level/bodies.ts, DeadBody.frozen: so
//     its hitstop stands in the held key as in the game; and, since the scene builder's 8993eec9 and badd7e30
//     of Dec 8, 2026, the bit `open` where its fight was open on it at its last step alive AND its word there
//     was the opening's, DeadBody.open, STATE_OPENING: so its hitstop and its fall are asked as the game asks
//     them; a death in an open recovery, a wall stun or a wrong foot says no bit): the ticks of the hitstop
//     that name a flinch key.
// What it does NOT say: whether the body stood inside the window on a step (the page's record says that), and
// the part of a tick the scene draws between two steps (--share). Of a body of two layers (./layered.ts, the
// Quarrelmaster) the key counted is its body's layer as `lay` names it; the dev page's record holds another word
// of it (the pose's), so --keys is not for him.
// No number of the game is typed: the times are the bodies' clips' and the data's.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { args, at } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';

const a = args();
const RIDES = a._;
if (RIDES.length === 0) throw new Error('Name the rides: node src/world/bodies/big/dev/flinch-count.mjs <ride.json> ...');
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/flinch-count.json';
const KEYS = typeof a.keys === 'string' ? a.keys : null;
if (KEYS !== null && RIDES.length !== 1) throw new Error('--keys holds ONE ride against its drawn record');
// The part of a tick the pose is asked at: the scene hands its painter the tick and the draw's share of the next
// (0 up to 1 at play); `still.mjs --keys` draws every step at the share 1, so the record is held at 1.
const SHARE = a.share !== undefined ? Number(a.share) : KEYS !== null ? 1 : 0;
if (!(SHARE >= 0 && SHARE <= 1)) throw new Error('--share is 0 to 1');
// `--free`: the moment says no hold (the bodies' code as it was before a held giant held his key), to count what
// that code named. Without it the moment says the hold as the scene's item does (its bit of a stun: stunUntil
// past the tick), and the painter's default moment reads it (big.ts, bigMomentOf with FLAG.stunned).
const FREE = a.free !== undefined && a.free !== false;
const STEPS = typeof a.steps === 'string' ? a.steps : null;
const GROUND = a.ground !== undefined && a.ground !== false;
/** The steps a row is written after a dead body's last drawn tick (--steps): a measure of this tool. */
const AFTER = 6;
const r4 = (n) => Math.round(n * 10000) / 10000;
// A second share of the tick, at which a held step's key is asked again: a held body shows one key at every share.
const SECOND_SHARE = 3 / 4;
/** The word of a stand open, as the scene has it (src/scenes/level/bodies.ts, STATE_OPENING): the one word the scene keeps the bit `open` of a death for. */
const OPENING = 'opening';
/** A key's clip: its name less its number. */
const clipOf = (frame) => { const cut = frame.lastIndexOf('-'); return cut > 0 && /^\d+$/.test(frame.slice(cut + 1)) ? frame.slice(0, cut) : frame; };

const rules = await openRules();
const all = [];
let failed = false;
try {
  const { sim, data } = rules;
  // the folder's own front first: a body's file loaded before it meets the circle of its imports half made
  await rules.load('src/world/bodies/big/index.ts');
  const big = await rules.load('src/world/bodies/big/big.ts');
  const kinds = await rules.load('src/scenes/level/kinds.ts');
  /** The big bodies of the first land's fights, by the look the scene's item names. */
  const MAKERS = [
    ['src/world/bodies/big/giant.ts', 'giantBody'], ['src/world/bodies/big/ogre.ts', 'ogreBody'], ['src/world/bodies/big/fox.ts', 'foxBody'],
    ['src/world/bodies/big/badger.ts', 'badgerBody'], ['src/world/bodies/big/warchief.ts', 'warchiefBody'], ['src/world/bodies/big/quarrelmaster.ts', 'quarrelmasterBody'],
    ['src/world/bodies/big/flanker.ts', 'flankerGiantBody'], ['src/world/bodies/big/charger.ts', 'chargerGiantBody'],
  ];
  const BODIES = new Map();
  for (const [file, make] of MAKERS) { const b = (await rules.load(file))[make](); BODIES.set(b.id, b); }
  const riderR = data.number('rider_body_radius_L');
  const layered = await rules.load('src/world/bodies/big/layered.ts');
  // --steps: the count of a crank that still spins, as the scene hands it to the item (its own function)
  const crankWind = STEPS !== null ? await rules.load('src/scenes/level/crank-wind.ts') : null;
  /** The bow's picture a body of two layers names with the scene's count handed: undefined where the scene says none or the body lays no bow. */
  const crankOf = (body, m, fight, act, now) => {
    const spin = crankWind.crankSpinOf(fight);
    if (spin === undefined || typeof body.lay !== 'function' || !body.layers) return undefined;
    const dir = act?.dir ?? { x: 0, y: 0 }, angle = dir.x !== 0 || dir.y !== 0 ? Math.atan2(dir.y, dir.x) : 0;
    const told = { ...m, spin }, laid = body.lay(layered.layeredPoseAt(body, told, now), told, layered.aimOf(angle, Math.cos(angle) < 0 ? -1 : 1, layered.aimMarginRad()), now);
    if (!laid.bow) return undefined;
    const bow = layered.bowAt(body.layers, laid.bow.rad, laid.bow.turn, laid.bow.of);
    return { left: spin, picture: bow.frame, steep: bow.steep };
  };
  // --ground: the map's shape, the bosses' footing and the contract's gap to a solid, each its owner's own call
  const maps = GROUND ? await rules.load('src/sim/field/maps.ts') : null;
  const role = GROUND ? await rules.load('src/sim/boss/role.ts') : null;
  const solidsOf = GROUND ? await rules.load('src/sim/contract/solids.ts') : null;
  // a body of two layers (./layered.ts): the key of its body's layer as its painter lays it (layeredPoseAt, then `lay`); the aim turns the bow alone, 0 here
  const poseOf = (body, m, now) => {
    if (typeof body.lay === 'function') { const pose = layered.layeredPoseAt(body, m, now); return { ...pose, frame: body.lay(pose, m, 0, now).body }; }
    return body.poseAt ? body.poseAt(m, now) : big.bigPoseAt(body.clips, m, now);
  };
  const drawn = KEYS === null ? null : JSON.parse(readFileSync(at(KEYS), 'utf8'));

  for (const ride of RIDES) {
    if (!existsSync(at(ride))) throw new Error(`No ride ${ride}`);
    const replay = JSON.parse(readFileSync(at(ride), 'utf8'));
    if (replay.dataHash !== data.hash) { failed = true; all.push({ ride, refused: `the ride is of data ${String(replay.dataHash).slice(0, 8)}, this tree's is ${data.hash.slice(0, 8)}` }); console.log(`flinch count: ${ride}: REFUSED: of other data`); continue; }
    const check = checkFile(rules, replay);
    if (!check.equal) { failed = true; all.push({ ride, refused: differenceWords(check) }); console.log(`flinch count: ${ride}: REFUSED: it does not play again as recorded on this tree: ${differenceWords(check)}`); continue; }
    const by = new Map();
    for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
    const hitAt = new Map(), flashAt = new Map(), began = new Set();
    const flashEvery = sim.ticksOf(1 / kinds.hitFlashMostPerS());
    const fights = []; // one a fight's body, as they came
    let cur = null; // the fight's body in hand: { id, look, body, words, last }
    let tail = null; // --steps: the body that died, while the scene lays it: { rows, body, m, until }
    let differ = 0, compared = 0;
    const firstDiffer = [], differBy = {};
    const drawnBy = new Map(), drawnNow = new Map();
    if (drawn) { let before = null; for (const r of drawn.rows) { if (r.key !== null && (before === null || r.now !== before)) { drawnBy.set(r.step, r.key); drawnNow.set(r.step, r.now); } before = r.now; } }
    const close = () => {
      if (cur === null) return;
      // THE DYING: the scene lays a dead body with speed 0, its last hit's tick and the tick it died, no state, and
      // the bit `open` where it died in its opening (model.ts, layDead)
      const dead = cur.died;
      const dying = { ticks: 0, flinch: 0, keys: {} };
      if (dead !== null && cur.body) {
        const hitstop = cur.body.clips.times.deathHitstop;
        for (let n = dead.at; n < dead.at + hitstop; n++) {
          const frame = poseOf(cur.body, { id: cur.id, open: dead.open, since: dead.since, hitAt: dead.hitAt, speed: 0, deadAt: dead.at, held: dead.frozen && !FREE }, n).frame;
          dying.ticks += 1; dying.keys[frame] = (dying.keys[frame] ?? 0) + 1;
          if (clipOf(frame) === 'flinch') dying.flinch += 1;
        }
      }
      const ground = !cur.ground ? undefined : (() => {
        const g = cur.ground, byClass = {};
        for (const cls of g.inside.values()) byClass[cls] = (byClass[cls] ?? 0) + 1;
        return { map: g.map, theFieldWroteWallsOfTheMap: g.theFieldWroteWallsOfTheMap, stepsAliveWithARing: g.steps, solidsOfTheFootingInsideTheRingsWall: g.inside.size, byClass, leastClearGroundToASolidL: g.least === null ? null : r4(g.least), atStep: g.leastStep, ofClass: g.leastClass, stepsASolidIsWithinTheFeelers: g.withinTheFeelers, stepsItsEdgeIsOnOrInASolid: g.touching, leastClearGroundToAWallOfTheMapL: g.leastToAWallOfTheMap === null ? null : r4(g.leastToAWallOfTheMap) };
      })();
      fights.push({ ...(ground ? { ground } : {}), id: cur.id, look: cur.look, counted: cur.body !== null, fromStep: cur.from, toStep: cur.to, died: dead === null ? null : { tick: dead.at, theRulesClockAfterTheStep: dead.clock, lastHitTicksBefore: dead.hitAt === undefined ? null : dead.at - dead.hitAt, insideAFreeze: dead.frozen, inItsOpening: dead.open, itsFightWasOpenOnItsLastStepAlive: dead.fightOpen, theWordOfItsLastStepAlive: dead.lastWord, theKeyOfItsLastStepAlive: dead.lastKey }, dying, words: cur.words, ...(cur.rows ? { rows: cur.rows } : {}) });
      if (cur.rows && dead !== null && cur.body) tail = { rows: cur.rows, body: cur.body, at: dead.at, where: cur.where, m: { id: cur.id, open: dead.open, since: dead.since, hitAt: dead.hitAt, speed: 0, deadAt: dead.at, held: dead.frozen && !FREE }, until: dead.at + big.deathTicks(cur.body.clips) + AFTER };
      cur = null;
    };
    for (let s = 1; s <= replay.steps; s++) {
      began.clear();
      const sent = run.step(by.get(s - 1) ?? []).events;
      const st = run.state, now = st.clock.tick;
      // a blow, as the scene reads it (src/scenes/level/model.ts, case enemyHit: `blow`): a hit no guard halved and
      // no tick of a status (the lead's ruling of Dec 6, 2026, 10:03 PM MT: "a tick of a status is no blow": it begins
      // no flash and does not throw the body). MENDED Dec 7, 2026: before, a status's tick was counted as a hit here.
      for (const ev of sent) {
        if (ev.type !== 'enemyHit' || ev.guarded === true || ev.kind === 'status') continue;
        const tick = typeof ev.tick === 'number' ? ev.tick : now;
        hitAt.set(ev.id, tick);
        // the flash it begins, by the scene's rest between two flashes of one body under the setting's start
        // (kinds.ts, hitFlashMostPerS; model.ts, flashEvery), reckoned on the rules' tick alone
        if (!flashAt.has(ev.id) || tick - flashAt.get(ev.id) >= flashEvery) { flashAt.set(ev.id, tick); began.add(ev.id); }
      }
      const fight = st.boss ?? null;
      const e = fight ? st.enemies.find((x) => x.id === fight.enemyId) ?? null : null;
      const alive = e !== null && e.hp > 0 && !e.gone;
      if (cur !== null && (!alive || e.id !== cur.id)) {
        // it is in the list no more, or its health is spent: it died on this tick where the rules say a death of it
        const killed = sent.some((ev) => (ev.type === 'enemyDied' || ev.type === 'enemyKilled' || ev.type === 'bossDied' || ev.type === 'bossDefeated') && (ev.id === cur.id || ev.enemy === cur.id || ev.enemyId === cur.id));
        const spent = e !== null && e.id === cur.id && e.hp <= 0;
        // the tick and the place the scene keeps of a death are its event's (model.ts, case enemyKilled: e.tick, e.pos);
        // MENDED Dec 7, 2026: before, the tick was the rules' clock after the step, where the event says no other
        const kill = sent.find((ev) => ev.type === 'enemyKilled' && ev.id === cur.id);
        if (kill && kill.pos) cur.where = { x: r4(kill.pos.x), y: r4(kill.pos.y) };
        cur.died = killed || spent ? { at: kill && typeof kill.tick === 'number' ? kill.tick : now, clock: now, hitAt: hitAt.get(cur.id), since: cur.since, frozen: cur.frozen, open: cur.open && cur.lastWord === OPENING, fightOpen: cur.open, lastWord: cur.lastWord ?? null, lastKey: cur.lastKey ?? null } : null;
        cur.ends = sent.filter((ev) => /died|killed|defeat|escap|clear/i.test(ev.type)).map((ev) => ev.type);
        close();
      }
      if (tail !== null) {
        if (now < tail.until) {
          const pose = poseOf(tail.body, tail.m, now + SHARE), v = st.view;
          tail.rows.push({ step: s, tick: now, dead: now - tail.at, key: pose.over ? `${pose.frame} + ${pose.over.frame}` : pose.frame, clip: pose.clip ?? null, alpha: r4(pose.alpha), view: { w: r4(v.w), h: r4(v.h), x: r4(v.x), y: r4(v.y) }, body: tail.where, rider: { x: r4(st.rider.pos.x), y: r4(st.rider.pos.y) } });
        } else tail = null;
      }
      if (!alive || fight === null) continue;
      if (cur === null) {
        const look = kinds.bodyLook(e.body).id;
        cur = { id: e.id, look, body: BODIES.get(look) ?? null, words: {}, from: s, to: s, died: null, since: undefined, frozen: false, open: false, ...(STEPS !== null && look === STEPS ? { rows: [] } : {}) };
      }
      cur.to = s;
      cur.since = e.onScreenTick >= 0 ? e.onScreenTick : undefined;
      // (what the scene remembers of it for its death: the rules showed it frozen on this tick, bodies.ts)
      cur.frozen = e.shown !== undefined && e.shown.includes(kinds.STATUS_FROZEN);
      // whether its fight is open on it at this living step: what the scene keeps for its death together with the
      // word of the stand (src/scenes/level/bodies.ts, Memo.open: `fight.open && fight.enemyId === e.id &&
      // saidState(e, fight) === STATE_OPENING`; here `e` is the fight's own body by the line that found it, and
      // the word is `word` below, the scene's saidState: the fight's pose, else the body's own act's state)
      cur.open = fight.open === true;
      cur.where = { x: r4(e.pos.x), y: r4(e.pos.y) }; // the script's OWN record of where the rules put the body: read of them, written to no state of theirs
      if (GROUND && fight.ring) {
        const ring = fight.ring, foot = role.footingOf(st);
        const g = (cur.ground ??= { map: maps.mapShape(st), theFieldWroteWallsOfTheMap: (st.field.bounds ?? null) !== null, steps: 0, inside: new Map(), least: null, leastStep: null, leastClass: null, withinTheFeelers: 0, touching: 0, leastToAWallOfTheMap: null });
        g.steps += 1;
        let near = null, nearClass = null;
        for (const solid of foot.solids) {
          if (solidsOf.solidGap(solid.shape, ring.x, ring.y, 0) < ring.r) g.inside.set(solid.id, solid.class);
          const gap = solidsOf.solidGap(solid.shape, e.pos.x, e.pos.y, e.radius);
          if (near === null || gap < near) { near = gap; nearClass = solid.class; }
        }
        if (near !== null) {
          if (g.least === null || near < g.least) { g.least = near; g.leastStep = s; g.leastClass = nearClass; }
          if (near <= foot.aheadL) g.withinTheFeelers += 1;
          if (near <= 0) g.touching += 1;
        }
        const wall = maps.wallGap(maps.wallsOf(st, { data }), e.pos.x, e.pos.y, e.radius);
        if (Number.isFinite(wall) && (g.leastToAWallOfTheMap === null || wall < g.leastToAWallOfTheMap)) g.leastToAWallOfTheMap = wall;
      }
      if (cur.body === null) continue;
      const act = e.act ?? null;
      const word = fight.pose !== undefined && fight.pose !== '' ? fight.pose : act ? act.state : undefined;
      const speed = Math.hypot(e.vel.x, e.vel.y);
      const m = {
        id: e.id, state: typeof word === 'string' ? word : undefined, until: act && typeof act.until === 'number' ? act.until : undefined,
        card: act && typeof act.card === 'string' ? act.card : undefined, first: false, stateSince: act && typeof act.since === 'number' ? act.since : undefined,
        run: undefined, since: cur.since, hitAt: hitAt.get(e.id), speed, deadAt: undefined, open: fight.open === true, picture: undefined,
      };
      const stunned = e.stunUntil > now;
      m.held = stunned && !FREE;
      const pose = poseOf(cur.body, m, now + SHARE);
      const room = Math.hypot(st.rider.pos.x - e.pos.x, st.rider.pos.y - e.pos.y) - (e.radius + riderR), meets = room <= 0;
      const w = (cur.words[word ?? '(no word)'] ??= { steps: 0, stood: 0, held: 0, heldKeyChanges: 0, heldKeyShakes: 0, flinch: 0, flinchHeld: 0, flinchMeetsTheRider: 0, flinchNeither: 0, flinchWhileMoving: 0, flinchKeys: {}, firstFlinchSteps: [] });
      w.steps += 1;
      if (speed <= 0) w.stood += 1;
      const shown = pose.over ? `${pose.frame} + ${pose.over.frame}` : pose.frame;
      // its last step alive, kept for its death: the fight's word and the key its code named (a body open in a
      // recovery shows the recovery's key, and its dead item says no bit: the word is not the opening's)
      cur.lastWord = word ?? null; cur.lastKey = shown;
      if (stunned) {
        w.held += 1;
        // the key moved on from the held step before it (same word), or is another at a later share of this tick
        if (cur.heldBefore !== undefined && cur.heldBefore.word === word && cur.heldBefore.step === s - 1 && cur.heldBefore.key !== shown) w.heldKeyChanges += 1;
        const later = poseOf(cur.body, m, now + SECOND_SHARE);
        if ((later.over ? `${later.frame} + ${later.over.frame}` : later.frame) !== shown) w.heldKeyShakes += 1;
        cur.heldBefore = { word, step: s, key: shown };
      }
      if (cur.rows) {
        const v = st.view, crank = crankOf(cur.body, m, fight, act, now + SHARE);
        cur.rows.push({ step: s, tick: now, word: word ?? null, ...(crank ? { crank } : {}), speed: r4(speed), held: stunned, key: shown, clip: pose.clip ?? null, hit: sent.some((ev) => ev.type === 'enemyHit' && ev.guarded !== true && ev.kind !== 'status' && ev.id === e.id), flash: began.has(e.id), status: sent.some((ev) => ev.type === 'enemyHit' && ev.kind === 'status' && ev.id === e.id), guarded: sent.some((ev) => ev.type === 'enemyHit' && ev.guarded === true && ev.id === e.id), view: { w: r4(v.w), h: r4(v.h), x: r4(v.x), y: r4(v.y) }, body: cur.where, rider: { x: r4(st.rider.pos.x), y: r4(st.rider.pos.y) } });
      }
      if (clipOf(pose.frame) === 'flinch' && pose.clip !== undefined && pose.clip !== 'flinch') {
        // a pose of the body's own that stands on a flinch key (the Quarrelmaster's jam, quarrelmaster.ts, jamPose:
        // the fumble): the body's code names the pose's clip, and it is no flinch
        (w.ownPoseOnAFlinchKey ??= {})[pose.clip] = (w.ownPoseOnAFlinchKey[pose.clip] ?? 0) + 1;
      } else if (clipOf(pose.frame) === 'flinch') {
        w.flinch += 1;
        w.flinchKeys[pose.frame] = (w.flinchKeys[pose.frame] ?? 0) + 1;
        if (speed > 0) w.flinchWhileMoving += 1;
        else if (stunned) w.flinchHeld += 1;
        else if (meets) w.flinchMeetsTheRider += 1;
        else { w.flinchNeither += 1; if (w.firstNeither === undefined) w.firstNeither = { step: s, roomToTheRiderL: room, fromTheRingsMiddleL: fight.ring ? Math.hypot(fight.ring.x - e.pos.x, fight.ring.y - e.pos.y) : null }; }
        if (w.firstFlinchSteps.length < 5) w.firstFlinchSteps.push(s);
      }
      if (drawnBy.has(s)) {
        compared += 1;
        const key = pose.over ? `${pose.frame} + ${pose.over.frame}` : pose.frame;
        if (drawnBy.get(s) !== key) { differ += 1; differBy[word ?? '(no word)'] = (differBy[word ?? '(no word)'] ?? 0) + 1; if (firstDiffer.length < 8) firstDiffer.push({ step: s, tick: now, drawn: drawnBy.get(s), drawnTick: drawnNow.get(s), counted: key, word, speed, since: m.since, stateSince: m.stateSince }); }
      }
    }
    close();
    const row = { ride, steps: replay.steps, level: replay.level ?? null, seed: replay.seed, buildCommit: replay.buildCommit ?? null, playsAgainEqual: true, fights };
    if (drawn) row.againstTheDrawnRecord = { record: KEYS, paintedSteps: drawnBy.size, compared, differ, differByTheScenesWord: differBy, firstDiffer };
    all.push(row);
    console.log(`flinch count: ${ride}: ${replay.steps} steps, plays again equal; ${fights.length} fight${fights.length === 1 ? '' : 's'}`);
    for (const f of fights) {
      if (!f.counted) { console.log(`  ${f.look} (steps ${f.fromStep} to ${f.toStep}): NOT COUNTED: no body by that look here`); continue; }
      const total = Object.values(f.words).reduce((n, w) => n + w.flinch, 0);
      console.log(`  ${f.look} (steps ${f.fromStep} to ${f.toStep}): a flinch key named in ${total} steps alive`);
      for (const [word, w] of Object.entries(f.words)) {
        console.log(`    ${word}: ${w.steps} steps; speed 0 in ${w.stood}; held by the rules in ${w.held}${w.held ? ` (the key changed from the held step before in ${w.heldKeyChanges}, is another at the share ${SECOND_SHARE} in ${w.heldKeyShakes})` : ''}; a flinch key in ${w.flinch}${w.flinch ? ` (${Object.entries(w.flinchKeys).map(([k, n]) => `${k} ${n}`).join(', ')}; held ${w.flinchHeld}; meeting the rider's body ${w.flinchMeetsTheRider}; standing, neither ${w.flinchNeither}; MOVING ${w.flinchWhileMoving}; first at steps ${w.firstFlinchSteps.join(', ')}${w.firstNeither ? `; the first standing, neither: step ${w.firstNeither.step}, ${w.firstNeither.roomToTheRiderL.toFixed(3)} L of room to the rider's body, ${w.firstNeither.fromTheRingsMiddleL === null ? 'no ring' : `${w.firstNeither.fromTheRingsMiddleL.toFixed(3)} L from the ring's middle`}` : ''})` : ''}`);
        if (w.ownPoseOnAFlinchKey) console.log(`      of them a pose of its own stands on a flinch key, and is no flinch: ${Object.entries(w.ownPoseOnAFlinchKey).map(([k, n]) => `${k} ${n}`).join(', ')}`);
      }
      console.log(f.died === null ? '    the dying: it did not die in this ride' : `    the dying: died at tick ${f.died.tick}${f.died.insideAFreeze ? ' INSIDE A FREEZE (its hitstop is asked held, as the scene lays it)' : ''}${f.died.inItsOpening ? ' IN ITS OPENING (its dead moment says the bit open, as the scene lays it)' : f.died.itsFightWasOpenOnItsLastStepAlive ? ' WITH ITS FIGHT OPEN AND NOT IN ITS STAND (its dead moment says no bit, as the scene lays it)' : ''}, its last step alive said ${f.died.theWordOfItsLastStepAlive ?? 'no word'} and named ${f.died.theKeyOfItsLastStepAlive ?? 'no key'}, its last hit ${f.died.lastHitTicksBefore === null ? 'none' : `${f.died.lastHitTicksBefore} ticks before`}; the hitstop's ${f.dying.ticks} ticks name ${Object.entries(f.dying.keys).map(([k, n]) => `${k} ${n}`).join(', ')}: a flinch key in ${f.dying.flinch}`);
    }
    for (const f of fights) if (f.ground) console.log(`  ${f.look}: the ground: ${f.ground.map}, ${f.ground.theFieldWroteWallsOfTheMap ? 'walls of the map written' : 'no wall of the map'}; ${f.ground.stepsAliveWithARing} steps alive with a ring; solids of its footing inside the ring's wall: ${f.ground.solidsOfTheFootingInsideTheRingsWall}${f.ground.solidsOfTheFootingInsideTheRingsWall ? ` (${Object.entries(f.ground.byClass).map(([k, n]) => `${k} ${n}`).join(', ')})` : ''}; a solid within the feelers in ${f.ground.stepsASolidIsWithinTheFeelers} steps, its edge on or in one in ${f.ground.stepsItsEdgeIsOnOrInASolid}; the least clear ground to one ${f.ground.leastClearGroundToASolidL === null ? 'none listed' : `${f.ground.leastClearGroundToASolidL} L (step ${f.ground.atStep}, ${f.ground.ofClass})`}; to a wall of the map ${f.ground.leastClearGroundToAWallOfTheMapL === null ? 'none' : `${f.ground.leastClearGroundToAWallOfTheMapL} L`}`);
    for (const f of fights) if (f.rows) console.log(`  ${f.look}: ${f.rows.length} rows of its steps written (${f.rows.filter((r) => r.dead === undefined).length} alive, ${f.rows.filter((r) => r.dead !== undefined).length} of its dead body), a blow sent in ${f.rows.filter((r) => r.hit).length} (a flash begins in ${f.rows.filter((r) => r.flash).length}), a tick of a status in ${f.rows.filter((r) => r.status).length}`);
    if (drawn) console.log(`  against the drawn record ${KEYS}: ${drawnBy.size} painted steps, ${compared} of them of a body alive in a fight and held against it, the key differs in ${differ}${differ ? ` (by the scene's word: ${Object.entries(differBy).map(([k, n]) => `${k} ${n}`).join(', ')})` : ''}${firstDiffer.length ? `: ${JSON.stringify(firstDiffer)}` : ''}`);
  }
} finally {
  await rules.close();
}
mkdirSync(dirname(at(OUT)), { recursive: true });
writeFileSync(at(OUT), JSON.stringify({ made: 'src/world/bodies/big/dev/flinch-count.mjs', share: SHARE, free: FREE, rides: all }, null, 1));
console.log(`flinch count: written ${OUT}`);
if (failed) process.exitCode = 1;

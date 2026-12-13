// THE CHEST'S OTHER STATES ON THE BUILT PAGE (the lead's order of Dec 9, 2026, 10:32 PM MT, the keeper's row O1865:
// "the proof on the built page for a chest of five, the choice with Not now, Redraw unused, used and dimmed, and a
// war chest, as checks that hold the states"). tests/app/chest-show-check.mjs holds the Treasure show of the first
// chest of a ride; this holds the five states it does not reach, each on the page as dist/ serves it, each reached
// by a ride this check drives itself: it steers the knight to a chest that lies and else at the middle boss on the
// field, takes the first card of each reward, and presses the chest's own controls of the page (`pressControl`).
// No chest is set by hand: the page's core takes no modules, so each state is one the rules came to on the ride.
//
//   FIVE     a chest of the greatest count of chest_odds: the page's word says that count on every step of the
//            show, a lock for each place in order, the rays on every step of the peak and on no other, and the
//            summary holds a place for each and a row for each place that gives a rank;
//   CHOICE   a chest opened with a change ready: the show comes to the choice, which gives Not now and a control
//            for each change; it STANDS with no press; Not now is taken, no place of the chest is a change, and
//            the rest of the show plays (a lock for each place, the peak) to the summary;
//   UNUSED   the summary with a Redraw charge: the control live, its word with the charges, no reason beside it;
//   USED     Redraw pressed: the rules drew again (another allocation, the same count, one charge less), the
//            control dim with its reason, a second press changing nothing; and at the next chest of the ride the
//            control dim again with the same reason;
//   WAR      a chest of the caught Runner: its count one of war_chest_odds, its show by that count, the summary's
//            rows and the war chest's line, once, whatever its count.
//
// WHAT IT DOES NOT HOLD (named so no one reads more into a PASS): how any of it LOOKS (the stills of `--stills=`
// are working pictures and judged by no one); the amount of a line of gold; a war chest of the stronger Runner; a
// chest of five that is no boss's; Redraw dim with a charge left (`run.chest.redraw_dim_none`: told when a ride
// meets it, asked of none); the other Text sizes; Reduce Motion and Quick Chests (the first check and
// tests/app/chest-show/ hold those).
//
// THE WINDOW. One run rides one of the four windows of config/showcase.json: the wide one, or the one named by
// `--window=`. In every window the ride is begun from the same stored start but for two things, which are the
// window's own as the page lays them for a ride a screen begins: the play view and the cap row (read off a ride
// the tool's door `rideAt` begins at the same level; src/app/core.ts, `startOf` and `capRowOfWindow`). So a
// window's ride is the ride a player in that window would get, not the computer's ride in another frame.
// PICK (kit/addenda/030-the-chests-show.md l.45, rule 14, asks the show in the four windows and names no start a window's
// ride is begun from): a window's ride takes the window's own view and cap row, not the stored ride's. To undo:
// hand the stored start's view and cap row again (two words of the check). Its code: the `view` and the `capRow`
// read off the state `rideAt` made and handed to `startRun`, where a ride is begun.
// MEASURED Dec 10, 2026: begun with the computer's view, a ride in the upright phone kept it only to the first
// change of the boss's bar, where the page tells the rules its own window (the input `view`), and went another
// way from there; a ride so begun is neither window's and proves less.
//
// HOW IT FINDS ITS RIDES. A count is drawn at the drop and a change is ready or not by the build the ride came
// to, so no seed is sure of a state. The rides go by seeds in order from a first one, and what one ride did not
// meet the next may: a state not met in SEEDS_TRIED rides of its level is a FAIL that says NOT MET, never a
// quiet pass. PICK (kit/addenda/030-the-chests-show.md l.45, rule 14, names no ride that proves a chest's states; found by
// riding, the check's own patience; its code is the one line of `FIRST_SEED`, and to undo it is to write other
// seeds there): the first seeds are the check's own (no number of the game), a pair for a window (a window with
// none takes the wide one's), each the first whose ride met its states: the boss ride's by riding seeds 1 to 4
// of its level under Node on Dec 9, 2026 (the same seed held in all four windows on Dec 10); the war ride's by
// this check's own rides on the page from seed 4 on Dec 10, 2026, as the rider rides now (the wide window and
// the phone on its side caught their Runner at 4; in the upright phone and the iPad it got away at 4 and 5).
// So the check is short while the data stands and still whole when it moves. A ride named alone (`--ride=`)
// is not the ride the whole run makes of that seed where it meets a state the other ride would have held
// first: it takes the Redraw then, and the ride goes another way from that chest.
//
// WHAT ITS RIDES FOUND (Dec 9, 2026), both cured since by the second screens' helper (5293cdbe) and held by
// plain tests: CP1, a war chest of fewer places than the greatest count showed no line of the war chest
// (tests/app/chest-show/war-line.test.ts; this check asks every war chest for the line); CP2, the badge plate
// of a second Evolution, seen in this check's stills (tests/app/chest-show/choice-badge.test.ts, not here).
// Nothing is owed here now: every line of this check is asked plainly.
//
//   node tests/app/chest-show/states-check.mjs [--window=NAME] [--stills=DIR] [--ride=boss|war] [--seed-boss=N] [--seed-war=N]
// Last line: `chest-states: PASS` or `chest-states: FAIL`; exit code 0 only on PASS.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { at, config } from '../../../tools/lib.mjs';

/** The stored ride whose START the rides are begun from (its loadout, its ranks, its view), and the window. */
const REPLAY = 'la1-1-all-seed-0';
const WINDOW = 'wide';
/**
 * Where the check rides. PICK (kit/addenda/030-the-chests-show.md l.45, rule 14, names no ride that proves a chest's
 * states): the two levels are the check's own choice, the nearest that met the states, ridden by a kept-alive
 * knight with Redraw bought (each is held to the data below before a ride is begun). To undo: the two names of
 * `LEVELS` below, and `keptAlive` and `chestRedraw` in the start handed to `startRun`. BOSS: a level of
 * the first land whose first middle boss is no Runner and whose boss's chest takes boss_chest_odds_from_level5,
 * the greatest odds of a chest of five outside a war chest. WAR: the first level of the first land with a Runner.
 */
const LEVELS = { boss: 'LA1.7', war: 'LA1.3' };
const FIRST_SEED = { wide: { boss: 4, war: 4 }, phoneUpright: { boss: 4, war: 6 }, ipad: { boss: 4, war: 6 } };
/** The check's own patience (no number of the game): the rides of a level, the steps of a ride, of a show, of a wait for a press to be taken, and the steps after a Runner's fight in which its chest may still drop. */
const SEEDS_TRIED = 6;
const FAR = 44000;
const SHOW_FAR = 2400;
const PRESS_FAR = 240;
const GRACE = 600;
const RUNNER = 'Runner';
const WAR = 'war';
const SKIP = 'run.chest.skip';
const COLLECT = 'run.chest.collect';
const REDRAW = 'run.chest.redraw';
const NOT_NOW = 'run.chest.not_now';
const STATES = ['FIVE', 'CHOICE', 'UNUSED', 'USED', 'WAR'];
/** The states a ride of each level is ridden for; a chest that shows another on the way is held all the same. */
const RIDDEN_FOR = { boss: ['FIVE', 'CHOICE', 'UNUSED', 'USED'], war: ['WAR'] };

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const stills = arg('stills');
/** The rides made: both, or the one named (`--ride=boss`, `--ride=war`), which is asked for its own states alone. */
const kinds = Object.keys(LEVELS).filter((kind) => arg('ride') === null || arg('ride') === kind);
if (kinds.length === 0) { console.error(`chest-states: no ride ${arg('ride')}`); process.exit(1); }
if (stills !== null) mkdirSync(stills, { recursive: true });
/** The window ridden: the wide one, or the one named. */
const shown = arg('window') ?? WINDOW;
const size = config().windows[shown];
if (size === undefined || typeof size !== 'object') { console.error(`chest-states: no window ${shown} in config/showcase.json`); process.exit(1); }
const ride = JSON.parse(readFileSync(at('replays', `${REPLAY}.json`), 'utf8'));
const data = (file) => JSON.parse(readFileSync(at('src', 'data', file), 'utf8'));
const settings = data('settings.json');
const views = data('views.json');
const strings = data('text.json').strings;
const lands = data('levels.json').lands;

/** The counts a chest may hold, rising (chest_odds), the charges a bought Redraw gives, the counts of a war chest. */
const COUNTS = Object.keys(settings.chest_odds.value).map(Number).sort((a, b) => a - b);
const GREATEST = COUNTS[COUNTS.length - 1];
const CHARGES = settings.chest_redraw_charges.value;
const WAR_COUNTS = views.warChestOdds.odds.map((o) => o.items);
const BOSS_ODDS_FROM = views.bossChestOddsFromLevel.level;

/** A level of the data by its name (the land's code, a point, the level's number), with its land. */
function levelOf(name) {
  for (const land of lands) for (const level of land.levels) if (`${land.code}.${level.level}` === name) return { land, level };
  throw new Error(`The data holds no level ${name}`);
}
const runnerOf = (name) => levelOf(name).level.fights.find((f) => f.role === RUNNER) ?? null;

/** A text as the page shows it, held by its letters and figures alone (the case and the marks are the composer's). */
const plain = (text) => String(text).toLowerCase().replace(/[^a-z0-9]/g, '');
const word = (key, vars = {}) => plain(Object.entries(vars).reduce((text, [k, v]) => text.replaceAll(`{${k}}`, String(v)), strings[key]));
/** A text of the data with figures where its values stand: true of a shown text that is that line. */
const lineOf = (key) => { const made = new RegExp(`^${strings[key].split(/\{[a-z_]+\}/).map(plain).join('[0-9]+')}$`); return (text) => made.test(plain(text)); };
const shows = (facts, wanted) => facts.texts.some((text) => plain(text) === wanted);
const live = (facts, id) => facts.controls.some((c) => c.id === id && c.enabled);
const dim = (facts, id) => facts.controls.some((c) => c.id === id && !c.enabled);
const items = (facts) => facts.places.map((p) => `${p.kind}:${p.item}`).sort().join(' ');

let failed = 0;
const say = (ok, words) => { if (!ok) failed += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${words}`); };
const tell = (words) => console.log(`      ${words}`);
const held = new Set();
const faults = [];
let noneMet = null;

// The levels named are held to the data before a ride is begun: a level that moved is said, not ridden blind.
{
  const boss = levelOf(LEVELS.boss), war = levelOf(LEVELS.war);
  const firstLand = lands.reduce((a, b) => (a.number < b.number ? a : b));
  const first = (name) => levelOf(name).land === firstLand && firstLand.levels.find((l) => l.fights.some((f) => f.role === RUNNER)) === levelOf(name).level;
  say(boss.land === firstLand && boss.level.level >= BOSS_ODDS_FROM && boss.level.fights[0].role !== RUNNER, `the level ${LEVELS.boss}: its boss's chest takes ${views.bossChestOddsFromLevel.ofSetting} (from level ${BOSS_ODDS_FROM}) and its first middle boss is no ${RUNNER} (${boss.level.fights.map((f) => f.role ?? 'the lord').join(', ')})`);
  say(runnerOf(LEVELS.war) !== null && runnerOf(LEVELS.war).strongerForm === false && first(LEVELS.war), `the level ${LEVELS.war}: the first level of the first land with a ${RUNNER}, not the stronger one (${war.level.fights.map((f) => f.role ?? 'the lord').join(', ')})`);
}

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});

/** What the check asks of the page, laid on it once a ride: nothing here changes the game but the presses a player has. */
function doors() {
  const g = window.game;
  const openChest = () => { const o = g.state()?.run.overlay ?? null; return o !== null && o.kind === 'chest' ? o : null; };
  const said = () => { const w = g.core.ui().chestShow ?? null; return w === null ? null : { part: w.part, place: w.place ?? null, count: w.count ?? null, rays: w.rays === true, step: w.step ?? null }; };
  let lastBoss = null;
  let since = 0;
  let pace = 0;
  let stoodAt = null;
  /**
   * Where to ride to meet a boss that rides its ring round (a Runner): the first point the rider can be at as
   * soon as the boss, on a round inside the boss's own by twice its body (off its trail), by the boss's own
   * last step round the ring's middle and the rider's best step so far. PICK (kit/addenda/030-the-chests-show.md l.45, rule 14,
   * names no ride that proves a chest's states and no rider; the check's own craft, no number of the game): the rider meets a Runner
   * inside its round by twice the Runner's body. To undo: the one line that calls `meet`.
   * MEASURED Dec 10, 2026, the iPad's window, LA1.3 seed 4, the Runner's health read every 120
   * ticks: a rider who rides at the Runner follows it round 6 to 9 L behind and harms it little (of 3,656,
   * 2,865 left at tick 28,560); so met, it stands near 5.5 L and harms it all the fight (338 left at the same
   * tick), and still that Runner got away. Null where no such point is told: the boss itself then.
   */
  const meet = (s, boss) => {
    const ring = s.boss.ring ?? null;
    if (ring === null || boss.prev === undefined || pace === 0) return null;
    const bx = boss.pos.x - ring.x, by = boss.pos.y - ring.y, px = boss.prev.x - ring.x, py = boss.prev.y - ring.y;
    const round = Math.hypot(bx, by), turn = Math.atan2(px * by - py * bx, px * bx + py * by);
    const reach = round - 2 * (boss.hurtRadius ?? boss.radius);
    if (reach <= 0 || turn === 0) return null;
    // No point of a round is farther than the round is wide: that many of the rider's steps are enough.
    const from = Math.atan2(by, bx), enough = Math.ceil(2 * round / pace);
    for (let n = 1; n <= enough; n++) {
      const x = ring.x + reach * Math.cos(from + turn * n), y = ring.y + reach * Math.sin(from + turn * n);
      if (Math.hypot(x - s.rider.pos.x, y - s.rider.pos.y) <= pace * n) return { pos: { x, y } };
    }
    return null;
  };
  window.chest = {
    /** Rides on to the next chest that opens: steers to a chest that lies, else at the boss, and takes the first card of a reward. */
    async toChest(far, runnerCard, grace) {
      for (let n = 0; n < far; n++) {
        const s = g.state();
        if (s === null || s.run.end !== null) return { ended: true, step: s === null ? null : s.run.gateTick };
        const open = s.run.overlay;
        if (open !== null && open.kind === 'chest') return { step: s.run.gateTick, tick: s.clock.tick, lastBoss };
        if (open !== null) {
          // A press before the reward takes one is dropped (card_input_delay_s): the picture is drawn once, when it will be taken.
          if (open.inputFrom === undefined || s.run.gateTick >= open.inputFrom) {
            await g.draw();
            const card = g.controls().find((c) => c.enabled && c.id.startsWith('card:'));
            if (card === undefined) return { thrown: `a reward stands open with no card to take (${JSON.stringify(g.screen())})`, step: s.run.gateTick };
            g.pressControl(card.id);
          }
        } else {
          if (s.boss !== null) { lastBoss = s.boss.card; since = 0; } else since += 1;
          // The Runner's fight is over and no war chest lies or was opened: it got away, and this ride holds no war chest.
          if (runnerCard !== null && lastBoss === runnerCard && s.boss === null && since > grace && !s.field.chests.some((c) => c.source === 'war')) return { escaped: true, step: s.run.gateTick, tick: s.clock.tick };
          const lying = s.field.chests.find((c) => !c.opened);
          const boss = s.boss === null ? undefined : s.enemies.find((e) => e.id === s.boss.enemyId);
          const runs = boss !== undefined && s.boss.card === runnerCard;
          if (stoodAt !== null) pace = Math.max(pace, Math.hypot(s.rider.pos.x - stoodAt.x, s.rider.pos.y - stoodAt.y));
          stoodAt = { x: s.rider.pos.x, y: s.rider.pos.y };
          const to = lying ?? (boss === undefined ? undefined : (runs ? meet(s, boss) : null) ?? boss);
          if (to === undefined) g.core.press({ type: 'steer', x: 0, y: 0 });
          else { const dx = to.pos.x - s.rider.pos.x, dy = to.pos.y - s.rider.pos.y, d = Math.hypot(dx, dy) || 1; g.core.press({ type: 'steer', x: dx / d, y: dy / d }); }
        }
        g.advance(1);
      }
      return { far: true, step: g.state()?.run.gateTick ?? null };
    },
    /** The chest as the page holds it now, drawn first: the rules' overlay, the app's word of the show, the screen, its controls and its words. */
    async facts() {
      await g.draw();
      const s = g.state();
      const o = openChest();
      if (o === null) return null;
      return {
        step: s.run.gateTick, early: Math.max(0, o.inputFrom - s.run.gateTick), stage: o.stage, count: o.count, choices: [...o.choices],
        places: o.places.map((p) => ({ kind: p.kind, item: p.item ?? null })), redraws: o.redraws, charges: s.charges.redraw,
        source: s.field.chests.find((c) => c.id === o.chestId)?.source ?? null, screen: g.screen(), said: said(),
        controls: g.controls().map((c) => ({ id: c.id, enabled: c.enabled })), texts: g.shownTexts(),
      };
    },
    /** Steps the open chest with no press until the stage, the part of the show or the place that locks changes (or `far` steps): what the app said on each step. */
    untilChange(far) {
      const key = () => { const o = openChest(), w = said(); return o === null ? 'closed' : `${o.stage}/${w === null ? 'none' : `${w.part}/${w.place}`}`; };
      const from = key();
      const rows = [];
      for (let n = 0; n < far && key() === from; n++) { const w = said(); if (w !== null) rows.push(w); g.advance(1); }
      return { rows, changed: key() !== from };
    },
    /** Steps with no press. */
    wait(steps) { g.advance(steps); },
    /** One press of a control of the page as it stands drawn, and the step that takes it. */
    async press(id) { await g.draw(); const taken = g.pressControl(id); g.advance(1); return taken; },
  };
}

/** One ride of a level by a seed, on a page of its own: each chest it meets is walked, the states wanted held where they show. */
async function rideOf(kind, seed) {
  const level = LEVELS[kind];
  const runner = runnerOf(level);
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  page.on('pageerror', (e) => faults.push(`${level} seed ${seed}: ${String(e.message ?? e).slice(0, 300)}`));
  const name = `${shown === WINDOW ? '' : `${shown}, `}${level} seed ${seed}`;
  const still = async (label) => { if (stills !== null) writeFileSync(join(stills, `${shown === WINDOW ? '' : `${shown.toLowerCase()}-`}${level.toLowerCase().replace('.', '-')}-seed-${seed}-${label}.png`), pngBytes(await page.evaluate(() => window.showcase.gamePng()))); };
  const facts = () => page.evaluate(() => window.chest.facts());
  const press = (id) => page.evaluate((control) => window.chest.press(control), id);
  const wait = (steps) => page.evaluate((n) => window.chest.wait(n), steps);
  /**
   * Goes on until `done` is true of the chest (or it closed): the steps of the delay in which a press is dropped
   * are waited out at once, and after them the control named is pressed, where one is named and it is live. The
   * facts it came to, null for a chest that closed.
   */
  const until = async (done, id = null) => {
    for (let n = 0; n < PRESS_FAR; n++) {
      const now = await facts();
      if (now === null || done(now)) return now;
      if (now.early > 0) await wait(now.early); else if (id !== null && live(now, id)) await press(id); else await wait(1);
    }
    return facts();
  };
  /** Walks the show with no press to where it stops: every step's word, and the facts at each change. */
  const walk = async (label) => {
    const rows = [], marks = [];
    let now = await facts();
    for (let n = 0; n < SHOW_FAR && now !== null && now.said !== null && now.stage !== 'choice'; n++) {
      marks.push({ at: rows.length, stage: now.stage, part: now.said.part, place: now.said.place, moment: now.screen.moment });
      // A working picture of the first step of each part of the show.
      await still(`${label}-${String(marks.length).padStart(2, '0')}-${now.said.part}${now.said.place === null ? '' : `-${now.said.place}`}`);
      const gone = await page.evaluate((far) => window.chest.untilChange(far), SHOW_FAR);
      rows.push(...gone.rows);
      now = await facts();
      if (!gone.changed) break;
    }
    return { rows, marks, now };
  };
  /** The show as it was said: every step's count, the places that locked in order, where the rays stood. */
  const showOf = (rows) => ({
    counts: [...new Set(rows.map((r) => r.count))],
    locks: rows.filter((r) => r.part === 'lock').map((r) => r.place).filter((place, n, all) => n === 0 || all[n - 1] !== place),
    peak: rows.filter((r) => r.part === 'peak').length,
    rays: rows.filter((r) => r.rays).length,
    raysOffPeak: rows.filter((r) => r.rays && r.part !== 'peak').length,
    parts: rows.map((r) => r.part).filter((part, n, all) => n === 0 || all[n - 1] !== part),
  });
  const inOrder = (locks, count) => locks.length === count && locks.every((place, n) => place === n);
  let usedHere = false;
  let chests = 0;
  try {
    await page.goto(`${site.url}?${new URLSearchParams({ mode: 'capture', window: shown, scene: 'game' })}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.game));
    await page.evaluate(() => window.showcase.ready);
    await page.evaluate(doors);
    const own = await page.evaluate(([start, runSeed, runLevel]) => {
      // The window's own view and cap row, as the page lays them for a ride a screen begins: the tool's door
      // `rideAt` begins such a ride at once, and its start and its row are read off the state it made.
      window.game.core.rideAt(runLevel, true);
      const laid = window.game.state().meta;
      const view = structuredClone(laid.start.view);
      const capRow = laid.capRow.name;
      // The stored ride's own start, on the level ridden, a later run with Redraw bought: what a player may hold.
      window.showcase.startRun({ ...start, level: runLevel, view, keptAlive: true, firstRun: false, purchases: { ...start.purchases, chestRedraw: true } }, runSeed, capRow);
      return { view, capRow, stored: JSON.stringify(view) === JSON.stringify(start.view) };
    }, [ride.start, seed, level]);
    tell(`${name}: the window ${shown} (${size.width} by ${size.height}), begun from ${REPLAY}'s start on ${level} with the window's own play view (${own.view.w} by ${own.view.h}, top strip ${own.view.hudTop ?? 0}; ${own.stored ? 'the stored start holds the same' : `the stored start holds ${ride.start.view.w} by ${ride.start.view.h}, top strip ${ride.start.view.hudTop ?? 0}`}) and cap row (${own.capRow}; the stored ride's is ${ride.capRow}), kept alive, a later run, Redraw bought`);
    while (RIDDEN_FOR[kind].some((state) => !held.has(state))) {
      const met = await page.evaluate(([far, card, grace]) => window.chest.toChest(far, card, grace), [FAR, kind === 'war' && runner !== null ? runner.cardName : null, GRACE]);
      if (met.thrown !== undefined) { say(false, `${name}: ${met.thrown}`); break; }
      if (met.escaped === true) { tell(`${name}: the ${RUNNER} got away (step ${met.step}): no war chest on this ride`); break; }
      if (met.ended === true || met.far === true) { tell(`${name}: the ride ${met.ended === true ? 'ended' : `went ${FAR} steps`} (step ${met.step}) with ${RIDDEN_FOR[kind].filter((state) => !held.has(state)).join(', ')} not met`); break; }
      chests += 1;
      const first = await facts();
      const tag = `${name}, chest ${chests} (${first.source}, ${first.count} ${first.count === COUNTS[0] ? 'place' : 'places'}${first.choices.length > 0 ? `, ${first.choices.length} ready` : ''}, step ${met.step})`;
      const five = first.count === GREATEST && !held.has('FIVE');
      const choice = first.choices.length > 0 && !held.has('CHOICE');
      const war = first.source === WAR && !held.has('WAR');
      const whole = five || choice || war;
      let now = first;
      let rows = [];
      if (whole) {
        // The show is let play with no press, to where it stops of its own: the summary, or the choice.
        const played = await walk(`chest-${chests}-show`);
        rows = played.rows;
        now = played.now;
        tell(`${tag}: the show played ${rows.length} steps: ${played.marks.map((m) => `${m.part}${m.place === null ? '' : ` ${m.place}`} (${m.moment})`).join(', ')}`);
      } else {
        now = await until((f) => f.stage !== 'reveal', SKIP);
        tell(`${tag}: skipped to the ${now === null ? 'end' : now.stage}`);
      }
      if (now !== null && now.stage === 'choice') {
        now = await until((f) => f.early === 0 && live(f, NOT_NOW));
        const others = now.controls.filter((c) => c.enabled && c.id !== NOT_NOW && c.id !== 'pause');
        const titles = ['run.chest.choice_title_evolve', 'run.chest.choice_title_fuse', 'run.chest.choice_title_multi'].filter((key) => shows(now, word(key)));
        if (choice) {
          await still(`chest-${chests}-choice`);
          say(now.said === null || now.said.part !== 'lock' && now.said.part !== 'peak', `CHOICE 1. ${tag}: the show came to the choice before a place locked (the screen ${now.screen.id}, ${now.screen.moment}; the parts ${showOf(rows).parts.join(' ')})`);
          say(live(now, NOT_NOW) && shows(now, word(NOT_NOW)) && shows(now, word('run.chest.not_now_helper')) && others.length >= now.choices.length && titles.length === 1 && (titles[0] === 'run.chest.choice_title_multi') === (now.choices.length > 1), `CHOICE 2. it gives Not now with its line, the title ${titles.map((key) => strings[key]).join(' / ')} and a control for each of ${now.choices.length} ${now.choices.length > 1 ? 'changes' : 'change'} (${others.map((c) => c.id).join(', ')})`);
          // As long again as the show had played, with no press: the choice stands.
          const stand = Math.max(rows.length, PRESS_FAR);
          await wait(stand);
          const after = await facts();
          await still(`chest-${chests}-choice-stood`);
          say(after !== null && after.stage === 'choice' && after.screen.id === now.screen.id && after.screen.moment === now.screen.moment && live(after, NOT_NOW) && after.choices.join() === now.choices.join() && after.places.length === 0, `CHOICE 3. it stands ${stand} steps with no press: the same screen, the same ${now.choices.length > 1 ? 'changes' : 'change'}, Not now live, no place given`);
        }
        const before = now;
        now = await until((f) => f.stage !== 'choice', NOT_NOW);
        const rest = await walk(`chest-${chests}-after-not-now`);
        now = rest.now;
        if (choice) {
          const show = showOf(rest.rows);
          say(now !== null && now.stage === 'summary' && now.places.length === before.count && now.places.every((p) => p.kind === 'rank' || p.kind === 'gold') && now.choices.join() === before.choices.join(), `CHOICE 4. Not now is taken: the summary holds ${before.count} ${before.count === COUNTS[0] ? 'place' : 'places'} and none is a change (${now === null ? 'closed' : items(now)})`);
          say(inOrder(show.locks, before.count) && show.peak > 0, `CHOICE 5. the rest of the show played after it, ${rest.rows.length} steps: ${show.parts.join(' ')}, a lock for each place in order (${show.locks.join(' ')}) and the peak`);
          held.add('CHOICE');
        }
        rows = [...rows, ...rest.rows];
      }
      if (now === null || now.stage !== 'summary') { say(false, `${tag}: the chest came to no summary (${now === null ? 'closed' : now.stage})`); break; }
      now = await until((f) => f.early === 0 && f.said === null && f.controls.some((c) => c.id === COLLECT));
      const rankRows = now.texts.filter(lineOf('run.chest.rank_change')).length;
      const ranks = now.places.filter((p) => p.kind === 'rank').length;
      tell(`${tag}: the summary (${now.screen.moment}): ${items(now)}; Redraw ${live(now, REDRAW) ? 'live' : dim(now, REDRAW) ? 'dim' : 'not shown'}, ${now.charges} ${now.charges === 1 ? 'charge' : 'charges'}`);
      if (five) {
        const show = showOf(rows);
        await still(`chest-${chests}-five-summary`);
        say(show.counts.length === 1 && show.counts[0] === GREATEST, `FIVE 1. ${tag}: the page's word says the count ${GREATEST} on every step of the show (${rows.length} steps)`);
        say(inOrder(show.locks, GREATEST), `FIVE 2. a lock for each place, in order (${show.locks.join(' ')})`);
        say(show.peak > 0 && show.rays === show.peak && show.raysOffPeak === 0, `FIVE 3. the rays stand on every step of the peak (${show.rays} of ${show.peak}) and on no other step`);
        say(now.places.length === GREATEST && rankRows === ranks && live(now, COLLECT), `FIVE 4. the summary holds ${GREATEST} places, a row for each of the ${ranks} that give a rank (${rankRows} shown), Collect live`);
        held.add('FIVE');
      }
      if (war) {
        const show = showOf(rows);
        await still(`chest-${chests}-war-summary`);
        say(now.source === WAR && WAR_COUNTS.includes(now.count) && now.places.length === now.count, `WAR 1. ${tag}: the chest of the caught ${RUNNER} (${met.lastBoss}) holds ${now.count} places, one of war_chest_odds' counts (${WAR_COUNTS.join(', ')})`);
        say(inOrder(show.locks, now.count) && show.peak > 0 && show.counts.length === 1 && show.counts[0] === now.count, `WAR 2. its show: the count said on every step, a lock for each place in order (${show.locks.join(' ')}) and the peak`);
        const warLines = now.texts.filter(lineOf('run.chest.war_gold'));
        say(rankRows === ranks && live(now, COLLECT), `WAR 3. its summary (${now.screen.moment}) shows a row for each of the ${ranks} places that give a rank (${rankRows} shown), Collect live`);
        say(warLines.length === 1, `WAR 4. a war chest of ${now.count} places shows the war chest's line once (${warLines[0] ?? 'none shown'})`);
        held.add('WAR');
      } else if (now.texts.some(lineOf('run.chest.war_gold'))) say(false, `${tag}: a chest of source ${now.source} shows the war chest's line`);
      if (live(now, REDRAW) && now.charges > 0 && !held.has('UNUSED')) {
        await still(`chest-${chests}-redraw-unused`);
        say(now.charges === CHARGES && shows(now, word(REDRAW, { n: now.charges })), `UNUSED 1. ${tag}: Redraw's word carries the charges a bought Redraw gives (${strings[REDRAW].replace('{n}', now.charges)})`);
        say(live(now, REDRAW) && !shows(now, word('run.chest.redraw_dim_used')) && !shows(now, word('run.chest.redraw_dim_none')), 'UNUSED 2. the control is live and no reason stands beside it');
        held.add('UNUSED');
      }
      if (live(now, REDRAW) && now.charges > 0 && !held.has('USED') && !usedHere) {
        const before = now;
        now = await until((f) => f.redraws !== before.redraws, REDRAW);
        await still(`chest-${chests}-redraw-used`);
        say(now.redraws === before.redraws + 1 && now.charges === before.charges - 1 && now.places.length === before.places.length && items(now) !== items(before), `USED 1. ${tag}: Redraw is taken: one charge less, the same ${before.places.length} ${before.places.length === 1 ? 'place' : 'places'}, another allocation (${items(before)} became ${items(now)})`);
        say(dim(now, REDRAW) && shows(now, word(REDRAW, { n: now.charges })) && (now.charges > 0 || shows(now, word('run.chest.redraw_dim_used'))), `USED 2. the control is dim, its word ${strings[REDRAW].replace('{n}', now.charges)}, its reason shown (${strings['run.chest.redraw_dim_used']})`);
        const second = await press(REDRAW);
        await wait(PRESS_FAR);
        const after = await facts();
        say(after !== null && after.redraws === now.redraws && after.charges === now.charges && items(after) === items(now) && after.stage === 'summary', `USED 3. a second press changes nothing in ${PRESS_FAR} steps (the page ${second ? 'took' : 'refused'} it): the same places, no charge spent`);
        now = after;
        usedHere = true;
      } else if (usedHere && !held.has('USED')) {
        say(dim(now, REDRAW) && now.charges < CHARGES && shows(now, word('run.chest.redraw_dim_used')) && shows(now, word(REDRAW, { n: now.charges })), `USED 4. ${tag}: at the next chest of the ride Redraw is dim again, its word ${strings[REDRAW].replace('{n}', now.charges)}, its reason shown (${strings['run.chest.redraw_dim_used']})`);
        await still(`chest-${chests}-redraw-dim-later`);
        held.add('USED');
      } else if (now.charges > 0 && dim(now, REDRAW)) {
        // Asked of no ride, told where one meets it: a charge left and nothing to draw again.
        if (noneMet === null) await still(`chest-${chests}-redraw-dim-none`);
        noneMet = `${tag}: ${shows(now, word('run.chest.redraw_dim_none')) ? 'its reason shown' : 'ITS REASON NOT SHOWN'}`;
        say(shows(now, word('run.chest.redraw_dim_none')), `Redraw dim with a charge left, ${tag}: its reason shown (${strings['run.chest.redraw_dim_none']})`);
      }
      const closed = await until(() => false, COLLECT);
      if (closed !== null) { say(false, `${tag}: Collect did not close the chest in ${PRESS_FAR} steps`); break; }
    }
  } finally {
    await context.close();
  }
}

try {
  for (const kind of kinds) {
    const from = arg(`seed-${kind}`) === null ? (FIRST_SEED[shown] ?? FIRST_SEED[WINDOW])[kind] : Number(arg(`seed-${kind}`));
    for (let n = 0; n < SEEDS_TRIED && RIDDEN_FOR[kind].some((state) => !held.has(state)); n++) await rideOf(kind, from + n);
  }
  for (const state of STATES.filter((name) => kinds.some((kind) => RIDDEN_FOR[kind].includes(name)))) say(held.has(state), `${state}: ${held.has(state) ? 'met and held' : `NOT MET in ${SEEDS_TRIED} rides`}`);
  tell(`Redraw dim with a charge left: ${noneMet ?? 'met on no ride (asked of none)'}`);
  say(faults.length === 0, `the page threw nothing${faults.length ? `: ${faults.join(' | ')}` : ''}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`chest-states: ${failed === 0 ? 'PASS' : 'FAIL'}`);
process.exit(failed === 0 ? 0 : 1);

// The heavy ride of the played check of picture memory (tests/doorways/picture-memory-check.mjs), and its
// judging. RULED (the lead's mail of Dec 4, 2026, 8:33 PM MT): "the played check rides the heavy moments (a
// level up, a chest, Pause and Settings, Defeat) in each of the four windows and writes what stands BESIDE THE
// LAND at its highest count into the ledger as a measured row, as the row of the page is, judged against 290 MB
// on the iPad; the sum stays the ceiling and nothing is taken out of it by hand."
// tests/doorways/heavy-ride.test.ts holds the judging on made counts.
import { FALL, FALL_ON, PAUSE, RESUME } from './end-road.mjs';
import { heldOfFiles } from './land-held.mjs';

/** The moments the ruling names, each by the id of its screen: the ride must have stood on every one. */
export const HEAVY = ['level_up', 'chest', 'pause', 'settings', 'defeat'];
/** The word of a count taken while the ride goes (the HUD and the screens of live play). */
export const RIDING = 'ride';

/**
 * The doors of the ride, by the ids the app gives them: the screens of a chest, of Pause and of Defeat (the
 * end of the road), Pause's control (a screen of live play offers it under the screen's own id), the control
 * of Pause that opens the Settings over the paused ride, how the controls of the Settings' rail begin, the
 * way back, and the road from Pause to the end of the ride, each press with the screen it is pressed on.
 * THE ROAD TO DEFEAT IS A FALL (tests/doorways/end-road.mjs): End the run leaves to the Main menu since the
 * screens app builder's road c21f4cb6 (the plan's exact-rules l.113, l.224 J18), where no land is held and
 * nothing of a ride stands to be measured beside it. So the paused ride is taken up again (`road`) and the
 * knight falls by the check's own hand (`fall`: the fields of the rider laid to nothing), and the rules end
 * the ride by the route of a death: Defeat, over the land still held.
 * THE ROAD TO A CHEST IS THE KNIGHT'S OWN STEP (`walk`; the lead's lb294 of Dec 14, 2026, 7:08 AM MT: "the
 * chest is opened by the games own play through a door that stands; no new door is cut"; "The step goes in
 * through the players input alone; the ride writes nothing of the games state"). A chest is a pickup
 * (game-plan/GAME-PLAN-systems.md l.128) and the knight takes it at his touch, 0.40 L (`pickup_collect_radius_L`,
 * game-plan/BALANCE-feel.md l.193). Until the enemies builder's O969 (8d451c07: "the chase ends at touch") a
 * foe walked onto the standing knight and fell on his very spot, so its chest opened where he stood; since it
 * a foe stands at his hurt circle and its chest lies beside him, out of his touch, and a knight who stands
 * opens none (MEASURED, Dec 14, 2026, under Node, the window wide, LA1.1: the first chest 0.7 L from him at step
 * 7,841; and by the check on the built page: no chest opened in 14,520 steps). So the ride steers him to a chest that
 * lies on the field, by the input a player's stick gives (`walk.type`, on the grid of `walk.grid`: the
 * contract's `steer` and STEER_GRID, src/sim/contract/inputs.ts), handed to the page's own door for inputs
 * (`queueInputs`, the door of the tools' rides: tools/views.mjs, tools/playproof.mjs).
 * tests/doorways/heavy-ride.test.ts holds the Settings' three to the app's own file; end-road.test.ts walks
 * the road and the fall on the app's own core; heavy-ride-walk.test.ts holds the walk's two to the contract's
 * and rides the ride itself, whole, on the app's own core.
 */
export const DOORS = Object.freeze({
  chest: 'chest',
  pause: PAUSE,
  defeat: FALL_ON,
  settings: 'run.pause.settings',
  tab: 'menu.settings.group_',
  back: 'back',
  road: Object.freeze([[PAUSE, RESUME]]),
  fall: FALL,
  walk: Object.freeze({ type: 'steer', grid: 1000 }),
});

/**
 * The ride itself, run IN THE PAGE (handed to `page.evaluate`; it reads nothing of this file). It rides the
 * level with the knight kept alive (the app's own door for a check, `core.rideAt`), stepped a second of the
 * run at a time and drawn and counted at its first frame and after every `stop` seconds of live play. A hand
 * that opens (a level up, a chest, whatever the rules deal) is drawn and counted as it stands and answered by
 * its first open control, until a chest has been opened and closed and the ride goes again. While a chest
 * lies on the field unopened the knight is steered to the nearest, anew at each second of the ride, under a
 * hand too (`walk`: the player's input alone, through `queueInputs`; the state is read, by the door the
 * ride reads it by already, and nothing of it is written here); with none he stands, as he stood before.
 * PICKS (lb294 (3)): he is laid at rest as soon as no chest lies unopened and untouched, so under the hand
 * of the chest he took, and he stands where he took it; he walks to no chest after the first that was opened
 * and closed, for the ride's first part ends there as it did. No step, count or line of the ride is turned
 * for it: the limit stands (`far` times the app's own). Then Pause, the
 * Settings over the paused ride with each group of their rail, back, the paused ride taken up again (`road`)
 * and the knight's fall by the check's own hand (`fall`), stepped until Defeat stands (at most the app's own
 * limit of a hand, `far` times). Every screen it stands on is drawn and counted. No wait stands in it (the lead's rule of Dec
 * 4, 2026, 12:37 PM MT: "NO WAIT INSIDE A RIDE"): the ride is stepped, never waited for.
 * `live` are the screens of live play, `level` the level to ride, `steps` the steps of a second, `far` how
 * many times the app's own limit of a hand (`handLimitSteps`) the ride is stepped at most before it is given
 * up for want of a chest, `from` a moment of the page's clock (the showing before the ride began): `ms` is
 * the time from it to the ride's last count. The other words are DOORS.
 * `oldMs`, where given: each count carries `old`, the textures and bytes given back since the ride's first
 * count that were at least so old by the page's count of each texture's own clock
 * (src/app/doorways/picture-memory.mjs, `gone`): what the canvas library may have freed under the ride.
 * `rest`, where given, is A MACHINE MADE SLOW (the check's flag --slow, a check of the check): so many ms
 * after every count. The check's own run gives none, and the rule above stands.
 */
export async function heavyRide({ steps, live, level, far, stop, from, chest, pause, defeat, settings, tab, back, road, fall = [], walk, rest = 0, oldMs }) {
  const g = window.game;
  const counts = [];
  let stepped = 0;
  const count = async () => {
    await g.draw();
    const sc = g.screen();
    const tally = window.__pictureMemory;
    let old;
    if (oldMs !== undefined) {
      // The ride's first count empties the list: what the telling of the ride gave back is the kit's, before it.
      if (counts.length === 0) tally.gone = {};
      old = { textures: 0, bytes: 0 };
      for (const list of Object.values(tally.gone ?? {})) for (const [age, bytes] of list) if (age === null || age >= oldMs) { old.textures += 1; old.bytes += bytes; }
    }
    counts.push({ screen: sc.id, at: `${sc.id}/${sc.moment}`, step: stepped, liveBytes: tally.liveBytes, held: { ...tally.held }, ...(old ? { old } : {}) });
    if (rest > 0) await new Promise((done) => setTimeout(done, rest));
    return sc.id;
  };
  const told = (more = {}) => ({ counts, stepped, ms: Math.round(performance.now() - from), ...more });
  // The knight's steer as the ride gave it last (he begins at rest), and the giving: toward the nearest chest
  // that lies unopened and untouched, or to rest where none lies. An input goes in only when the steer turns;
  // its tick is 0, so the rules take it at their next step (src/app/core.ts, the queued inputs).
  let steered = { x: 0, y: 0 };
  const steerTo = (x, y) => {
    if (x === steered.x && y === steered.y) return;
    g.queueInputs([{ type: walk.type, x, y, tick: 0 }]);
    steered = { x, y };
  };
  const toChest = () => {
    const s = g.state();
    let near = null;
    if (s !== null) for (const c of s.field.chests) {
      if (c.opened || c.touched) continue;
      const dx = c.pos.x - s.rider.pos.x, dy = c.pos.y - s.rider.pos.y, d = Math.hypot(dx, dy);
      if (near === null || d < near.d) near = { dx, dy, d };
    }
    if (near === null || near.d === 0) steerTo(0, 0);
    else steerTo(Math.round(walk.grid * near.dx / near.d), Math.round(walk.grid * near.dy / near.d));
  };
  try {
    g.openScreen('title', 'first_ride');
    await g.draw();
    g.core.rideAt(level, true);
    if (g.state() === null) return told({ fault: `No ride of ${level} began.` });
    await count();
    const limit = g.handLimitSteps() * far;
    let opened = false, seconds = 0;
    while (stepped < limit) {
      const id = g.screen().id;
      if (live.includes(id) && opened) break;
      toChest();
      if (live.includes(id)) {
        g.advance(steps);
        stepped += steps;
        seconds += 1;
        if (seconds % stop === 0 && live.includes(g.screen().id)) await count();
      } else {
        // A hand: counted as it stands, then answered by its first open control (Pause is none of a hand's).
        await count();
        if (id === chest) opened = true;
        const answer = g.controls().find((c) => c.enabled && c.id !== pause);
        if (answer) g.pressControl(answer.id);
        g.advance(steps);
        stepped += steps;
      }
    }
    if (!opened || !live.includes(g.screen().id)) return told({ fault: `No chest was opened and closed in ${stepped} steps of the ride (on ${g.screen().id}).` });
    // The knight at rest, whatever lies: nothing steers him through Pause, the Settings and the fall.
    steerTo(0, 0);
    await count();
    // Pause, and the Settings over the paused ride: each group of their rail, then back to Pause.
    g.pressControl(pause);
    g.advance(1);
    stepped += 1;
    if (await count() !== pause) return told({ fault: `Pause did not open (on ${g.screen().id}).` });
    g.pressControl(settings);
    await count();
    const tabs = g.controls().filter((c) => c.enabled && c.id.startsWith(tab)).map((c) => c.id);
    for (const id of tabs) { g.pressControl(id); await count(); }
    g.pressControl(back);
    if (await count() !== pause) return told({ fault: `The Settings over the paused ride did not go back to Pause (on ${g.screen().id}).`, tabs });
    // The road of Pause to the end of the ride.
    for (const [on, control] of road) {
      if (g.screen().id !== on) return told({ fault: `The road to the end of the ride stands on ${g.screen().id}, not on ${on}.`, tabs });
      g.pressControl(control);
      g.advance(1);
      stepped += 1;
      await count();
    }
    // The fall: the rider's fields the road names are laid to nothing, and the ride is stepped until Defeat
    // stands. A hand that opens on the way is answered as in the ride (under it the field takes no step).
    const riding = g.state();
    if (riding === null) return told({ fault: `No ride stands after the road (on ${g.screen().id}): nothing can fall.`, tabs });
    for (const field of fall) riding.rider[field] = 0;
    for (let waited = 0; waited < limit && g.screen().id !== defeat; waited += steps) {
      if (!live.includes(g.screen().id)) { const answer = g.controls().find((c) => c.enabled && c.id !== pause); if (answer) g.pressControl(answer.id); }
      g.advance(steps);
      stepped += steps;
      await count();
    }
    return told({ tabs, end: g.screen().id });
  } catch (e) { return told({ fault: String(e.message ?? e) }); }
}

/**
 * What stood beside the land at each count, and the highest: a count's bytes held less the bytes of the land's
 * own sheets held at that count (tests/doorways/land-held.mjs: the textures in the sizes that are the land's
 * sheets' and no other picture's). `counts` are the ride's (`screen`, `at`, `liveBytes`, `held`), `land` the
 * ledger's rows of the land ridden, `rows` all of the ledger's rows, `live` the screens of live play.
 * `highest` is the first of equals; `kinds` holds of each kind of moment (a screen's id, or RIDING for the
 * screens of live play) its highest count; `lacking` the moments of HEAVY the ride never stood on.
 * A ride that made no count is a throw: what was not ridden is not measured.
 */
export function besideTheLand(counts, land, rows, live) {
  if (!Array.isArray(counts) || counts.length === 0) throw new Error('The heavy ride made no count: nothing stands measured beside the land.');
  let highest = null;
  const kinds = {};
  for (const c of counts) {
    if (!Number.isFinite(c.liveBytes)) throw new Error(`The count at ${c.at} holds no number of bytes held (\`liveBytes\`).`);
    const ofLand = heldOfFiles(c, land, rows).bytes;
    const beside = c.liveBytes - ofLand;
    if (beside < 0) throw new Error(`The count at ${c.at} holds fewer bytes (${c.liveBytes}) than the land's sheets it holds would weigh (${ofLand}): the count is broken.`);
    const one = { at: c.at, step: c.step ?? null, beside, land: ofLand, held: c.liveBytes };
    const kind = live.includes(c.screen) ? RIDING : c.screen;
    if (kinds[kind] === undefined || beside > kinds[kind].beside) kinds[kind] = one;
    if (highest === null || beside > highest.beside) highest = one;
  }
  return { highest, kinds, lacking: HEAVY.filter((id) => kinds[id] === undefined) };
}

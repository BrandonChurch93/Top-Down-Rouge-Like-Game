// THE RIDES OF THE LEDGER'S ROW BY A LAND'S HEAVIEST LEVEL, for the played check
// (tests/doorways/picture-memory-check.mjs). The lead's ruling of Dec 5, 2026, 8:40 AM MT: "a lands row in the
// ledgers peak is its HEAVIEST LEVEL by pipeline/art/LEVELS.tsv ... held by the played check"; of 9:17 AM MT:
// "the ride of ONE change of level by the games own Victory and next-level press (not the check door), on the
// iPad, with the peak across the change: if the game holds two levels lists for even one step, the row must
// count that"; of 9:52 AM MT: "ADD Retry in the same test ... (the same levels list, so the claim is that
// nothing is held twice across it)". Two rides, each a function handed to the page (so each stands alone and
// reads nothing of this file), and what the check asks of them. The judging is tests/doorways/level-held.mjs
// (`changeFaults`), held on made rides by tests/doorways/level-row.test.ts.
// No number of the game is typed here: the steps of a second are handed in, read by name; the check's own
// counts (how many pictures are drawn at a stop) are its own.

/** The check's own counts: the pictures drawn at each stop of a ride, and the seconds ridden after a change. */
export const DRAWS = 4;
export const SECONDS_AFTER = 4;
/** The doors of the game the change is ridden by: its own controls, by their ids, and the stored ride's end that is a win. */
export const CHANGE = Object.freeze({ next: 'run.victory.next', continue: 'run.victory.continue', retry: 'run.result.retry', rideOut: 'menu.loadout.ride_out', title: 'title', titleState: 'first_ride', won: 'clear' });
/** The time limit of one such ride, of its own (a ride of the real loop; the lead's rule of T37: at least 240,000 ms). */
export const RIDE_MS = 600000;

/**
 * IN THE PAGE: a ride of `level` begun from the Title by the app's own door for a check (`core.rideAt`, the
 * knight kept alive), stepped `seconds` seconds of `steps` steps, a picture drawn after each. Gives the level
 * the run names, the screen, and the page's count at the end (`liveBytes`, `peakBytes`, `held`).
 */
export async function levelRide({ level, steps, seconds, title, titleState }) {
  try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
  const g = window.game;
  g.openScreen(title, titleState);
  await g.draw();
  try { g.core.rideAt(level, true); } catch (e) { return { fault: `the level ${level} could not be ridden: ${String(e.message ?? e)}` }; }
  if (g.state() === null) return { fault: `the ride of ${level} started no run.` };
  for (let i = 0; i < seconds; i++) { g.advance(steps); await g.draw(); }
  const m = window.__pictureMemory;
  return { level: g.replay()?.start?.level ?? null, screen: g.screen()?.id ?? null, liveBytes: m.liveBytes, peakBytes: m.peakBytes, held: { ...m.held } };
}

/**
 * IN THE PAGE: ONE CHANGE OF LEVEL BY THE GAME'S OWN ROAD. A stored ride that ends won (`file`) is played to
 * `back` steps before its end and drawn (the ride left: `from`); the page's peak is then begun anew from what
 * it holds; the ride is played to its end, where the game's own result stands, and drawn; the playing back is
 * ended (a played-back ride takes no press) and the result's own control `press` is pressed (Next: the next
 * level; Retry: the same); the screen that follows is drawn, and its own control `rideOut` begins the ride,
 * stepped `seconds` seconds, a picture drawn after each (`to`). After every picture and every press the count
 * is read: `samples` (`at`, `screen`, `level`, `liveBytes`, `held`). `peakBytes` is the page's own peak through
 * the change, counted by the page at every texture it makes, so between two pictures too. `offered` are the
 * ids of the result's own controls.
 * A ROAD THAT LEAVES THE LAND (a lord's Victory offers no Next: its Continue leads to the World map) is ridden
 * with `rideOut` null: nothing is pressed after the screen that follows, and `to` is null.
 * THE LAND'S OWN SHEETS AT EVERY TEXTURE MADE (the trial of T64, Dec 10, 2026: a screen that makes its own
 * things before it gives back the ride's, inside one picture, lifts the whole peak over every picture, and
 * the whole peak cannot say whose bytes they are). `watch` are the sizes ("width x height") that are the
 * land's own sheets', each to the bytes of its file (tests/doorways/land-held.mjs, `toldSizes`). From the
 * picture of the ride left on, the page's own count of the sizes held (`held`, which the count looks up at
 * every use) is read at EVERY change of a watched size, so inside a picture too: `landPeakBytes` and
 * `landLeastBytes`, the most and the least the watched sizes weighed; `landPeakAt`, the picture or press the
 * most was read after (the ride left, where it never rose). The count is left as it was found. With no
 * `watch` nothing is read and the three are null.
 */
export async function changeRide({ file, back, press, rideOut, steps, seconds, draws, watch }) {
  try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
  const g = window.game, s = window.showcase, m = window.__pictureMemory;
  const samples = [];
  // Where the ride stands for the reading between two pictures: the last picture or press read.
  let stands = 'the ride left';
  const read = (at) => { const one = { at, screen: g.screen()?.id ?? null, level: g.replay()?.start?.level ?? null, liveBytes: m.liveBytes, held: { ...m.held } }; samples.push(one); stands = at; return one; };
  const drawn = async (at, n) => { let last = null; for (let i = 0; i < n; i++) { await g.draw(); last = read(`${at}, picture ${i + 1}`); } return last; };
  // The land's own sheets, weighed by the watched sizes of the count's own record of the sizes held.
  const sizes = watch === undefined || watch === null ? null : Object.entries(watch);
  const plain = m.held;
  const weigh = (held) => { let n = 0; for (const [size, bytes] of sizes) n += (held[size] ?? 0) * bytes; return n; };
  const land = { most: null, least: null, at: null };
  const watching = () => {
    if (sizes === null) return;
    land.most = land.least = weigh(plain);
    land.at = 'the ride left';
    m.held = new Proxy(plain, {
      set(held, size, count) { held[size] = count; if (Object.hasOwn(watch, size)) { const n = weigh(held); if (n > land.most) { land.most = n; land.at = stands; } if (n < land.least) land.least = n; } return true; },
      deleteProperty(held, size) { delete held[size]; if (Object.hasOwn(watch, size)) { const n = weigh(held); if (n < land.least) land.least = n; } return true; },
    });
  };
  const readings = () => { m.held = plain; return { landPeakBytes: land.most, landLeastBytes: land.least, landPeakAt: land.at }; };
  try {
    await s.loadReplay(file);
    s.toTick(Math.max(0, file.steps - back));
    const from = await drawn('the ride left', draws);
    samples.length = 0;
    m.peakBytes = m.liveBytes;
    stands = 'the ride left';
    watching();
    s.toTick(file.steps);
    const result = await drawn('the result', draws);
    // What the result offers, by the ids of its own controls (a lord's Victory offers no Next).
    const offered = (g.controls() ?? []).map((c) => c.id);
    g.core.setPlayback(false);
    const pressed = g.pressControl(press);
    read(`${press} pressed`);
    const after = await drawn(`after ${press}`, draws);
    // A road that leaves the land (a lord's Victory and its Continue) has no ride after it: `rideOut` null.
    if (rideOut === null) return { from, to: null, samples, peakBytes: m.peakBytes, ...readings(), result: result?.screen ?? null, after: after?.screen ?? null, offered, pressed, rode: null, runStands: g.state() !== null };
    const rode = g.pressControl(rideOut);
    read(`${rideOut} pressed`);
    let to = null;
    for (let i = 0; i < seconds; i++) { g.advance(steps); to = await drawn(`the ride begun, second ${i + 1}`, 1); }
    return { from, to, samples, peakBytes: m.peakBytes, ...readings(), result: result?.screen ?? null, after: after?.screen ?? null, offered, pressed, rode, runStands: g.state() !== null };
  } catch (e) { m.held = plain; return { fault: String(e.message ?? e), samples }; }
}

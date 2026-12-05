// The judging of the played check's lines on the textures the page makes itself
// (tests/doorways/picture-memory-check.mjs). The ledger of picture memory counts the picture files under
// public/; the page holds more than those: the words it draws (a texture a wording) and whatever else is of no
// file. RULED (the lead's mail of Dec 4, 2026, 12:37 PM MT, row O619): "the textures the page makes itself (the
// words) belong under the 300 MB line, as a row of the ledger measured by the played check."
// tests/doorways/page-made.test.ts holds these functions on made counts.

/**
 * What the page holds that the ledger's files do not explain. `snap` is the page's own count
 * (window.__pictureMemory: `liveBytes`, and `held`, the sizes "width x height" of the textures held, each to
 * its count); `rows` are the ledger's pictures (`size`, `bytes`). A held texture of a file's size is taken as
 * that file's picture, once for each file of that size and no oftener (a file is held once: the check's own
 * line of the second copy); every byte beyond those is the page's. So a texture the page made in the very size
 * of a file that is not loaded is taken for the file: the count errs to the files, which the ledger counts as
 * all loaded anyway, and never counts a byte twice.
 * A count without its numbers is a throw: a page that was not counted is not a page that made none.
 */
export function madeByThePage(snap, rows) {
  if (!Number.isFinite(snap?.liveBytes)) throw new Error(`The page's count holds no number of bytes held (\`liveBytes\`): ${JSON.stringify(snap)?.slice(0, 200)}`);
  if (snap.held === null || typeof snap.held !== 'object') throw new Error('The page\'s count holds no sizes of the textures held (`held`).');
  const files = new Map();
  for (const r of rows) {
    if (!Number.isFinite(r.bytes)) throw new Error(`The ledger's row of size ${r.size} names no bytes.`);
    const of = files.get(r.size) ?? { count: 0, bytes: r.bytes };
    of.count += 1;
    files.set(r.size, of);
  }
  const ofFiles = { bytes: 0, textures: 0 };
  let textures = 0;
  for (const [size, count] of Object.entries(snap.held)) {
    const of = files.get(size);
    const theirs = of ? Math.min(count, of.count) : 0;
    ofFiles.bytes += theirs * (of?.bytes ?? 0);
    ofFiles.textures += theirs;
    textures += count - theirs;
  }
  const bytes = snap.liveBytes - ofFiles.bytes;
  if (bytes < 0) throw new Error(`The page's count holds fewer bytes (${snap.liveBytes}) than the files' pictures it holds would weigh (${ofFiles.bytes}): the count is broken.`);
  return { bytes, textures, ofFiles };
}

/** The heaviest of several counts (`window`, `bytes`), the first of equals; null of none. */
export function heaviest(counts) {
  let most = null;
  for (const c of counts) {
    if (!Number.isFinite(c.bytes)) throw new Error(`The count of window ${c.window} names no bytes.`);
    if (most === null || c.bytes > most.bytes) most = { window: c.window, bytes: c.bytes };
  }
  return most;
}

/** The two states the ledger's row of the page's own textures is measured in. */
export const STATES = ['shown', 'ride'];

/**
 * The windows that make more than the ledger's row says, a state a line: `measured` are the played check's
 * counts (`window`, and the bytes of each state), `row` the record the ledger reads (`windows`, by name, the
 * bytes of each state). A window the row does not name, and every window where there is no row, is told with
 * a row of null: what was never measured into the ledger is not under it.
 * `grain` is the bytes the judging counts by, a byte where none is given: a state is over its row when it
 * makes a whole grain more, or more. RULED (the lead's mail of Dec 4, 2026, 7:14 PM MT, QUESTION 2): "the
 * row's line judges in tenths of a MB, and prints the bytes beside. Why: the row is in the ledger so that the
 * peak counts what the page makes; a machine's lettering moving it by bytes is no fault and must not turn a
 * round red."
 * PICK (that ruling): "judges in tenths" is read as the distance, a whole tenth or more over the row (the
 * ruling's own "red by a tenth or more"), not as the two numbers rounded and compared: rounded, a single byte
 * across a rounding edge would still turn the line red, which is the fault the ruling takes away. And only
 * more is a fault: a row that says more than is made counts too much into the peak, never too little; the
 * played check prints it beside.
 * `states` are the names of the bytes judged, the two of the page's row where none are given; the played row
 * (the lead's ruling of Dec 4, 2026, 8:33 PM MT: "a measured row, as the row of the page is") is judged by
 * its own one name.
 */
export function overTheRow(measured, row, grain = 1, states = STATES) {
  if (!Number.isInteger(grain) || grain < 1) throw new Error(`The grain of the judging is no whole number of bytes of one or more: ${grain}`);
  const over = [];
  for (const m of measured) {
    for (const state of states) {
      if (!Number.isFinite(m[state])) throw new Error(`The count of window ${m.window} names no bytes of \`${state}\`.`);
      const says = row?.windows?.[m.window]?.[state];
      if (!Number.isFinite(says)) over.push({ window: m.window, state, measured: m[state], row: null });
      else if (m[state] - says >= grain) over.push({ window: m.window, state, measured: m[state], row: says });
    }
  }
  return over;
}

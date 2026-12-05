// The judging of the stand-in check's line "no painted frame holds the menus' pictures and a land's together"
// (tests/doorways/stand-in-check.mjs). The ledger's peak is the base and the heavier of the two, never both
// (src/app/doorways/picture-memory.mjs; game-plan/STORES.md l.175): a page that holds both at once holds more
// than the ledger says. tests/doorways/held-together.test.ts holds these two functions on made rows.

/**
 * The sizes ("width x height" as the ledger's rows give them) that only pictures of the groups `mine` chooses
 * have: by these the page's count of held textures tells those pictures from every other.
 */
export function ownSizes(rows, mine) {
  const others = new Set(rows.filter((r) => !mine(r.group)).map((r) => r.size));
  return [...new Set(rows.filter((r) => mine(r.group)).map((r) => r.size))].filter((size) => !others.has(size));
}

/**
 * Whether a group of the ledger is a land's: one named by a land's code (src/data/levels.json, read by the
 * ledger's `landCodes`). The groups of the words `over` and `asked` are neither the base nor the menus and are
 * no land's: their pictures can stand with the menus.
 */
export function ofLands(codes) {
  return (group) => codes.includes(group);
}

/**
 * The frames that hold pictures of the menus' own sizes and of a land's own sizes at once. A frame without a
 * count of either is a throw: a frame that was not counted is not a frame that held none.
 */
export function heldTogether(frames) {
  for (const f of frames) {
    for (const word of ['menus', 'land']) {
      if (!Number.isFinite(f[word])) throw new Error(`A frame holds no count of the ${word === 'land' ? "land's" : "menus'"} pictures (\`${word}\`): ${JSON.stringify(f)}`);
    }
  }
  return frames.filter((f) => f.menus > 0 && f.land > 0);
}

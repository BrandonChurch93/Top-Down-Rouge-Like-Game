// The bosses that share one bar (views.oneBarBosses).
// The plan says it in one bullet under the heading "What the HUD shows" of game-plan/ENEMIES-bosses.md:
// "Twin bosses (the Twin Forge-Wardens) share one bar with a small divider showing each one's share." The
// names are the ones the line writes in its round brackets; each must be the name of one boss card of the
// data, and of one alone. The line gives no name in code marks, so this is a view and no setting. A line that
// no longer reads so stops the build by name.

export class OneBarBossesError extends Error {}

/** The heading the bullet stands under. */
export const HEADING = 'What the HUD shows';
const SAID = /^- (([A-Z][a-z]+ bosses) \(([^()]+)\) share one bar)\b/;
/** The small word the plan writes before a name in the brackets. */
const ARTICLE = /^the /;

/**
 * @param {{file: string, lines: string[], headings: {line: number, level: number, text: string}[]}} md
 * @param {Record<string, {name: string}[]>} bossCards the made cards of the bosses, land by land
 */
export function readOneBarBosses(md, bossCards) {
  const file = md.file;
  const heads = md.headings.filter((h) => h.text === HEADING);
  if (heads.length !== 1) throw new OneBarBossesError(`${file}: ${heads.length} headings read "${HEADING}"; the bullet of the shared bar stands under one`);
  const head = heads[0];
  const next = md.headings.find((h) => h.line > head.line);
  const end = next ? next.line : md.lines.length + 1;
  const hits = [];
  for (let n = head.line + 1; n < end; n++) {
    const line = md.lines[n - 1] ?? '';
    if (!/share one bar/.test(line)) continue;
    const m = SAID.exec(line);
    if (!m) throw new OneBarBossesError(`${file}:${n}: the line says "share one bar" and does not read "- <Kind> bosses (the <name>) share one bar ..."`);
    hits.push({ line: n, words: m[1], kind: m[2], inside: m[3] });
  }
  if (hits.length !== 1) throw new OneBarBossesError(`${file}:${head.line}: ${hits.length} bullets under "${HEADING}" say "share one bar"; one is read`);
  const hit = hits[0], at = `${file}:${hit.line}`;
  const names = hit.inside.split(/, | and /).map((s) => s.replace(ARTICLE, '').trim());
  if (names.some((s) => s === '')) throw new OneBarBossesError(`${at}: the brackets "(${hit.inside})" hold an empty name`);
  if (new Set(names).size !== names.length) throw new OneBarBossesError(`${at}: the brackets "(${hit.inside})" name one boss twice`);
  const cards = names.map((name) => {
    const found = Object.entries(bossCards).flatMap(([land, list]) => list.filter((c) => c.name === name).map(() => land));
    if (found.length !== 1) throw new OneBarBossesError(`${at}: ${found.length} boss cards of the data are named "${name}"; the line names one`);
    return { land: found[0], name };
  });
  return {
    value: { words: hit.words, heading: HEADING, kind: hit.kind, names, cards },
    provenance: {
      file, line: hit.line, headingLine: head.line,
      how: `the one bullet "- <Kind> bosses (the <name>) share one bar ..." under the heading "${HEADING}"; the names are the ones in its round brackets; each held equal to the name of one boss card of the data, with that card's land`,
    },
  };
}

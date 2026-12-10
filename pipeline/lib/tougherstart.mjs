// From which minute of a level the tougher forms are shown (views.tougherTierStart).
// The plan says it in one sentence of the bullet "**Level <n>**" under the heading "First meetings in the ten
// levels of each land" of game-plan/ENEMIES-behaviours.md: "From minute 3, show the tougher version of one
// previously learned role at a time. `tier_first_beat_s` 18 s prevents two recolours from being introduced
// together." The minute has no name of its own in the plan, so it is a view and no setting. The level of the
// bullet must be the level the setting `tier2_from_level` gives; the second of the wave clock is the start of
// the minute pattern's own row of that minute ("180 s (3:00)"), found by its clock and not reckoned; the beat is
// the setting the same line names in code marks. A line that no longer reads so stops the build by name.
import { HEADING } from './firstmeetings.mjs';

export class TougherStartError extends Error {}

export { HEADING };
/** The setting of the level the tougher forms begin on. */
export const LEVEL_SETTING = 'tier2_from_level';
const BULLET = /^- \*\*Level (\d+)\*\*: (.*)$/;
const FROM = /\bFrom minute (\d+), ([^.]+)\./g;
const BEAT = /`([a-z][a-z0-9_]*)` (\d+(?:\.\d+)?) s prevents two recolours from being introduced together/;
/** The clock of the row of a whole minute, as the minute pattern's table writes it ("3:00"). */
export const clockOf = (minute) => `${minute}:00`;

/**
 * @param {{file: string, lines: string[], headings: {line: number, level: number, text: string}[]}} md
 * @param {Record<string, {value: unknown}>} settings
 * @param {{rows: {clock: string, startS: number}[]}} minutePattern the made view
 * @param {{rows: {line: number}[]}} minuteProv its provenance
 */
export function readTougherStart(md, settings, minutePattern, minuteProv) {
  const file = md.file;
  const heads = md.headings.filter((h) => h.text === HEADING);
  if (heads.length !== 1) throw new TougherStartError(`${file}: ${heads.length} headings read "${HEADING}"; the bullet of the tougher forms stands under one`);
  const head = heads[0];
  const next = md.headings.find((h) => h.line > head.line);
  const end = next ? next.line : md.lines.length + 1;
  const hits = [];
  for (let n = head.line + 1; n < end; n++) {
    const line = md.lines[n - 1] ?? '';
    const said = [...line.matchAll(FROM)];
    if (said.length === 0) continue;
    const b = BULLET.exec(line);
    if (!b) throw new TougherStartError(`${file}:${n}: the line says "From minute <n>, ..." and is no bullet "- **Level <n>**: ..."`);
    for (const m of said) hits.push({ line: n, level: Number(b[1]), minute: Number(m[1]), words: m[2], text: line });
  }
  if (hits.length !== 1) throw new TougherStartError(`${file}:${head.line}: ${hits.length} sentences under "${HEADING}" say "From minute <n>, ..."; one is read`);
  const hit = hits[0], at = `${file}:${hit.line}`;
  if (!Object.hasOwn(settings, LEVEL_SETTING)) throw new TougherStartError(`${at}: the data holds no setting ${LEVEL_SETTING}`);
  if (settings[LEVEL_SETTING].value !== hit.level) throw new TougherStartError(`${at}: the bullet is of level ${hit.level}, the setting ${LEVEL_SETTING} stands at ${settings[LEVEL_SETTING].value}; the two differ`);
  const beat = BEAT.exec(hit.text);
  if (!beat) throw new TougherStartError(`${at}: the line does not say "\`<setting>\` <n> s prevents two recolours from being introduced together"`);
  if (!Object.hasOwn(settings, beat[1])) throw new TougherStartError(`${at}: the data holds no setting ${beat[1]}`);
  if (settings[beat[1]].value !== Number(beat[2])) throw new TougherStartError(`${at}: the line gives ${beat[1]} ${beat[2]} s, the setting stands at ${settings[beat[1]].value}; the two differ`);
  const clock = clockOf(hit.minute);
  const rows = minutePattern.rows.map((r, i) => ({ r, i })).filter(({ r }) => r.clock === clock);
  if (rows.length !== 1) throw new TougherStartError(`${at}: ${rows.length} rows of the minute pattern start at ${clock}; the second of minute ${hit.minute} is read from one`);
  return {
    value: { ofSetting: LEVEL_SETTING, level: hit.level, fromMinute: hit.minute, clock, fromS: rows[0].r.startS, words: hit.words, beatSetting: beat[1] },
    provenance: {
      file, line: hit.line, headingLine: head.line, rowLine: minuteProv.rows[rows[0].i].line,
      how: `the sentence "From minute <n>, <words>." of the bullet "- **Level <n>**" under the heading "${HEADING}"; the level held equal to ${LEVEL_SETTING}; the second by the minute pattern's row of that clock; the beat by the setting the line names in code marks`,
    },
  };
}

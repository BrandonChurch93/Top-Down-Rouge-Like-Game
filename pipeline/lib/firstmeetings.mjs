// The first meetings of a level in their written order (views.firstMeetings).
// The plan gives them in one table, under the heading "First meetings in the ten levels of each land" of
// game-plan/ENEMIES-behaviours.md: a row a land, a column a level ("L4, air plus one"), a cell the roles the
// level first shows ("Flier, Summoner"). The paragraph over the table says "In each two-item cell the comma is
// order, not simultaneity", and the minute pattern's clause "Lesson slots" reads its two lessons from that
// order: "`Lesson A` means the first new regular role in that level's first-meeting entry ...; `Lesson B` means
// the second." The rosters say on which level a body is first met, but not in which order two of one level
// are: the order is this table's alone.
//
// A cell is read one of two ways, and a cell that reads neither way stops the build by name:
//   "<role>, <role>"                    roles of the file's own headings, in the order written;
//   "<name> local event (<role>)"       an event of the land: no role of a regular slot (roles is empty), the
//                                       event's name and the role its bodies bear.
// Every entry is held against the rosters: its roles are the roles the land's bodies are first met with on that
// level, and an event is a body of the land of that name, first met on that level. Nothing is typed here but the
// heading and the form of the plan's own words.
export class FirstMeetingsError extends Error {}

export const HEADING = 'First meetings in the ten levels of each land';
/** The sentence that makes the comma of a cell an order. */
export const ORDER_WORDS = 'In each two-item cell the comma is order, not simultaneity';
const COLUMN = /^L(\d+), (.+)$/;
const EVENT = /^(.+) local event \((.+)\)$/;
/** How the rosters write the behaviour of an event's body, by its role. */
export const eventBehaviour = (role) => `${role} (event)`;
export const BEHAVIOUR = 'Behaviour';
export const FIRST_MET = 'First met';

/**
 * @param {{file: string, lines: string[], headings: {line: number, level: number, text: string}[], tables: {line: number, sectionLine: number, header: string[], rows: {line: number, cells: string[]}[]}[]}} md
 * @param {{lands: {code: string, bodies: {name: string, fields: Record<string, {raw: string, level?: number}>}[]}[]}} rosters
 * @param {string[]} roles the regular roles (the minute pattern's: the file's headings with a card of their own name)
 */
export function readFirstMeetings(md, rosters, roles) {
  const file = md.file;
  const heads = md.headings.filter((h) => h.text === HEADING);
  if (heads.length !== 1) throw new FirstMeetingsError(`${file}: ${heads.length} headings read "${HEADING}"; the first meetings stand under one`);
  const head = heads[0];
  const tables = md.tables.filter((t) => t.sectionLine === head.line);
  if (tables.length !== 1) throw new FirstMeetingsError(`${file}:${head.line}: ${tables.length} tables stand under "${HEADING}"; one is read`);
  const table = tables[0];
  const orderLines = [];
  for (let n = head.line + 1; n < table.line; n++) if ((md.lines[n - 1] ?? '').includes(ORDER_WORDS)) orderLines.push(n);
  if (orderLines.length !== 1) throw new FirstMeetingsError(`${file}:${head.line}: ${orderLines.length} lines between the heading and the table say "${ORDER_WORDS}"; without that sentence the order of a cell is not the plan's`);

  if (table.header.length < 2) throw new FirstMeetingsError(`${file}:${table.line}: the table has ${table.header.length} columns; the land and a level at least are read`);
  const columns = table.header.slice(1).map((name, i) => {
    const m = COLUMN.exec(name);
    if (!m) throw new FirstMeetingsError(`${file}:${table.line}: column ${i + 2} reads "${name}" and not "L<n>, <words>"`);
    if (Number(m[1]) !== i + 1) throw new FirstMeetingsError(`${file}:${table.line}: column ${i + 2} reads "${name}"; the levels are read one after another from 1, and this is the place of level ${i + 1}`);
    return { name, level: i + 1, words: m[2] };
  });

  const byCode = new Map(rosters.lands.map((land) => [land.code, land]));
  const order = [], lands = {}, rows = {};
  for (const row of table.rows) {
    const at = `${file}:${row.line}`;
    if (row.cells.length !== table.header.length) throw new FirstMeetingsError(`${at}: the row has ${row.cells.length} cells, the table ${table.header.length} columns`);
    const code = row.cells[0];
    if (Object.hasOwn(lands, code)) throw new FirstMeetingsError(`${at}: the land ${code} has two rows`);
    const land = byCode.get(code);
    if (!land) throw new FirstMeetingsError(`${at}: "${code}" is the code of no land of the rosters`);
    // What the land's roster first meets on a level: the regular roles, and the bodies of an event by their role.
    const met = (level) => {
      const regular = new Set(), events = [];
      for (const body of land.bodies) {
        if (body.fields[FIRST_MET]?.level !== level) continue;
        const behaviour = body.fields[BEHAVIOUR]?.raw ?? '';
        if (roles.includes(behaviour)) regular.add(behaviour);
        else for (const role of roles) if (behaviour === eventBehaviour(role)) events.push({ name: body.name, role });
      }
      return { regular: [...regular], events };
    };
    const levels = columns.map((col, i) => {
      const raw = row.cells[i + 1], cellAt = `${at} (${code}, ${col.name})`, roster = met(col.level);
      const ev = EVENT.exec(raw);
      let entry;
      if (ev) {
        if (!roles.includes(ev[2])) throw new FirstMeetingsError(`${cellAt}: "${raw}" names the role "${ev[2]}", no role of the file's headings`);
        entry = { level: col.level, raw, roles: [], event: { name: ev[1], role: ev[2] } };
      } else {
        const written = raw.split(',').map((w) => w.trim());
        for (const w of written) if (!roles.includes(w)) throw new FirstMeetingsError(`${cellAt}: "${w}" of the cell "${raw}" is no role of the file's headings, and the cell is no "<name> local event (<role>)"`);
        if (new Set(written).size !== written.length) throw new FirstMeetingsError(`${cellAt}: the cell "${raw}" names a role twice`);
        entry = { level: col.level, raw, roles: written, event: null };
      }
      // The two places of the plan agree on who is met; the table alone says in which order.
      const want = [...roster.regular].sort(), have = [...entry.roles].sort();
      if (want.join('|') !== have.join('|')) throw new FirstMeetingsError(`${cellAt}: the cell names ${have.length ? have.join(', ') : 'no regular role'}; the roster of ${code} first meets ${want.length ? want.join(', ') : 'no regular role'} on level ${col.level}; the two differ`);
      const eventsHave = entry.event ? [`${entry.event.name} (${entry.event.role})`] : [], eventsWant = roster.events.map((e) => `${e.name} (${e.role})`).sort();
      if (eventsHave.join('|') !== eventsWant.join('|')) throw new FirstMeetingsError(`${cellAt}: the cell names ${eventsHave.length ? `the event ${eventsHave[0]}` : 'no event'}; the roster of ${code} first meets ${eventsWant.length ? `the event ${eventsWant.join(', ')}` : 'no event'} on level ${col.level}; the two differ`);
      return entry;
    });
    order.push(code);
    lands[code] = { land: code, levels };
    rows[code] = row.line;
  }
  if (order.length === 0) throw new FirstMeetingsError(`${file}:${table.line}: the table has no row`);
  for (const land of rosters.lands) if (!Object.hasOwn(lands, land.code)) throw new FirstMeetingsError(`${file}:${table.line}: the land ${land.code} of the rosters has no row in the table`);
  // A regular role the roster first meets past the table's last level would be a lesson with no entry.
  const last = columns[columns.length - 1].level;
  for (const land of rosters.lands) for (const body of land.bodies) {
    const level = body.fields[FIRST_MET]?.level, behaviour = body.fields[BEHAVIOUR]?.raw ?? '';
    if (typeof level === 'number' && level > last && (roles.includes(behaviour) || roles.some((r) => behaviour === eventBehaviour(r)))) throw new FirstMeetingsError(`${file}:${table.line}: the roster of ${land.code} first meets ${body.name} (${behaviour}) on level ${level}; the table's last column is level ${last}`);
  }
  return {
    value: { heading: HEADING, orderWords: ORDER_WORDS, columns, order, lands },
    provenance: {
      file, line: head.line, table: table.line, orderLine: orderLines[0], rows,
      how: `the table under the heading "${HEADING}": a row by its land's code, a column by "L<n>, <words>", a cell as roles in the order written ("<role>, <role>") or as an event ("<name> local event (<role>)"); each entry held against the level the land's roster first meets its bodies on`,
    },
  };
}

// The first meetings of a level in their written order (views.firstMeetings; asked by the Land 2 team, Dec 9,
// 2026): the view is what the reader makes of the plan's table and the rosters, and the reader stops by name
// when the table, a cell or the rosters no longer read so. No land, level or role is typed here: every fault
// is made from the plan's own text and the made rosters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readFirstMeetings, FirstMeetingsError, HEADING, ORDER_WORDS, BEHAVIOUR, FIRST_MET, eventBehaviour } from '../lib/firstmeetings.mjs';

const views = loadData('views.json'), view = views.firstMeetings, prov = loadData('provenance/views.json').firstMeetings;
const rosters = loadData('rosters.json'), roles = views.minutePattern.roles;
const planText = recordText(prov.file), planLines = planText.split('\n');
const made = (o = {}) => readFirstMeetings({ file: prov.file, ...parseMd(o.plan ?? planText) }, o.rosters ?? rosters, o.roles ?? roles);
const copy = () => JSON.parse(JSON.stringify(rosters));
const withLine = (n, f) => planLines.map((l, i) => (i === n - 1 ? f(l) : l)).join('\n');
const stops = (o, re) => assert.throws(() => made(o), (e) => e instanceof FirstMeetingsError && re.test(e.message));
// An entry of two roles, and an entry that is an event, found in the made view (not typed).
const two = (() => { for (const land of view.order) for (const e of view.lands[land].levels) if (e.roles.length === 2) return { land, e }; return null; })();
const event = (() => { for (const land of view.order) for (const e of view.lands[land].levels) if (e.event) return { land, e }; return null; })();

test('first meetings: the view is what the reader makes of the plan and the rosters; a cell of two roles turned round turns the entry round and nothing else', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.equal(view.heading, HEADING);
  assert.equal(view.orderWords, ORDER_WORDS);
  assert.ok(planLines[prov.orderLine - 1].includes(ORDER_WORDS));
  assert.ok(two && event, 'the table holds an entry of two roles and an entry that is an event');
  // the order is the cell's: the same cell written the other way round gives the other order
  const row = prov.rows[two.land], turned = [...two.e.roles].reverse().join(', ');
  const t = made({ plan: withLine(row, (l) => { const cells = l.split('|'); cells[two.e.level + 1] = ` ${turned} `; return cells.join('|'); }) });
  assert.deepEqual(t.value.lands[two.land].levels[two.e.level - 1].roles, [...two.e.roles].reverse());
  assert.equal(t.value.lands[two.land].levels[two.e.level - 1].raw, turned);
  const rest = (v) => ({ ...v, lands: { ...v.lands, [two.land]: { ...v.lands[two.land], levels: v.lands[two.land].levels.filter((e) => e.level !== two.e.level) } } });
  assert.deepEqual(rest(t.value), rest(view));
});

test('first meetings: the reader stops by name when the heading, the sentence of the order, a column, a row or a cell no longer reads so, and when the table and the rosters differ', () => {
  // the heading gone
  stops({ plan: withLine(prov.line, (l) => `${l} once`) }, /0 headings read/);
  // the sentence that makes the comma an order gone: the order would be a guess
  stops({ plan: withLine(prov.orderLine, (l) => l.replace(ORDER_WORDS, '')) }, /0 lines between the heading and the table say/);
  // a column that is no level
  stops({ plan: withLine(prov.table, (l) => l.replace(`| ${view.columns[0].name} |`, `| ${view.columns[0].words} |`)) }, /and not "L<n>, <words>"/);
  // two columns in each other's place
  stops({ plan: withLine(prov.table, (l) => l.replace(`| ${view.columns[0].name} |`, '| @ |').replace(`| ${view.columns[1].name} |`, `| ${view.columns[0].name} |`).replace('| @ |', `| ${view.columns[1].name} |`)) }, /the levels are read one after another from 1/);
  // a land of no roster, a land twice, a land with no row
  const first = view.order[0], second = view.order[1];
  stops({ plan: withLine(prov.rows[first], (l) => l.replace(`| ${first} |`, `| ${first}${first} |`)) }, /is the code of no land of the rosters/);
  stops({ plan: withLine(prov.rows[second], (l) => l.replace(`| ${second} |`, `| ${first} |`)) }, /has two rows/);
  stops({ plan: planLines.filter((_, i) => i !== prov.rows[second] - 1).join('\n') }, new RegExp(`the land ${second} of the rosters has no row in the table`));
  // a row a cell short
  stops({ plan: withLine(prov.rows[first], (l) => l.split('|').slice(0, -2).join('|') + '|') }, /cells, the table/);
  // a word that is no role; a role twice
  stops({ plan: withLine(prov.rows[two.land], (l) => l.replace(`| ${two.e.raw} |`, `| ${two.e.roles[0]}, ${two.e.roles[1].toLowerCase()} |`)) }, /is no role of the file's headings/);
  stops({ plan: withLine(prov.rows[two.land], (l) => l.replace(`| ${two.e.raw} |`, `| ${two.e.roles[0]}, ${two.e.roles[0]} |`)) }, /names a role twice/);
  // an event of a role that is none
  stops({ plan: withLine(prov.rows[event.land], (l) => l.replace(`(${event.e.event.role})`, `(${event.e.event.role.toLowerCase()})`)) }, /no role of the file's headings/);
  // the table names a role the roster does not first meet on that level (one role of the cell dropped)
  stops({ plan: withLine(prov.rows[two.land], (l) => l.replace(`| ${two.e.raw} |`, `| ${two.e.roles[0]} |`)) }, /the two differ/);
  // the roster first meets a body of a role of the cell on another level
  {
    const r = copy(), land = r.lands.find((l) => l.code === two.land);
    const body = land.bodies.find((b) => b.fields[BEHAVIOUR].raw === two.e.roles[1] && b.fields[FIRST_MET].level === two.e.level);
    body.fields[FIRST_MET].level = two.e.level + 1;
    stops({ rosters: r }, /the two differ/);
  }
  // the event's name is not the roster body's; the event's body gone from the roster
  stops({ plan: withLine(prov.rows[event.land], (l) => l.replace(event.e.event.name, `${event.e.event.name} ${event.e.event.name}`)) }, /the cell names the event .* the roster of .* first meets the event .* the two differ/);
  {
    const r = copy(), land = r.lands.find((l) => l.code === event.land);
    land.bodies = land.bodies.filter((b) => b.fields[BEHAVIOUR].raw !== eventBehaviour(event.e.event.role));
    stops({ rosters: r }, /first meets no event on level/);
  }
  // a regular role first met past the table's last level
  {
    const r = copy(), last = view.columns[view.columns.length - 1].level, land = r.lands.find((l) => l.code === view.order[0]);
    const e = view.lands[view.order[0]].levels[last - 1];
    const extra = JSON.parse(JSON.stringify(land.bodies.find((b) => b.fields[BEHAVIOUR].raw === e.roles[0] && b.fields[FIRST_MET].level === last)));
    extra.name = `${extra.name} ${extra.name}`; extra.fields[FIRST_MET].level = last + 1;
    land.bodies.push(extra);
    stops({ rosters: r }, /the table's last column is level/);
  }
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('first meetings: a second table under the heading, a table of the land alone or with no row, and an event\'s body past the last level each stop the reader by their own name; the faults name their own column, level and roles; a line above the heading or the table\'s own header that says the order words is no line between the two', () => {
  const first = view.order[0], lastRow = Math.max(...Object.values(prov.rows));
  const tableLines = [prov.table, prov.table + 1, ...Object.values(prov.rows)];
  stops({ plan: withLine(lastRow, (l) => `${l}\n\n| one | two |\n|---|---|\n| a | b |`) }, /2 tables stand under/);
  const cut = (cells) => planLines.map((l, i) => (tableLines.includes(i + 1) ? l.split('|').slice(0, cells + 1).join('|') + '|' : l)).join('\n');
  stops({ plan: cut(1) }, /the table has 1 columns; the land and a level at least are read/);
  // the land and one level are enough for the table to be read: the fault is another, further on
  assert.throws(() => made({ plan: cut(2) }), (e) => e instanceof FirstMeetingsError && !/the table has \d+ columns/.test(e.message));
  stops({ plan: planLines.filter((_, i) => !Object.values(prov.rows).includes(i + 1)).join('\n') }, /the table has no row/);
  // the faults say which column, which level and which roles
  stops({ plan: withLine(prov.table, (l) => l.replace(`| ${view.columns[0].name} |`, `| ${view.columns[0].words} |`)) }, /column 2 reads ".*" and not "L<n>, <words>"/);
  stops({ plan: withLine(prov.table, (l) => l.replace(`| ${view.columns[0].name} |`, '| @ |').replace(`| ${view.columns[1].name} |`, `| ${view.columns[0].name} |`).replace('| @ |', `| ${view.columns[1].name} |`)) }, /column 2 reads ".*"; the levels are read one after another from 1, and this is the place of level 1$/);
  const both = [...two.e.roles].sort().join(', ');
  stops({ plan: withLine(prov.rows[two.land], (l) => l.replace(`| ${two.e.raw} |`, `| ${two.e.roles[0]} |`)) }, new RegExp(`the cell names ${two.e.roles[0]}; the roster of ${two.land} first meets ${both} on level ${two.e.level}; the two differ`));
  // the order words above the heading, and in the first cell of the table's header: the one line between stays the one
  assert.deepEqual(made({ plan: withLine(prov.line, (l) => `${planLines[prov.orderLine - 1]}\n${l}`) }).value, view);
  assert.deepEqual(made({ plan: withLine(prov.table, (l) => l.replace(/^\|([^|]*)\|/, (_, c) => `|${c}${ORDER_WORDS} |`)) }).value, view);
  // past the table's last level: the body of an event stops the reader, a body of no role does not
  const last = view.columns[view.columns.length - 1].level;
  const past = (behaviour) => { const r = copy(), land = r.lands.find((l) => l.code === first); const extra = JSON.parse(JSON.stringify(land.bodies[0])); extra.name = `${extra.name} ${extra.name}`; extra.fields[BEHAVIOUR].raw = behaviour; extra.fields[FIRST_MET].level = last + 1; land.bodies.push(extra); return r; };
  stops({ rosters: past(eventBehaviour(roles[roles.length - 1])) }, /the table's last column is level/);
  assert.deepEqual(made({ rosters: past('A behaviour of no role') }).value, view);
});

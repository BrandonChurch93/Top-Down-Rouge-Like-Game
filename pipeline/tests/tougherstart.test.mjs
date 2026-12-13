// From which minute of a level the tougher forms are shown (views.tougherTierStart): the view is what the
// reader makes of the plan, the settings and the minute pattern, and the reader stops by name when the line
// no longer reads so. No number and no word of the game is typed here: every fault is made from the plan's
// own text and the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readTougherStart, TougherStartError, HEADING, LEVEL_SETTING, clockOf } from '../lib/tougherstart.mjs';

const views = loadData('views.json'), view = views.tougherTierStart, allProv = loadData('provenance/views.json'), prov = allProv.tougherTierStart;
const settings = loadData('settings.json');
const planText = recordText(prov.file), planLines = planText.split('\n');
const made = (o = {}) => { const md = parseMd(o.plan ?? planText); return readTougherStart({ file: prov.file, lines: md.lines, headings: md.headings }, o.settings ?? settings, o.minute ?? views.minutePattern, allProv.minutePattern); };
const copy = (v) => JSON.parse(JSON.stringify(v));
const withLine = (n, f) => planLines.map((l, i) => (i === n - 1 ? f(l) : l)).join('\n');
const stops = (o, re) => assert.throws(() => made(o), (e) => e instanceof TougherStartError && re.test(e.message));
const sentence = `From minute ${view.fromMinute}, ${view.words}.`;

test('tougher start: the view is what the reader makes; another minute on the line gives that minute\'s own row', () => {
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, prov);
  assert.equal(view.ofSetting, LEVEL_SETTING);
  assert.equal(view.clock, clockOf(view.fromMinute));
  assert.ok(planLines[prov.line - 1].includes(sentence));
  assert.equal(planLines[prov.headingLine - 1].replace(/^#+ /, ''), HEADING);
  // the sentence is read under its heading alone: the same bullet once more under a later heading changes nothing
  assert.deepEqual(made({ plan: `${planText}\n- **Level ${view.level}**: ${sentence}\n` }).value, view);
  // the minute is the line's: with the minute after it written there, the row after it is read
  const at = views.minutePattern.rows.findIndex((r) => r.clock === view.clock), nextRow = views.minutePattern.rows[at + 1];
  const other = Number(nextRow.clock.split(':')[0]);
  assert.equal(clockOf(other), nextRow.clock);
  const t = made({ plan: withLine(prov.line, (l) => l.replace(`From minute ${view.fromMinute},`, `From minute ${other},`)) });
  assert.equal(t.value.fromMinute, other);
  assert.equal(t.value.fromS, nextRow.startS);
  assert.equal(t.provenance.rowLine, allProv.minutePattern.rows[at + 1].line);
});

test('tougher start: the reader stops by name when the heading, the sentence, the bullet, the level, the beat or the row no longer reads so', () => {
  stops({ plan: withLine(prov.headingLine, (l) => `${l} once`) }, /0 headings read/);
  // the sentence gone; the sentence twice
  stops({ plan: withLine(prov.line, (l) => l.replace('From minute', 'After minute')) }, /0 sentences under .* say "From minute <n>, \.\.\."/);
  stops({ plan: withLine(prov.line, (l) => l.replace(sentence, `${sentence} ${sentence}`)) }, /2 sentences under/);
  // the sentence on a line that is no bullet of a level
  stops({ plan: withLine(prov.line, (l) => l.replace(`- **Level ${view.level}**: `, '')) }, /is no bullet "- \*\*Level <n>\*\*: \.\.\."/);
  // the bullet of another level than the setting's; the setting gone
  stops({ plan: withLine(prov.line, (l) => l.replace(`- **Level ${view.level}**: `, `- **Level ${view.level + 1}**: `)) }, new RegExp(`the setting ${LEVEL_SETTING} stands at ${view.level}; the two differ`));
  { const s = copy(settings); s[LEVEL_SETTING].value = view.level + 1; stops({ settings: s }, /the two differ/); }
  { const s = copy(settings); delete s[LEVEL_SETTING]; stops({ settings: s }, new RegExp(`the data holds no setting ${LEVEL_SETTING}`)); }
  // the beat: its words gone, its setting unknown, its number another than the setting's
  stops({ plan: withLine(prov.line, (l) => l.replace('prevents two recolours', 'keeps two recolours')) }, /the line does not say/);
  { const s = copy(settings); delete s[view.beatSetting]; stops({ settings: s }, new RegExp(`the data holds no setting ${view.beatSetting}`)); }
  { const s = copy(settings); s[view.beatSetting].value += 1; stops({ settings: s }, /the setting stands at .*; the two differ/); }
  // a minute the pattern has no row of; a clock that two rows bear
  const past = views.minutePattern.rows.length + Number(views.minutePattern.rows[views.minutePattern.rows.length - 1].clock.split(':')[0]);
  stops({ plan: withLine(prov.line, (l) => l.replace(`From minute ${view.fromMinute},`, `From minute ${past},`)) }, /0 rows of the minute pattern start at/);
  { const m = copy(views.minutePattern); m.rows.push(copy(m.rows.find((r) => r.clock === view.clock))); stops({ minute: m }, /2 rows of the minute pattern start at/); }
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026): the plan's own
// bullet on made-up pages of a few lines.
test('tougher start: the bullet may be the last line of the file; a line above the heading and a heading that follows are no lines under the heading', () => {
  const bullet = planLines[prov.line - 1];
  assert.deepEqual(made({ plan: [`## ${HEADING}`, bullet].join('\n') }).value, view);
  assert.deepEqual(made({ plan: [bullet, `## ${HEADING}`, bullet, `## ${sentence}`].join('\n') }).value, view);
});

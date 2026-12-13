// The two rings of the Walled Courtyard's pinned pillars (views.courtyardPillars): the view against the plan's
// own line, read here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readCourtyardPillars, CourtyardError } from '../lib/courtyard.mjs';

const view = loadData('views.json').courtyardPillars, prov = loadData('provenance/views.json').courtyardPillars;
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const lines = recordText(prov.file).split('\n');
const planLine = lines[prov.line - 1];
const run = (line = planLine) => readCourtyardPillars(new Map([[prov.file, { lines: lines.map((l, i) => (i === prov.line - 1 ? line : l)) }]]), settings, settingsProv);
const clone = (v) => JSON.parse(JSON.stringify(v));
const fails = (line, words) => assert.throws(() => run(line), (e) => e instanceof CourtyardError && words.test(e.message), String(words));

test('courtyard pillars: the view is what the reader makes of the plan line; every point stands on that line as the plan writes it', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone(r.provenance), prov);
  assert.equal(view.ofSetting, prov.agreesWith.setting);
  assert.ok(planLine.includes(`\`${view.ofSetting} = ${settings[view.ofSetting].raw}\``));
  assert.deepEqual({ file: prov.agreesWith.file, line: prov.agreesWith.line }, { file: settingsProv[view.ofSetting].file, line: settingsProv[view.ofSetting].line });
  const signed = (n) => (n > 0 ? `+${n}` : String(n));
  let at = 0, all = 0;
  for (const ring of view.order) {
    const r_ = view.rings[ring];
    const head = planLine.indexOf(`${ring} ${r_.count} at `, at);
    assert.ok(head > at, ring);
    at = head;
    assert.equal(r_.points.length, r_.count);
    for (const p of r_.points) {
      const pair = `\`(${signed(p.x_L)}, ${signed(p.y_L)})\``;
      const here = planLine.indexOf(pair, at);
      assert.ok(here > at, `${ring} ${pair}`);
      at = here;
      assert.equal(Math.abs(p.x_L - view.centre.x_L), r_.offset_L);
      assert.equal(Math.abs(p.y_L - view.centre.y_L), r_.offset_L);
    }
    all += r_.count;
  }
  assert.equal(all, settings[view.ofSetting].value);
  assert.equal(new Set(view.order.map((ring) => view.rings[ring].offset_L)).size, view.order.length);
});

test('courtyard pillars: a line that no longer reads so stops the reader by name; nothing is fallen back to', () => {
  const first = view.rings[view.order[0]], pair = /`\([^)]*\)`, /;
  fails(planLine.replace(`${view.order[0]} ${first.count} at `, `${view.order[0]} ring at `), /lines of the plan name courtyard_pillar_count and list/);
  fails(planLine.replace(pair, ''), /says \d+ and lists \d+ points/);
  fails(planLine.replace(`\`${view.ofSetting} = ${settings[view.ofSetting].raw}\``, `\`${view.ofSetting} = ${settings[view.ofSetting].value + 1}\``), /and the setting says/);
  fails(planLine.replace(/`\(([+-][\d.]+), /, (_, x) => `\`(${x}1, `), /is not diagonal/);
  fails(planLine.replace('measured in `L`', 'measured in `px`'), /not in `L`/);
  const twice = /at (`\([^)]*\)`), (`\([^)]*\)`)/.exec(planLine);
  fails(planLine.replace(`${twice[1]}, ${twice[2]}`, `${twice[1]}, ${twice[1]}`), /lists a point twice/);
  const none = new Map([[prov.file, { lines: lines.filter((_, i) => i !== prov.line - 1) }]]);
  assert.throws(() => readCourtyardPillars(none, settings, settingsProv), (e) => e instanceof CourtyardError && /0 lines of the plan/.test(e.message));
  const noSetting = clone(settings); delete noSetting[view.ofSetting];
  assert.throws(() => readCourtyardPillars(new Map([[prov.file, { lines }]]), noSetting, settingsProv), (e) => e instanceof CourtyardError && /holds no number/.test(e.message));
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('courtyard pillars: a ring named twice, and rings that list fewer pillars than the setting counts, stop the reader by name', () => {
  const [one, two] = view.order, first = view.rings[one], second = view.rings[two];
  fails(planLine.replace(` and ${two} ${second.count} at `, ` and ${one} ${second.count} at `), /the ring ".*" stands twice/);
  // one point less in the first ring, and its own count one less: the ring agrees with itself, the sum no longer with the setting
  const fewer = planLine.replace(`${one} ${first.count} at `, `${one} ${first.count - 1} at `).replace(/`\([^)]*\)`, /, '');
  fails(fewer, /the rings list \d+ pillars and courtyard_pillar_count is/);
});

// The sizes the names of a Level up hand may take (views.handNames; the keeper's row O2754): against the rule's
// own lines and the composer's type scale, and each stop by name when a line no longer reads so. No size, no
// role and no count is typed here: every expected one is read from the record's text, and every fault is made
// from that text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readHandNames, HandNameError, WHERE_HEADER, PARTS } from '../lib/handnames.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const manifest = loadData('MANIFEST.json');
const wherePath = 'pipeline/hand-names.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const made = (read = recordText, text = whereText) => readHandNames(read, { path: wherePath, text });
const whereRows = whereText.trimEnd().split('\n').slice(1).map((l) => l.split('\t'));
const rowOf = (part) => whereRows.find((r) => r[0] === part);
const numbers = (s) => (s.match(/\d+/g) ?? []).map(Number);

test('hand names: the view is what the reader makes of the rule and the type scale; each size is its role\'s cell of its shape, and the ladder is the rungs, then a step at a time, the floor last', () => {
  const view = views.handNames, p = prov.handNames;
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual({ ...m.provenance, sha256: p.sha256 }, p);
  assert.equal(p.where, wherePath);
  assert.deepEqual(whereRows.map((r) => r[0]).sort(), [...PARTS].sort());
  // the where file holds no number, and names no role: none in code marks, and the floor's words are not its role
  const roles = [...view.roles.rungs, view.roles.floor];
  for (const r of whereRows) {
    assert.ok(!/\d/.test([r[0], r[2]].join(' ')), r[0]);
    assert.ok(!r[2].includes('`'), `${r[0]} names a thing in code marks`);
  }
  assert.ok(!roles.includes(rowOf('floor')[2]));
  // the rule's line: the two roles in its code marks, the count and the share in a word, as the where rows read them
  for (const part of ['rungs', 'step', 'air']) {
    const at = p.parts[part], lines = recordText(at.file).split('\n');
    assert.equal(at.file, rowOf(part)[1], part);
    for (const n of [at.line, ...at.alsoLines]) {
      const said = part === 'rungs' ? rowOf(part)[2].replace('<role>', `\`${view.roles.rungs[0]}\``).replace('<role>', `\`${view.roles.rungs[1]}\``)
        : rowOf(part)[2].replace(part === 'step' ? '<count>' : '<share>', at.raw);
      assert.ok(lines[n - 1].includes(said), `${part}: ${at.file}:${n} holds "${said}"`);
    }
    assert.ok(at.alsoLines.every((n) => n > at.line), part);
    assert.match(manifest.sources[at.file].sha256, /^[0-9a-f]{64}$/);
    assert.equal(p.sha256[at.file], manifest.sources[at.file].sha256);
  }
  assert.ok(Number.isInteger(view.step) && view.step > 0);
  assert.ok(Number.isInteger(view.air.parts) && view.air.parts > 1);
  assert.equal(view.air.share, 1 / view.air.parts);
  assert.equal(view.air.raw, p.parts.air.raw);
  // the type scale: the shapes of the line NAMES, a role's row with one cell a shape, the roles that do not grow
  const scaleFile = p.parts.floor.file, scale = recordText(scaleFile).split('\n');
  assert.equal(scaleFile, rowOf('floor')[1]);
  assert.equal(p.sha256[scaleFile], manifest.sources[scaleFile].sha256);
  const quoted = (line) => [...line.replace(/#.*$/, '').matchAll(/'([a-z0-9_]+)'/g)].map((x) => x[1]);
  assert.deepEqual(quoted(scale[p.shapes.line - 1]), view.order);
  assert.ok(scale[p.shapes.line - 1].startsWith('NAMES = ('));
  assert.ok(scale[p.fixed.line - 1].startsWith('FIXED = ('));
  const fixed = quoted(scale[p.fixed.line - 1]);
  assert.deepEqual(Object.keys(view.scales).sort(), [...roles].sort());
  for (const role of roles) {
    const at = p.roles[role], line = scale[at.line - 1];
    assert.equal(at.raw, line, role);
    assert.ok(line.trimStart().startsWith(`'${role}':`), role);
    const cells = numbers(line.slice(line.indexOf('('), line.indexOf(')')));
    assert.equal(cells.length, view.order.length, role);
    view.order.forEach((shape, i) => {
      const of = view.shapes[shape];
      assert.equal(role === view.roles.floor ? of.floor : of.rungs[view.roles.rungs.indexOf(role)], cells[i], `${role} on ${shape}`);
    });
    assert.equal(view.scales[role], !fixed.includes(role), role);
  }
  // the floor's role: the one row of the scale whose own comment opens with the where row's words
  assert.ok(p.parts.floor.raw.startsWith(rowOf('floor')[2]));
  assert.equal(p.parts.floor.line, p.roles[view.roles.floor].line);
  assert.ok(scale[p.parts.floor.line - 1].includes(`# ${p.parts.floor.raw}`));
  // the ladder of each shape
  assert.deepEqual(Object.keys(view.shapes).sort(), [...view.order].sort());
  for (const shape of view.order) {
    const { rungs, floor, ladder } = view.shapes[shape];
    assert.equal(rungs.length, view.roles.rungs.length, shape);
    assert.deepEqual(ladder.slice(0, new Set(rungs).size), [...new Set(rungs)], shape);
    assert.equal(ladder[ladder.length - 1], floor, shape);
    for (let i = 1; i < ladder.length; i++) assert.ok(ladder[i] < ladder[i - 1], `${shape}: the ladder steps down`);
    const after = ladder.slice(new Set(rungs).size - 1);
    for (let i = 1; i < after.length; i++) {
      const gap = after[i - 1] - after[i];
      assert.ok(i === after.length - 1 ? gap > 0 && gap <= view.step : gap === view.step, `${shape}: ${after[i - 1]} to ${after[i]} is a step of ${view.step}, the last no more`);
    }
  }
});

test('hand names: a line of the rule that is gone or reads otherwise in one of its places, a count or a share that is no word of one, a role the scale does not hold or holds twice, a row of the scale that is no whole number a shape, a rung that steps up or stands under the floor, a floor\'s comment that is gone or stands twice, and a where row that types a number, lacks a mark, stands twice or is missing, each stop by name', () => {
  const view = views.handNames, p = prov.handNames;
  const ruleFile = p.parts.rungs.file, scaleFile = p.parts.floor.file;
  const rule = recordText(ruleFile), scale = recordText(scaleFile);
  const withText = (file, t) => (f) => (f === file ? t : recordText(f));
  const fails = (read, re, where = whereText) => assert.throws(() => made(read, where), (e) => e instanceof HandNameError && re.test(e.message), String(re));
  const [first, second] = view.roles.rungs, floorRole = view.roles.floor;
  const ladderWords = rowOf('rungs')[2].replace('<role>', `\`${first}\``).replace('<role>', `\`${second}\``);
  const stepWords = rowOf('step')[2].replace('<count>', p.parts.step.raw), airWords = rowOf('air')[2].replace('<share>', p.parts.air.raw);
  // the rule's lines
  fails(withText(ruleFile, rule.replaceAll(ladderWords, ladderWords.replace('steps down', 'goes down'))), /no line of .* reads "every name/);
  fails(withText(ruleFile, rule.replace(ladderWords, ladderWords.replace(`\`${second}\``, `\`${floorRole}\``))), /the lines of the file differ/);
  fails(withText(ruleFile, rule.replaceAll(ladderWords, ladderWords.replace(`\`${second}\``, `\`${first}\``))), new RegExp(`the ladder names the role ${first} twice`));
  fails(withText(ruleFile, rule.replaceAll(ladderWords, ladderWords.replace(`\`${second}\``, '`no_such_role`'))), /holds no row of the role no_such_role/);
  fails(withText(ruleFile, rule.replaceAll(stepWords, stepWords.replace(p.parts.step.raw, 'some'))), /"some" is no count above nought in a word/);
  fails(withText(ruleFile, rule.replaceAll(stepWords, stepWords.replace(p.parts.step.raw, 'zero'))), /"zero" is no count above nought in a word/);
  fails(withText(ruleFile, rule.replace(stepWords, stepWords.replace(p.parts.step.raw, 'three'))), /the lines of the file differ/);
  fails(withText(ruleFile, rule.replaceAll(stepWords, 'the names go down together')), /no line of .* reads "the names go down together <count>/);
  fails(withText(ruleFile, rule.replaceAll(airWords, airWords.replace(p.parts.air.raw, 'little'))), /"little" is no share in a word/);
  fails(withText(ruleFile, rule.replace(airWords, airWords.replace(p.parts.air.raw, 'third'))), /the lines of the file differ/);
  // the type scale
  const lines = scale.split('\n');
  const rowText = (role) => lines[p.roles[role].line - 1];
  const cellsOf = (role) => rowText(role).slice(rowText(role).indexOf('('), rowText(role).indexOf(')') + 1);
  const swap = (role, cells) => scale.replace(rowText(role), rowText(role).replace(cellsOf(role), cells));
  const sizes = (role) => numbers(cellsOf(role));
  fails(withText(scaleFile, scale.replace(rowText(first), `${rowText(first)}\n${rowText(first)}`)), new RegExp(`the role ${first} stands twice in _TYPE`));
  fails(withText(scaleFile, scale.replace(rowText(second), rowText(second).replace(`'${second}'`, `'${second}_gone'`))), new RegExp(`holds no row of the role ${second}`));
  fails(withText(scaleFile, swap(first, `(${sizes(first).slice(1).join(', ')})`)), new RegExp(`the row of ${first} is not one whole number for each of the ${view.order.length} shapes`));
  fails(withText(scaleFile, swap(first, `(${sizes(first).map((n, i) => (i === 0 ? `${n}.5` : n)).join(', ')})`)), new RegExp(`the row of ${first} is not one whole number`));
  fails(withText(scaleFile, swap(second, `(${sizes(first).map((n, i) => (i === 0 ? n + 1 : n)).join(', ')})`)), new RegExp(`on ${view.order[0]} the rung ${second} \\(\\d+\\) is larger than the rung before it, ${first}`));
  fails(withText(scaleFile, swap(floorRole, `(${sizes(second).map((n, i) => (i === 0 ? n + 1 : n)).join(', ')})`)), new RegExp(`on ${view.order[0]} the rung ${second} \\(\\d+\\) is under the floor ${floorRole}`));
  fails(withText(scaleFile, scale.replace(rowText(floorRole), rowText(floorRole).replace(`# ${p.parts.floor.raw}`, '# the small words'))), /0 rows of the type scale .* open their comment with/);
  fails(withText(scaleFile, scale.replace(rowText(first), rowText(first).replace(/#.*$/, `# ${p.parts.floor.raw}`))), /2 rows of the type scale .* open their comment with/);
  fails(withText(scaleFile, scale.replace(lines[p.shapes.line - 1], lines[p.shapes.line - 1].replace('NAMES = ', 'SHAPE_NAMES = '))), /0 lines of .* read "NAMES = \(\.\.\.\)"/);
  fails(withText(scaleFile, scale.replace(lines[p.fixed.line - 1], '')), /0 lines of .* read "FIXED = \(\.\.\.\)"/);
  fails(withText(scaleFile, scale.replace(lines[p.shapes.line - 1], lines[p.shapes.line - 1].replace(`'${view.order[0]}', `, ''))), /is not one whole number for each of the \d+ shapes/);
  // a role that the line FIXED names does not grow
  const fixedLine = lines[p.fixed.line - 1];
  assert.equal(made(withText(scaleFile, scale.replace(fixedLine, fixedLine.replace('FIXED = (', `FIXED = ('${first}', `)))).value.scales[first], false);
  // the where file
  const where = whereText.split('\n');
  const at = (part) => where.findIndex((l) => l.startsWith(`${part}\t`));
  const withRow = (part, cells) => where.map((l, i) => (i === at(part) ? cells.join('\t') : l)).join('\n');
  const cells = (part) => where[at(part)].split('\t');
  fails(recordText, /the row holds a number; a value is never written here/, withRow('step', [cells('step')[0], cells('step')[1], cells('step')[2].replace('<count>', String(view.step)), cells('step')[3]]));
  fails(recordText, /must hold <count> once/, withRow('step', [cells('step')[0], cells('step')[1], cells('step')[2].replace('<count>', 'a few'), cells('step')[3]]));
  fails(recordText, /must hold <role> 2 times/, withRow('rungs', [cells('rungs')[0], cells('rungs')[1], cells('rungs')[2].replace('<role>', 'the larger'), cells('rungs')[3]]));
  fails(recordText, /must hold <share> once/, withRow('air', [cells('air')[0], cells('air')[1], `${cells('air')[2]} <share>`, cells('air')[3]]));
  fails(recordText, /the part step stands twice/, [...where.slice(0, at('step') + 1), where[at('step')], ...where.slice(at('step') + 1)].join('\n'));
  fails(recordText, /no row of the part floor/, where.filter((l, i) => i !== at('floor')).join('\n'));
  fails(recordText, /"ladder" is no part of the names' sizes/, withRow('rungs', ['ladder', ...cells('rungs').slice(1)]));
  fails(recordText, /four columns are needed/, withRow('air', cells('air').slice(0, 3)));
  fails(recordText, /the header must be/, whereText.replace(WHERE_HEADER, WHERE_HEADER.replace('reads', 'says')));
  // a file the clone and the plan commit do not hold: the reader's fault comes through
  assert.throws(() => made(() => { throw new Error('not in this clone'); }), /not in this clone/);
});

// A made-up rule and a made-up type scale: the ladder a rung at the floor and a step of one give, the lines of the
// scale the reader takes, and each stop by its own words. No value of the game is typed here.
test('hand names: on a made rule and a made scale a rung may stand at the floor, the floor is laid once, a step of one is a step, only the rows inside the table are rows, and every stop says its own words', () => {
  const RULE = 'made/rule.md', SCALE = 'made/scale.py', WHERE = 'made.where.tsv';
  const rule = ['# The names', '', 'The names step from `made_big` to `made_small`.', 'Then they go down three points at a time.', 'A name keeps a quarter of its size as air.', ''].join('\n');
  const scale = [
    "NAMES = ('narrow', 'wide',)", "FIXED = ('made_floor',)  # does not grow", '_TYPE = {',
    "    'made_big': (20, 30),  # the large", "    'made_small': (14, 30),", "    'made_floor': (14, 16),  # the least a name may be", "    'made_other': (9, 9),",
    '}', "    'made_after': (9, 9),  # the least a name may be, past the table", '',
  ].join('\n');
  const rows = { rungs: [RULE, 'step from <role> to <role>', 'made'], step: [RULE, 'go down <count> points at a time', 'made'], air: [RULE, 'keeps a <share> of its size', 'made'], floor: [SCALE, 'the least a name', 'made'] };
  const whereOf = (r = rows) => `${WHERE_HEADER}\n${Object.entries(r).map(([part, cells]) => [part, ...cells].join('\t')).join('\n')}\n`;
  const run = (files = {}, where = whereOf()) => readHandNames((f) => ({ [RULE]: rule, [SCALE]: scale, ...files })[f], { path: WHERE, text: where });
  const says = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof HandNameError, e.stack); assert.equal(e.message, message); return true; }, message);
  const got = run();
  assert.deepEqual(got.value, {
    order: ['narrow', 'wide'], roles: { rungs: ['made_big', 'made_small'], floor: 'made_floor' }, scales: { made_big: true, made_small: true, made_floor: false }, step: 3,
    air: { parts: 4, share: 0.25, raw: 'quarter' },
    // narrow: the second rung is the floor, laid once. wide: two rungs of one size are one, then three at a time, the floor last
    shapes: { narrow: { rungs: [20, 14], floor: 14, ladder: [20, 14] }, wide: { rungs: [30, 30], floor: 16, ladder: [30, 27, 24, 21, 18, 16] } },
  });
  assert.deepEqual(got.files, [RULE, SCALE]);
  assert.deepEqual(Object.keys(got.provenance.roles), ['made_big', 'made_small', 'made_floor']);
  assert.deepEqual(got.provenance.parts.floor, { file: SCALE, line: 6, where: 5, raw: 'the least a name may be' });
  // a step of one, and a step that lands on the floor
  assert.deepEqual(run({ [RULE]: rule.replace('three', 'one') }).value.shapes.wide.ladder, [30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16]);
  assert.equal(run({ [RULE]: rule.replace('three', 'one') }).value.step, 1);
  assert.deepEqual(run({ [RULE]: rule.replace('three', 'seven') }).value.shapes.wide.ladder, [30, 23, 16]);
  // the scale's lines of names
  const names = (line) => ({ [SCALE]: scale.replace("NAMES = ('narrow', 'wide',)", line) });
  says(() => run(names("NAMES = ('narrow', wide)")), `${SCALE}:1: "wide" of NAMES is no name in single marks`);
  says(() => run(names("NAMES = ('narrow', , 'wide')")), `${SCALE}:1: "" of NAMES is no name in single marks`);
  says(() => run(names('NAMES = ()')), `${SCALE}:1: NAMES holds no name`);
  says(() => run(names("NAMES = ('narrow', 'wide', 'narrow')")), `${SCALE}:1: NAMES holds narrow twice`);
  says(() => run(names('SHAPES = 2')), `${SCALE}: 0 lines of ${SCALE} read "NAMES = (...)"; one is needed`);
  says(() => run(names("NAMES = ('narrow', 'wide')\nNAMES = ('narrow', 'wide')")), `${SCALE}: 2 lines of ${SCALE} read "NAMES = (...)" (lines 1, 2); one is needed`);
  // the table
  says(() => run({ [SCALE]: scale.replace('\n}\n', '\n)\n') }), `${SCALE}:3: the table _TYPE is not closed by a line "}"`);
  says(() => run({ [SCALE]: scale.split('\n').filter((l) => !/^ {4}'made_(big|small|floor|other)'/.test(l)).join('\n') }), `${SCALE}:3: the table _TYPE holds no row that reads as a role and its sizes`);
  // the floor
  says(() => run({}, whereOf({ ...rows, floor: [SCALE, 'the most a name', 'made'] })), `${WHERE} line 5: 0 rows of the type scale of ${SCALE} open their comment with "the most a name"; one is needed`);
  says(() => run({ [SCALE]: scale.replace('# the large', '# the least a name is') }), `${WHERE} line 5: 2 rows of the type scale of ${SCALE} open their comment with "the least a name" (made_big, made_floor); one is needed`);
  says(() => run({ [RULE]: rule.replace('`made_small`', '`made_floor`') }), `${WHERE} line 5: the floor's role made_floor is a rung of the ladder`);
  // a rung over the one before it, said with both
  says(() => run({ [SCALE]: scale.replace("'made_small': (14, 30)", "'made_small': (21, 30)") }), `${SCALE}:5: on narrow the rung made_small (21) is larger than the rung before it, made_big (20); a ladder steps down`);
  says(() => run({ [SCALE]: scale.replace("'made_small': (14, 30)", "'made_small': (13, 30)") }), `${SCALE}:5: on narrow the rung made_small (13) is under the floor made_floor (14); a name goes no further down than the floor`);
  // the where file: one cell of four left empty, each in its turn
  for (const part of PARTS) for (let i = 0; i < 3; i++) {
    const cells = [...rows[part]]; cells[i] = '';
    says(() => run({}, whereOf({ ...rows, [part]: cells })), `${WHERE} line ${PARTS.indexOf(part) + 2}: four columns are needed`);
  }
  says(() => run({}, whereOf().replace('rungs\t', '\t')), `${WHERE} line 2: four columns are needed`);
});

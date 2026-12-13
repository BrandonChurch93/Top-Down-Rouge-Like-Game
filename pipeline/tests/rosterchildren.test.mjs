// The child a roster body leaves when it dies (views.rosterChildren): each against the body's own lines of the
// plan, and each stopping by name when a line no longer reads so. No name and no count is typed here: every
// expected one is read from the plan's text, and every fault is made from the made rosters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readRosterChildren, RosterChildError, ATTACK_LINE, TWIST_LINE } from '../lib/rosterchildren.mjs';

const views = loadData('views.json');
const prov = loadData('provenance/views.json');
const rosters = loadData('rosters.json');
const rostersProv = loadData('provenance/rosters.json');
const made = (r = rosters) => readRosterChildren(r, rostersProv);
const copy = () => JSON.parse(JSON.stringify(rosters));
const find = (r, name) => r.lands.flatMap((l) => l.bodies).find((b) => b.name === name);

test('roster children: the view is what the reader makes of the rosters; every body named stands on its own line of the plan, which holds the words, the count and the child\'s name; every line of the rosters that says children is of such a body', () => {
  const view = views.rosterChildren, p = prov.rosterChildren;
  const m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(m.provenance, p);
  assert.ok(view.order.length >= 1);
  assert.deepEqual(Object.keys(view.bodies).sort(), [...view.order].sort());
  for (const name of view.order) {
    const c = view.bodies[name], at = p.bodies[name];
    const lines = recordText(at.file).split('\n');
    const land = rosters.lands.find((l) => l.number === c.land);
    assert.ok(land.bodies.some((b) => b.name === name), name);
    assert.equal(c.body, name);
    // the plan's line: the attack line of the body, with the words read; the count opens them, the name is in them
    assert.ok(lines[at.line - 1].startsWith(`- ${ATTACK_LINE}: `), name);
    assert.ok(lines[at.line - 1].includes(c.words), name);
    assert.equal(c.words.split(' ')[0], String(c.count), name);
    assert.ok(c.words.includes(` ${c.child} `) && c.words.endsWith(' children'), name);
    // the name is every word of the phrase that is written with a capital, in order
    assert.equal(c.words.split(' ').filter((w) => /^[A-Z]/.test(w)).join(' '), c.child, name);
    if (at.twistLine === null) assert.equal(c.twistWords, null, name);
    else {
      assert.ok(lines[at.twistLine - 1].startsWith(`- ${TWIST_LINE}: `), name);
      assert.ok(lines[at.twistLine - 1].includes(c.twistWords), name);
      assert.ok(c.twistWords.includes(` ${c.count} `) && c.twistWords.includes(c.child), name);
    }
    // the heading of the body stands above its lines
    const heading = lines.slice(0, at.line - 1).reverse().find((l) => /^#{1,6} /.test(l));
    assert.ok(heading.endsWith(name), `${name}: ${heading}`);
  }
  // every line of the rosters file that says "children" is a line the view stands on
  const file = p.file, read = new Set(Object.values(p.bodies).flatMap((b) => [b.line, b.twistLine]));
  recordText(file).split('\n').forEach((l, i) => { if (/\bchildren\b/.test(l)) assert.ok(read.has(i + 1), `${file}:${i + 1}`); });
  // the order is the rosters' own
  assert.deepEqual(view.order, rosters.lands.flatMap((l) => l.bodies).map((b) => b.name).filter((n) => Object.hasOwn(view.bodies, n)));
});

test('roster children: an attack line that says children twice or without a name in capitals, a line that says children on a body that names none or without the child\'s name, a Land twist of another count, another child or other words, a body in two lands and rosters that name no child stop the build by name', () => {
  const view = views.rosterChildren;
  const withTwist = view.order.find((n) => view.bodies[n].twistWords !== null), c = view.bodies[withTwist];
  const fails = (change, re) => { const r = copy(); change(r); assert.throws(() => made(r), (e) => e instanceof RosterChildError && re.test(e.message), String(re)); };
  const attack = (r, name = withTwist) => find(r, name).lines[ATTACK_LINE], twist = (r) => find(r, withTwist).lines[TWIST_LINE];
  fails((r) => { attack(r).raw += ` Then ${c.words} more.`; }, /the line says "<n> \.\.\. children" 2 times/);
  fails((r) => { attack(r).raw = attack(r).raw.replace(c.words, c.words.replace(c.child, c.child.toLowerCase())); }, /but not "<n> <words> children" with a name in capitals/);
  fails((r) => { attack(r).raw = attack(r).raw.replace(c.words, 'its young'); }, new RegExp(`${TWIST_LINE}\\): the line says "children" but the body's "${ATTACK_LINE}" names no child`));
  const other = String(c.count + 1);
  fails((r) => { twist(r).raw = twist(r).raw.replace(c.twistWords, c.twistWords.replace(` ${c.count} `, ` ${other} `)); }, /the two lines of the body differ/);
  fails((r) => { attack(r).raw = attack(r).raw.replace(c.words, c.words.replace(String(c.count), other)); }, /the two lines of the body differ/);
  const stranger = view.order.map((n) => view.bodies[n].child).find((n) => n !== c.child && !c.child.includes(n) && !n.includes(c.child));
  fails((r) => { twist(r).raw = twist(r).raw.split(c.child).join(stranger); }, new RegExp(`does not name ${c.child}`));
  fails((r) => { twist(r).raw = twist(r).raw.replace(/[Ss]plits into/, 'breaks into'); }, /but not "splits into <n> \.\.\. children"/);
  const noChild = rosters.lands.flatMap((l) => l.bodies).find((b) => !Object.hasOwn(view.bodies, b.name)).name;
  fails((r) => { find(r, noChild).lines[TWIST_LINE].raw += ' Its children follow.'; }, /names no child/);
  fails((r) => { const l = r.lands.find((x) => x.number !== c.land); const b = l.bodies.find((x) => !Object.hasOwn(view.bodies, x.name)); b.name = withTwist; b.lines[ATTACK_LINE].raw += ` It spills ${c.words}.`; }, new RegExp(`the body ${withTwist} stands in two lands`));
  fails((r) => { for (const n of view.order) { const b = find(r, n); for (const l of Object.values(b.lines)) l.raw = l.raw.replace(/\bchildren\b/g, 'young'); } }, /the view of the children would be empty/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026): two rules that
// covered each other. Each is met alone here.
test('roster children: a line that is neither the attack nor the Land twist says children without the child\'s name; a Land twist names the child only outside its own words', () => {
  const view = views.rosterChildren;
  const withTwist = view.order.find((n) => view.bodies[n].twistWords !== null), c = view.bodies[withTwist];
  const fails = (change, re) => { const r = copy(); change(r); assert.throws(() => made(r), (e) => e instanceof RosterChildError && re.test(e.message), String(re)); };
  const stranger = view.order.map((n) => view.bodies[n].child).find((n) => n !== c.child && !c.child.includes(n) && !n.includes(c.child));
  fails((r) => { find(r, withTwist).lines['A made-up line'] = { raw: 'Its children follow.' }; }, /A made-up line\): the line says "children" but does not name/);
  fails((r) => { const t = find(r, withTwist).lines[TWIST_LINE]; t.raw = `${t.raw.replace(c.twistWords, c.twistWords.split(c.child).join(stranger))} ${c.child}.`; }, /the line's ".*" does not name/);
});

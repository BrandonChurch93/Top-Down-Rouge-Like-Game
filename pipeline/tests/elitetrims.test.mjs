// The named elites' veteran trims (views.eliteTrims): the view against the plan's own lines, read here again,
// and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readEliteTrims, EliteTrimError } from '../lib/elitetrims.mjs';

const view = loadData('views.json').eliteTrims, prov = loadData('provenance/views.json').eliteTrims;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json');
const settings = loadData('settings.json');
const classWords = loadData('attack-cards.json').classes;
const lines = recordText(prov.file).split('\n');
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (change = () => {}) => { const cards = clone(enemyCards); change(cards); return readEliteTrims(cards, enemyProv, prov.file, classWords); };
const fails = (change, words) => assert.throws(() => run(change), (e) => e instanceof EliteTrimError && words.test(e.message), String(words));
const cardOf = (cards, heading) => cards.cards.find((c) => c.file === prov.file && c.heading === heading);

test('elite trims: the view is what the reader makes; the level and every trim stand on their plan lines', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone(r.provenance), prov);
  assert.ok(lines[prov.fromLevel.line - 1].includes(prov.fromLevel.words));
  assert.ok(prov.fromLevel.words.includes(`Level ${view.fromLevel} `));
  assert.equal(settings.elite_veteran_from_level.value, view.fromLevel);
  assert.ok(view.order.length > 0);
  for (const name of view.order) {
    const t = view.elites[name], p = prov.elites[name], line = lines[p.line - 1];
    assert.equal(t.name, name);
    assert.ok(t.heading.includes(name) && t.heading.includes(t.land), name);
    assert.ok(line.startsWith('- **Changes**: '), `${name}: line ${p.line} is the Changes of a card`);
    assert.ok(line.includes(`Level ${view.fromLevel} veteran trim ${t.verb} `), name);
    assert.ok(line.includes(t.trim), `${name}: "${t.trim}" stands on line ${p.line}`);
    assert.equal(view.cards[t.card], name);
    assert.ok(view.verbs.includes(t.verb));
  }
  // one card of each elite bears the trim; every other card of a named elite bears none
  const bearing = Object.values(view.cards).filter((v) => v !== null);
  assert.deepEqual([...bearing].sort(), [...view.order].sort());
  assert.equal(new Set(view.order.map((n) => view.elites[n].trim)).size, view.order.length, 'no two trims bear one name');
  console.log(`elite trims: from Level ${view.fromLevel}; ${view.order.length} elites, ${Object.keys(view.cards).length} cards (${bearing.length} bear a trim)`);
});

test('elite trims: the reader stops by name; nothing is fallen back to', () => {
  const first = view.elites[view.order[0]];
  const other = Object.keys(view.cards).find((h) => view.cards[h] === null && cardOf(enemyCards, h).section.at(-1) === first.heading);
  fails((c) => { const f = cardOf(c, first.card).fields.Changes; f.raw = f.raw.replace('veteran trim', 'veteran paint'); }, /read neither/);
  fails((c) => { const f = cardOf(c, first.card).fields.Changes; f.raw = cardOf(c, other).fields.Changes.raw; }, /bears its veteran trim on 0 cards/);
  fails((c) => { cardOf(c, other).fields.Changes.raw = cardOf(c, first.card).fields.Changes.raw; }, /bears its veteran trim on 2 cards/);
  fails((c) => { const f = cardOf(c, first.card).fields.Changes; f.raw = f.raw.replace(`Level ${view.fromLevel} `, `Level ${view.fromLevel + 1} `); }, /the rule \(line \d+\) starts the trim on Level/);
  fails((c) => { const f = cardOf(c, first.card).fields.Changes; f.raw = f.raw.replace(first.trim, first.trim.toLowerCase()); }, /no name/);
  fails((c) => { delete cardOf(c, first.card).fields.Changes; }, /has no field Changes/);
  fails((c) => { const shared = c.cards.find((x) => x.file === prov.file && /^Shared rules/.test(x.heading)); const label = Object.keys(shared.fields).find((l) => /veteran trim/.test(l)); shared.fields[label].raw = shared.fields[label].raw.replace('Starting on Level', 'Beginning on Level'); }, /no longer reads/);
});

test('elite trims: the classes of a trim are the ones its Changes write as "<Class> once", in the plan\'s order', () => {
  assert.deepEqual(Object.keys(view.strikeClasses).sort(), [...view.order].sort());
  let some = 0;
  for (const name of view.order) {
    const p = prov.elites[name], line = lines[p.line - 1], got = view.strikeClasses[name];
    const there = [...new Set([...line.matchAll(/\b([A-Z][a-z]+) once\b/g)].map((m) => m[1]).filter((w) => classWords.includes(w)))];
    assert.deepEqual(got, there, name);
    for (const w of got) assert.ok(classWords.includes(w), `${name}: ${w}`);
    some += got.length;
  }
  assert.ok(some > 0);
  // a reader given no class words names none
  const cards = clone(enemyCards);
  assert.ok(Object.values(readEliteTrims(cards, enemyProv, prov.file).value.strikeClasses).every((l) => l.length === 0));
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('elite trims: no shared rules or two, no line of the rule, a rule headed for another level, an elite twice, an elite with no attack card and a file with no elite each stop the reader by their own name; the cards that bear a trim are named', () => {
  const first = view.elites[view.order[0]];
  const other = Object.keys(view.cards).find((h) => view.cards[h] === null && cardOf(enemyCards, h).section.at(-1) === first.heading);
  // the card of the shared rules: the one whose line of the rule the record of the view names
  const sharedAt = enemyCards.cards.findIndex((c, i) => c.file === prov.file && Object.values(enemyProv.cards[i].fields ?? {}).includes(prov.line));
  assert.ok(sharedAt >= 0);
  const sharedOf = (c) => c.cards[sharedAt];
  const label = Object.keys(enemyProv.cards[sharedAt].fields).find((l) => enemyProv.cards[sharedAt].fields[l] === prov.line);
  fails((c) => { sharedOf(c).heading += ' and more'; }, /: 0 sections "Shared rules/);
  fails((c) => { c.cards.push(clone(sharedOf(c))); }, /: 2 sections "Shared rules/);
  fails((c) => { delete sharedOf(c).fields[label]; }, /the shared rules hold 0 lines/);
  fails((c) => { const f = sharedOf(c).fields[label]; f.raw = f.raw.replace(`Level ${view.fromLevel} of each land`, `Level ${view.fromLevel + 1} of each land`); }, (() => { const said = `the rule is headed "${label}" and starts the trim on Level ${view.fromLevel + 1}`; return { test: (m) => m.includes(said), toString: () => said }; })());
  fails((c) => { c.cards.push(clone(cardOf(c, first.heading))); }, new RegExp(`the named elite ${first.name} stands twice`));
  fails((c) => { for (const x of c.cards) if (x.file === prov.file && x.section?.at(-1) === first.heading) x.section = [...x.section, 'A section of no elite']; }, new RegExp(`the named elite ${first.name} has no attack card under`));
  fails((c) => { for (const n of view.order) cardOf(c, view.elites[n].heading).heading = `A section of ${n}`; }, /no section of a named elite/);
  fails((c) => { const f = cardOf(c, first.card).fields.Changes; f.raw = cardOf(c, other).fields.Changes.raw; }, /bears its veteran trim on 0 cards \(none\)/);
  fails((c) => { cardOf(c, other).fields.Changes.raw = cardOf(c, first.card).fields.Changes.raw; }, /bears its veteran trim on 2 cards \([^)]+; [^)]+\)/);
});

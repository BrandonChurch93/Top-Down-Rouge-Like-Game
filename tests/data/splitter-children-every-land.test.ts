// THE SPLITTER'S CHILDREN, COUNTED IN PLAY IN EVERY LAND that has one (`splitter_children`).
//
// THE PLAN: game-plan/BALANCE.md l.192, the Splitter's row: "on death splits into 2 Fodder children ..., 3
// where the roster names it (`splitter_children`)"; l.1093, "`splitter_children` | 2 (3 where the roster
// names it) | Splitter's children on death (LR43)."; game-plan/ENEMIES-behaviours.md l.340, "Two children
// unless the roster names three."; game-plan/ENEMIES-rosters.md l.198 (the Bramble Pod: "also splits into 3
// Briarling children on death") and l.310 (the Leech Broodmother: "Splits into 3 small Marsh Leech brood
// children rather than 2").
//
// WHY THIS TEST: when it was written (Dec 7, 2026) the Splitter's own test (tests/sim/enemies/splitter.test.ts)
// killed two bodies, one whose roster names no count and one whose roster names three, and the other lands'
// Splitters were killed in no test. Since round T60 the enemies' builder's
// tests/sim/enemies/splitter-count.test.ts holds the rule's count for every Splitter of the rosters against
// the data's view and kills one body of the greater count; this test is the one that kills the Splitter of
// EVERY land in play, at both tiers, and counts the circles laid and the children that rise.
//
// WHAT IS ASKED, of the Splitter of every land's roster (the body whose Behaviour the roster gives as the
// Splitter's), a regular body killed in the enemies' own bed of hands, at the plain tier and at the tougher:
//   1. it lays as many birth circles as the plan gives it children, and that many children rise at the
//      tell's end, each of its own body: the count THE BODY'S OWN LINES name (the data's view
//      `rosterChildren`, read from the roster with its file and line: "3 small Briarling children",
//      "2 Ash Thrall brood children"), in every land;
//   2. the counts the rosters name are the setting's two and no other ("2 ..., 3 where the roster names
//      it"), the two differ, some roster names each; every Splitter of the rosters has a child in the view
//      and the view holds no body that is no Splitter.
// The count asked comes from the data's reading of the roster. When this was written the game read the
// body's lines by itself; since round T60 the rule reads the same view (src/sim/enemies/splitter.ts,
// childCount: `rosterChild`), so what is held here is the view's count met in play, body by body, and no
// longer a second reading against the rule's own.
// NOT asked: the elite Splitter's Backlog Brood; the children's class, place, grace and reward; a boss's
// clear or a road's despawn, where no child is born; the LA7 copy, which splits nothing.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { rosterChild, settingNumber, splitterChildren, views } from '../../src/data/index';
import { buildData } from '../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../src/sim/contract/index';
import { num } from '../../src/sim/enemies/reads';
import { splitter } from '../../src/sim/enemies/splitter';
import { makeHandBed } from '../sim/enemies/handbed';
import type { HandBed } from '../sim/enemies/handbed';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the enemies' own hands.
const RUNS_THE_LOOP_MS = 240_000;

/** The behaviour's word in a roster (the field "Behaviour"), and its cards' headings (ENEMIES-behaviours.md l.313, l.338). */
const BEHAVIOUR = 'Splitter';
const SNAP = 'Shell Snap, Splitter';
const SPLIT = 'Split, Splitter on death';
/** The hand's own word on a birth circle (src/sim/enemies/splitter.ts). */
const BIRTH = 'splitter.birth';

const data = buildData();

interface Splitter { land: string; name: string; count: number; words: string }

const splitters: Splitter[] = data.tables.rosters.flatMap((land) => land.bodies
  .filter((b) => b.fields['Behaviour']?.raw === BEHAVIOUR)
  .map((b) => {
    const child = rosterChild(b.name);
    if (child === null) throw new Error(`${land.code}, ${b.name}: a Splitter whose lines name no child in the data's view rosterChildren`);
    return { land: land.code, name: b.name, count: child.count, words: child.words };
  }));

const births = (bed: HandBed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BIRTH);
const children = (bed: HandBed): Enemy[] => bed.children.filter((c) => !c.gone);

/** Kills the land's Splitter with the rider well clear of its Snap and of its children's places; the circles and the children. */
function split(s: Splitter, level: number | null): { circles: number; born: Enemy[]; parent: Enemy; early: number } {
  const bed = makeHandBed([splitter]);
  if (level !== null) bed.state.meta.level = { ...bed.state.meta.level, level };
  bed.rider({ x: num(SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'), y: 0 });
  const parent = bed.put(s.land, s.name, 'regular', { x: 0, y: 0 });
  bed.kill(parent);
  const circles = births(bed).length;
  // One tick short of the tell's end: no child yet.
  bed.step(bed.ctx.ticks(num(SPLIT, 'tell_s')) - 1);
  const early = children(bed).length;
  bed.step();
  return { circles, born: children(bed), parent, early };
}

describe('the Splitter of every land splits into the plan\'s count of children, in play', () => {
  const plain = splitterChildren(false);
  const other = splitterChildren(true);

  it('the plan gives a plain count and another where the roster names it; the rosters name those two and no other', () => {
    expect(plain).toBeGreaterThan(0);
    expect(other).not.toBe(plain);
    expect(splitters.length).toBeGreaterThan(1);
    for (const s of splitters) expect([plain, other], `${s.land}, ${s.name}: "${s.words}"`).toContain(s.count);
    // Some roster names each count: else the asks below would be of one count.
    expect(splitters.some((s) => s.count === plain)).toBe(true);
    expect(splitters.some((s) => s.count === other)).toBe(true);
    // No land has two Splitters, and the view holds the Splitters and no other body.
    expect(new Set(splitters.map((s) => s.land)).size).toBe(splitters.length);
    expect([...views.rosterChildren.order].sort()).toEqual(splitters.map((s) => s.name).sort());
    console.log(`[splitter-children] splitter_children: ${plain}, ${other} where the roster names it; ${splitters.map((s) => `${s.land} ${s.name}: "${s.words}"`).join('; ')}`);
  }, RUNS_THE_LOOP_MS);

  for (const s of splitters) {
    const want = s.count;
    for (const tier of ['plain', 'tougher'] as const) {
      it(`${s.land}, ${s.name}, the ${tier} tier: killed, it lays the roster's count of birth circles and that many children rise at the tell's end`, () => {
        const got = split(s, tier === 'tougher' ? settingNumber('tier2_from_level') : null);
        expect(got.circles, `${s.land}, ${s.name}: birth circles`).toBe(want);
        expect(got.early, `${s.land}, ${s.name}: children before the tell's end`).toBe(0);
        expect(got.born.length, `${s.land}, ${s.name}: children`).toBe(want);
        for (const c of got.born) {
          expect(c.body).toBe(got.parent.body);
          expect(c.ai['parent']).toBe(got.parent.id);
        }
        // The parent is gone: its children are all that is left of it.
        expect(got.parent.gone).toBe(true);
      }, RUNS_THE_LOOP_MS);
    }
  }
});

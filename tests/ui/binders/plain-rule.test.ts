// THE PLAIN RULE OVER A CARD'S CLOSING LINE ON THE CHOICE OF A CHANGE (the look sample's line evolve_fuse_choice
// 146; the lead's order of Dec 9, 2026, 1:51 PM MT, LOOK SAMPLE FIRST; the kit's row `divider.plain`, KIT 121).
// Before: a hair line by code, one pt high (the carried files' element `rule` with a `linear-gradient`).
// WHAT IS RUN: the binder of the choice on every carried file of its screen (four shapes, three text sizes),
// under a chest a real ride opens at its choice (as tests/ui/binders/change-light.test.ts opens it), and the
// composer on the bound file in the four judged windows. No name and no number of the game is typed: the changes
// are the data's first fusion and its parents' evolved forms; the piece, its size and its paint are read from
// the committed register and the table of paints; the least height by its name from src/ui/plain-rule.ts.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { bind, screens } from '../../../src/ui/binders/evolve_fuse_choice';
import { COMMITTED, NO_KIT, lay } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import edges from '../../../src/ui/part-edges.json';
import { PLAIN_RULE, PLAIN_RULE_PT, layPlainRule, paintMiddle } from '../../../src/ui/plain-rule';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../fit/patience';
import { WINDOWS, boundBy, everyFile, inWindow, momentsOf } from './screens3_helpers';

const SCREEN = screens[0];
const FIRST = 1;
const SEED = 1;
const HALF = 2;
/** The name the carried files give the line over a card's closing line. */
const RULE = 'rule';
/** A hair of a layout's unit: what two sums of the same boxes may differ by. */
const HAIR = 1e-6;
/** The sides of a box the last test makes for itself, in a layout's units: no number of the game. */
const MADE = [10, 20.5, 300, 1] as const;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const PARENTS = fusions[FUSION]!.parents as [DataId, DataId];
const evolve = (base: DataId): Recipe => ({ into: weapons[base]!.armoury['Evolved ID']!, kind: 'evolve', from: [base, partnerRelic(base)] });
const RECIPES: Recipe[] = [evolve(PARENTS[0]), { into: FUSION, kind: 'fuse', from: [...PARENTS] }, evolve(PARENTS[1])];

/** The state of a ride whose chest stands open at its choice of the changes given (the test's three, where none is). */
function atChoice(recipes: Recipe[] = RECIPES): State {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => structuredClone(recipes) },
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const parent of PARENTS) {
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  const wait = (): void => { for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]); };
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  expect(chestOf(sim.state)?.stage).toBe('choice');
  return sim.state;
}

/** Every rule of a card, in the file's order, whether its card or itself is on show or not. */
function rulesOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[], inCard: boolean): void => {
    for (const el of list) {
      if (inCard && el.name === RULE) out.push(el);
      walk(el.children ?? [], inCard || el.name.startsWith('card '));
    }
  };
  walk(elements, false);
  return out;
}
const middle = (box: number[]): number => box[1]! + box[3]! / HALF;
/** The middle of the piece's paint, as a share of its picture's height, read by the test itself from the table of paints. */
function paintShare(): number {
  const row = (edges as unknown as { parts: Record<string, { size: [number, number]; paint: [number, number, number, number] }> }).parts[PLAIN_RULE]!;
  return (row.paint[1] + row.size[1] - row.paint[3]) / HALF / row.size[1];
}

describe('the plain rule over a card\'s closing line on the choice of a change', () => {
  it('the kit holds the piece as a plate, and the table of paints its paint', () => {
    expect(COMMITTED.parts[PLAIN_RULE]?.kind).toBe('plate');
    expect(paintMiddle(PLAIN_RULE)).toBeCloseTo(paintShare());
    expect(paintShare()).toBeGreaterThan(0);
    expect(paintShare()).toBeLessThan(1);
  }, READS_FILES_MS);

  it('EVERY RULE OF A CARD, in every carried file, with a choice open and with no run on hand, is the kit\'s piece and no line by code: it wears the part and has no paint of its own', () => {
    let rules = 0;
    // With a choice open, and with no run on hand (a file shown by itself): a rule is no content of a ride.
    for (const state of [atChoice(), null]) {
      for (const { moment, family, size, file } of everyFile(SCREEN)) {
        const at = `${moment} ${family}${size}${state === null ? ', no run' : ''}`;
        for (const rule of rulesOf(boundBy(bind, SCREEN, file, state))) {
          expect(rule.part, `${at}: the rule's part`).toBe(PLAIN_RULE);
          expect(rule.fill, `${at}: no paint by code`).toBeUndefined();
          rules += 1;
        }
      }
    }
    expect(rules).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('SAME LEFT, WIDTH AND HEIGHT: live closing rules centre between effect and closing text, all others keep the hair line centre', () => {
    // A file is bound with as many changes as it holds cards, and no more: with more ready than a file of a run
    // holds, the binder grows the run by a card a change (LR360; src/ui/binders/g2/card-run.ts), and a card laid
    // so stood in no file. The states are made once a count.
    const states = new Map<number, State>();
    const stateOf = (cards: number): State => {
      const many = Math.min(cards, RECIPES.length);
      if (!states.has(many)) states.set(many, atChoice(RECIPES.slice([].length, many)));
      return states.get(many)!;
    };
    const cardsOf = (elements: LayoutElement[]): number => {
      const names = new Set<string>();
      const walk = (list: LayoutElement[]): void => { for (const el of list) { if (el.name.startsWith('card ')) names.add(el.name); walk(el.children ?? []); } };
      walk(elements);
      return names.size;
    };
    let rules = 0;
    for (const { moment, family, size, file } of everyFile(SCREEN)) {
      const at = `${moment} ${family}${size}`;
      const carried = rulesOf(structuredClone(file.elements));
      const elements = boundBy(bind, SCREEN, file, stateOf(cardsOf(file.elements)));
      const bound = rulesOf(elements);
      const gaps = new Map<LayoutElement, [number, number]>();
      function closingGaps(rows: LayoutElement[]): void {
        const effect = rows.find(el => el.name === 'what it does' && !el.hidden);
        rows.forEach((el, index) => {
          const next = rows[index + 1];
          if (effect && el.name === RULE && !el.hidden && next?.name === 'what it closes or keeps' && !next.hidden) {
            gaps.set(el, [effect.box![1]! + effect.box![3]!, next.box![1]!]);
          }
          if (el.children) closingGaps(el.children);
        });
      }
      closingGaps(elements);
      expect(bound.length, `${at}: as many rules as the file carries`).toBe(carried.length);
      bound.forEach((rule, i) => {
        const [was, is] = [carried[i]!.box!, rule.box!];
        expect(is[0], `${at}: left`).toBe(was[0]);
        expect(is[2], `${at}: width`).toBe(was[2]);
        expect(is[3], `${at}: height`).toBe(Math.max(was[3]!, PLAIN_RULE_PT));
        const gap = gaps.get(rule);
        if (gap) {
          expect(is[1]!, at).toBeGreaterThan(gap[0]);
          expect(is[1]! + is[3]!, at).toBeLessThan(gap[1]);
        }
        const target = gap ? (gap[0] + gap[1]) / HALF : middle(was);
        expect(Math.abs(is[1]! + is[3]! * paintShare() - target), `${at}: paint centre`).toBeLessThan(HAIR);
        rules += 1;
      });
    }
    expect(rules).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('THE RULE GOES WITH THE LINE UNDER IT: on show where the closing line is said (an evolution beside the fusion it can still make), off where the change closes and keeps nothing (that evolution alone)', () => {
    let off = 0, on = 0;
    for (const state of [atChoice(), atChoice([RECIPES[0]!])]) {
      for (const { moment, family, size, file } of everyFile(SCREEN)) {
        const at = `${moment} ${family}${size}`;
        const walk = (list: LayoutElement[]): void => list.forEach((el, i) => {
          const next = list[i + 1];
          if (el.name === RULE && el.part === PLAIN_RULE && next !== undefined) {
            expect(el.hidden === true, `${at}: the rule is off as the line under it is`).toBe(next.hidden === true);
            if (el.hidden === true) off += 1; else on += 1;
          }
          walk(el.children ?? []);
        });
        walk(boundBy(bind, SCREEN, file, state));
      }
    }
    expect(on).toBeGreaterThan(0);
    expect(off).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('IN THE FOUR WINDOWS the composer hands the painter the piece, and the register lays it by its slices, stretched along its box and never laid over and over, as high as the look\'s least or higher', () => {
    const state = atChoice();
    let seen = 0;
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const page = inWindow(bind, SCREEN, moment, window, state);
        if (page === null) continue;
        for (const item of page.items) {
          if (item.kind === 'text' || item.piece?.part !== PLAIN_RULE) continue;
          const laid = lay(COMMITTED, item.piece, item.rect);
          expect(laid.kind, `${window} ${moment}: laid by slices`).toBe('slices');
          if (laid.kind !== 'slices') continue;
          expect(laid.units, `${window} ${moment}: no unit laid over and over`).toBeUndefined();
          expect(item.rect.height, `${window} ${moment}: no fewer px high than the look's least in pt`).toBeGreaterThanOrEqual(PLAIN_RULE_PT);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the move by itself: no box, no move; a register with no such plate, no move (the line by code stays, the honest sign); laid twice it stands once', () => {
    expect(layPlainRule({ name: RULE })).toBe(false);
    const paint = rulesOf(everyFile(SCREEN).flatMap((c) => c.file.elements))[0]!.fill!;
    const made = (): LayoutElement => ({ name: RULE, box: [...MADE], fill: paint });
    const bare = made();
    expect(layPlainRule(bare, NO_KIT)).toBe(false);
    expect(bare).toEqual(made());
    const rule = made();
    expect(layPlainRule(rule)).toBe(true);
    const once = structuredClone(rule);
    expect(layPlainRule(rule)).toBe(false);
    expect(rule).toEqual(once);
    expect(rule.box![3]).toBe(PLAIN_RULE_PT);
  }, READS_FILES_MS);
});

// THE BADGE OF A CHANGE IS AS WIDE AS ITS WORD'S BADGE IS COMPOSED (the cards and chests builder's row CP2 of
// Dec 9, 2026, 11:34 PM MT, named mine by the lead's s2ab: "with two Evolutions ready the word Evolution stands
// on the plate laid for Fusion and runs past its ends").
//
// THE CAUSE, READ. The file of a choice among changes holds one card composed as an evolution and one composed
// as a fusion, each with its badge as wide as its own word asks (`run.chest.choice_badge_evolve`,
// `run.chest.choice_badge_fuse`: game-plan/GAME-PLAN-text.md l.218, l.219). The binder gives a card the word
// of the change it shows (src/ui/binders/evolve_fuse_choice.ts `bindChange`) and left the plate as wide as the
// file's card had it: the longer word on the shorter plate ran past its ends, the shorter word on the longer
// plate stood with bare room.
//
// THE RULE HELD HERE, on the file as the page binds it, in the four windows at every Text size, for every
// order of two changes of the two kinds: every badge shown is as wide as the same file composes the badge of
// the word it says, and stands where the file has it. No width is typed: each is the file's own.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN } from '../../../src/sim/cards/pool';
import type { DataId } from '../../../src/sim/contract/index';
import { bound } from '../../../src/ui/bound';
import { pctOf } from '../../../src/ui/chest-extras';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { layoutFile, makeCore } from '../../app/helpers';
import { G2_READS_FILES_MS } from './g2-kit';

const [X, W] = [0, 2] as const;
const KEY_BADGE = 'run.chest.choice_badge_';
const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
// The changes, by the data: the first fusion whose parents the first ride may be dealt, and the evolved form of each parent.
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const EVOLVED = fusions[FUSION]!.parents.map((p) => weapons[p]!.armoury['Evolved ID']!) as [DataId, DataId];
const PAIRS: [string, DataId[]][] = [
  ['two evolutions', [EVOLVED[0], EVOLVED[1]]],
  ['an evolution and a fusion', [EVOLVED[0], FUSION]],
  ['a fusion and an evolution', [FUSION, EVOLVED[0]]],
];
const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];
function* each(list: LayoutElement[]): Generator<LayoutElement> { for (const el of list) { yield el; yield* each(kids(el)); } }
const badges = (list: LayoutElement[], shownOnly: boolean): LayoutElement[] => {
  const out: LayoutElement[] = [];
  const walk = (els: LayoutElement[]): void => { for (const el of els) { if (shownOnly && el.hidden === true) continue; if (el.text_key?.startsWith(KEY_BADGE) === true) out.push(el); walk(kids(el)); } };
  walk(list);
  return out;
};

describe('the badge of a change is as wide as its word\'s badge is composed', () => {
  it.each(WINDOWS)('%s: every order of two changes, at every Text size', (window) => {
    const faults: string[] = [];
    let seen = 0;
    for (const scale of textScales()) for (const [said, choices] of PAIRS) {
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      core.act('menu.title.ride');
      core.step();
      const state = core.state()!;
      const id = state.field.chests.length;
      state.field.chests.push({ id, pos: { ...state.rider.pos }, source: 'elite', baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
      state.run.overlay = { kind: 'chest', chestId: id, stage: 'choice', count: choices.length, choices, places: [], redraws: 0, inputFrom: state.run.gateTick };
      const screen = core.screen();
      const family = core.layout().family;
      const file = layoutFile(screen.id, screen.moment!, family, scale);
      const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
      const laid = bound(screen.id, file, state, core.ui(), true, sibling, core.view());
      // The file's own widths, by the word: one figure a word.
      const composed = new Map<string, Set<number>>();
      for (const el of each(file.elements)) if (el.text_key?.startsWith(KEY_BADGE) === true) composed.set(el.text_key, (composed.get(el.text_key) ?? new Set()).add(el.box![W]!));
      const was = badges(file.elements, false);
      const now = badges(laid.elements, false);
      const where = `${window} Text ${pctOf(scale)}, ${said}, on ${screen.moment}`;
      if (was.length === 0 || was.length !== now.length) { faults.push(`${where}: ${now.length} badges are laid of the file's ${was.length}`); continue; }
      now.forEach((el, i) => {
        if (!badges(laid.elements, true).includes(el)) return;
        seen += 1;
        const want = composed.get(el.text_key!);
        if (want === undefined || want.size !== 1) { faults.push(`${where}: the file composes ${want?.size ?? 0} widths for "${el.text_key}"`); return; }
        const wide = [...want][0]!;
        if (el.box![W] !== wide) faults.push(`${where}: the badge of "${el.text_key}" is ${el.box![W]} wide; the file composes it ${wide} wide`);
        if (el.box![X] !== was[i]!.box![X]) faults.push(`${where}: the badge of "${el.text_key}" begins at ${el.box![X]}, not at the file's ${was[i]!.box![X]}`);
      });
    }
    console.log(`the badges of a choice, ${window}: ${seen} badges, ${faults.length} faults`);
    expect(seen).toBeGreaterThan(0);
    expect(faults.length, faults.slice(0, 12).join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});

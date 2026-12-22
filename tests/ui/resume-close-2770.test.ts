// KIT 85: the same X needs light ink on the dark box, including the panel behind a prompt.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { roadOf, shownView as abandonView } from '../../src/ui/binders/abandon_confirm';
import { show, shownView, UNREADABLE } from '../../src/ui/binders/resume_panel';
import { freshRunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { spokenKey, spokenName } from '../../src/ui/spoken';
import { words } from '../../src/ui/words';
import { everyFile } from './binders/screens3_helpers';

await widths();

const DARK = 'icon.close';
const LIGHT = 'icon.close.light';
const boxes = (elements: LayoutElement[]) => [...each(elements)].filter(el => el.part === 'button.iconbox');

describe('Resume Close on the dark icon box (KIT 85, Y2770)', () => {
  for (const screen of ['resume_panel', 'abandon_confirm']) {
    it(`${screen}: only the ink changes, on a live copy of every carried moment, family and text size`, () => {
      const missed: string[] = [];
      let seen = 0;
      for (const { file, moment, family, size } of everyFile(screen)) {
        const at = `${moment}_${family}${size}`;
        const original = structuredClone(file.elements);
        const unreadable = moment === 'incompatible' || moment === 'discard_prompt';
        const view = screen === 'abandon_confirm' ? abandonView(roadOf(file.elements))
          : unreadable ? { ...shownView(), run: UNREADABLE, discarding: moment === 'discard_prompt' } : shownView();
        const live = bound(screen, file, null, freshRunUi(), true, undefined, view);
        expect(file.elements, at).toEqual(original);
        const expected = boxes(original).map(el => el.icon === DARK ? { ...el, icon: LIGHT } : el);
        const actual = boxes(live.elements);
        if (moment === 'abandon_and_ride') expect(expected.some(el => el.icon === LIGHT), at).toBe(false);
        else {
          expect(expected.filter(el => el.icon === LIGHT), at).toHaveLength(1);
          seen++;
          const close = actual.find(el => el.icon === LIGHT);
          if (!close) {
            missed.push(at);
            continue;
          }
          expect(spokenKey(close), at).toBe('menu.common.close');
          expect(spokenName(close), at).toBe(words('menu.common.close'));
        }
        expect(actual, at).toEqual(expected);
      }
      expect(seen).toBeGreaterThan(0);
      expect(missed).toEqual([]);
    });
  }

  it('leaves the dark X alone on a gold tool button', () => {
    const gold = everyFile('banish_confirm').flatMap(({ file }) =>
      [...each(file.elements)].filter(el => el.part === 'button.small.gold' && el.icon === DARK));
    expect(gold.length).toBeGreaterThan(0);
    const copy = structuredClone(gold);
    show(copy, { ...shownView(), run: UNREADABLE });
    expect(copy).toEqual(gold);
    // LR242 (5) names the icon box, not a worded tool that happens to wear the same mark.
    const tool = { ...copy[0]!, icon: LIGHT };
    expect(spokenKey(tool)).toBeNull();
    expect(spokenName(tool)).toBeNull();
  });
});

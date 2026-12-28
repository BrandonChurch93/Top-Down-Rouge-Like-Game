import './fit/limit-files';
import { beforeAll, expect, it } from 'vitest';
import { layoutFile } from '../app/helpers';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { compose } from '../../src/ui/compose';
import { loadoutWait } from '../../src/ui/loadout-wait';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize, textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(() => widths());

for (const family of FAMILIES) {
  it(`keeps the Loadout deck and live Back target while progress fits inside Ride Out on ${family}`, () => {
    const { width, height, pxPerPt: deviceScale } = referenceSize(family);
    const win = layoutWindow({ name: null, width: width * deviceScale, height: height * deviceScale, deviceScale,
      touch: family !== 'computer', insets: referenceInsets(family) });
    const options = { overScene: false, words, nameOf, deviceScale };
    for (const scale of textScales()) {
      const file = layoutFile('loadout', 'focus_ride_out', family, scale);
      const before = compose(file, win, options);
      const button = file.elements.findIndex(el => el.text_key === RIDE_OUT);
      for (const [share, pct] of [[0.378, 37], [1, 100]] as const) {
        const wait = loadoutWait(file, share)!;
        const after = compose(wait, win, options);
        const back = after.controls.find(c => c.id === 'back')!;
        expect(back.enabled && !back.unseen).toBe(true);
        expect(back.hit).toEqual(before.controls.find(c => c.id === 'back')!.hit);
        expect(wait.elements.filter((_, i) => i !== button)).toEqual(file.elements.filter((_, i) => i !== button));
        const label = wait.elements[button]!;
        expect(label.box).toEqual(file.elements[button]!.box);
        expect(label.state).toBe('pressed');
        const text = words('menu.wait.land', { pct });
        expect(after.items.some(item => item.kind === 'text' && item.text === text && item.lines === 1)).toBe(true);
        expect(lineMeasure(label.style)!(text, label.size!)).toBeLessThan(label.box![2]!);
      }
      expect(file.elements[button]!.text_key).toBe(RIDE_OUT);
    }
  });
}

it('does not mark a different menu while probing for a Ride Out press', () => {
  expect(loadoutWait(layoutFile('title', 'first_ride', 'computer'), 0)).toBeNull();
});

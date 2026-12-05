// The slider and the switch of Settings (the probe of trial/t44, (g): "Settings' Sound draws no slider, track
// or switch"). A composed file asks for each by its `role` alone, with no part; the record draws them by rule
// (research/round7/compose/compose.py l.1307 to l.1319; the record's settings RULES.md l.193 to l.194: "The
// slider's track, slider.track (entry 3.9), its gold fill is bar.fill.gold"): a switch is its track in the
// state on or off and the round knob at its left or its right; a slider is its track at the groove's height
// in the middle of its box, the gold fill from its left end to the knob's middle, and the knob at its value.
// The sizes are the family's own by name (src/data/ui/rules.json shapes.<family>.sizes.toggle and .slider).
import { describe, expect, it } from 'vitest';
import rules from '../../../src/data/ui/rules.json';
import { each } from '../../../src/ui/bind';
import type { Control, Item, Piece } from '../../../src/ui/compose';
import type { LayoutElement } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried, composedOf, laps } from './g2-kit';
import type { Carried } from './g2-kit';

/** The parts of the kit the record names for the two (compose.py l.1309, l.1311, l.1314, l.1316, l.1318). */
const SLIDER_TRACK = 'slider.track';
const SLIDER_FILL = 'bar.fill.gold';
const KNOB = 'knob.round';
const TOGGLE_TRACK = 'toggle.track';
/** The switch's two states, off first (compose.py l.1309). */
const TOGGLE_STATES = ['off', 'on'] as const;
/** The screens whose composed files hold a slider or a switch. */
const SCREENS = ['settings', 'save_notices'] as const;
/** How near two measures of the canvas are when they are one: a part of a px lost to the arithmetic. Not a number of the game. */
const NEAR_PX = 1e-6;

type Sizes = { toggle: { knob: number }; slider: { groove: number; knob: number } };
const sizesOf = (family: string): Sizes => (rules.shapes as unknown as Record<string, { sizes: Sizes }>)[family]!.sizes;
type Rect = Item['rect'];
type Laid = Item & { piece: Piece };
const piecesOf = (items: Item[]): Laid[] => items.flatMap((item) => (item.kind !== 'text' && item.piece !== undefined ? [item as Laid] : []));
const near = (a: number, b: number): boolean => Math.abs(a - b) <= NEAR_PX;
const round = (r: Rect): number[] => [r.x, r.y, r.width, r.height].map((v) => Math.round(v / NEAR_PX) * NEAR_PX);
/** Every element of a role with the element that holds it. */
function withParents(elements: LayoutElement[], role: string, parent: LayoutElement | null = null): { el: LayoutElement; parent: LayoutElement | null }[] {
  return elements.flatMap((el) => [...(el.role === role ? [{ el, parent }] : []), ...withParents(el.children ?? [], role, el)]);
}
/** A control that stands whole in its window: none cuts it, its list need not move for it, and it does not wait out of sight (src/ui/compose.ts, Control). */
const whole = (control: Control): boolean => !control.unseen && control.stop === undefined && control.reach === undefined;
const files = (): Carried[] => SCREENS.flatMap((screen) => carried(screen));

describe('the slider and the switch, laid by the record\'s rule', () => {
  it('a slider is its track at the groove\'s height in the middle of its box, the gold fill from its left end to the knob\'s middle, and the knob at its value', () => {
    let seen = 0;
    for (const of of files()) {
      const sliders = withParents(of.file.elements, 'slider');
      if (sliders.length === 0) continue;
      const made = composedOf(of.file);
      const pieces = piecesOf(made.items);
      const { groove, knob } = sizesOf(of.family).slider;
      for (const { el } of sliders) {
        const control = made.controls.find((c) => c.name === el.name);
        expect([of.name, el.name, control !== undefined]).toEqual([of.name, el.name, true]);
        // One a window cuts is drawn as far as it shows, and not at all where it waits whole out of sight: read where it stands whole.
        if (!whole(control!)) continue;
        const box = control!.drawn, k = box.width / el.box![2]!;
        const mine = pieces.filter((p) => laps(p.rect, box));
        const at = knob * k / 2 + Math.max(0, Math.min(1, el.value ?? 0)) * (box.width - knob * k);
        const [track, fill, head] = [SLIDER_TRACK, SLIDER_FILL, KNOB].map((part) => mine.filter((p) => p.piece.part === part));
        expect([of.name, el.name, track!.length, fill!.length, head!.length]).toEqual([of.name, el.name, [el].length, [el].length, [el].length]);
        expect([of.name, el.name, round(track![0]!.rect), track![0]!.piece.state]).toEqual([of.name, el.name, round({ x: box.x, y: box.y + (box.height - groove * k) / 2, width: box.width, height: groove * k }), el.state]);
        expect([of.name, el.name, round(head![0]!.rect)]).toEqual([of.name, el.name, round({ x: box.x + at - knob * k / 2, y: box.y + (box.height - knob * k) / 2, width: knob * k, height: knob * k })]);
        const gold = fill![0]!.rect, groovePx = track![0]!.rect;
        expect([of.name, el.name, near(gold.x, box.x), near(gold.x + gold.width, box.x + at), gold.height > 0, gold.y >= groovePx.y, gold.y + gold.height <= groovePx.y + groovePx.height, near(gold.y + gold.height / 2, groovePx.y + groovePx.height / 2)]).toEqual([of.name, el.name, true, true, true, true, true, true]);
        // The track first, the fill on it, the knob over both.
        expect([of.name, el.name, made.items.indexOf(track![0]!) < made.items.indexOf(fill![0]!), made.items.indexOf(fill![0]!) < made.items.indexOf(head![0]!)]).toEqual([of.name, el.name, true, true]);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(SCREENS.length);
  }, G2_READS_FILES_MS);

  it('a switch is its track over its whole box, in the state on or off, and the knob at its right or its left', () => {
    const seen = { [TOGGLE_STATES[0]]: 0, [TOGGLE_STATES[1]]: 0 };
    for (const of of files()) {
      const toggles = withParents(of.file.elements, 'toggle');
      if (toggles.length === 0) continue;
      const made = composedOf(of.file);
      const pieces = piecesOf(made.items);
      const { knob } = sizesOf(of.family).toggle;
      for (const { el, parent } of toggles) {
        // A switch is pressed by its row (game-plan/rulings/LR515.md l.17, (f)): the row's control tells where the switch stands.
        const row = made.controls.find((c) => c.name === parent?.name);
        expect([of.name, el.name, row !== undefined]).toEqual([of.name, el.name, true]);
        if (!whole(row!)) continue;
        const k = row!.drawn.width / parent!.box![2]!;
        const [bx, by, bw, bh] = el.box as [number, number, number, number];
        const box = { x: row!.drawn.x + bx * k, y: row!.drawn.y + by * k, width: bw * k, height: bh * k };
        const mine = pieces.filter((p) => laps(p.rect, box));
        const [track, head] = [TOGGLE_TRACK, KNOB].map((part) => mine.filter((p) => p.piece.part === part));
        const told = TOGGLE_STATES[el.on === true ? 1 : 0];
        expect([of.name, el.name, track!.length, head!.length]).toEqual([of.name, el.name, [el].length, [el].length]);
        expect([of.name, el.name, round(track![0]!.rect), track![0]!.piece.state]).toEqual([of.name, el.name, round(box), el.state ?? told]);
        const side = knob * k, room = (box.height - side) / 2;
        expect([of.name, el.name, round(head![0]!.rect)]).toEqual([of.name, el.name, round({ x: el.on === true ? box.x + box.width - side - room : box.x + room, y: box.y + room, width: side, height: side })]);
        expect([of.name, el.name, made.items.indexOf(track![0]!) < made.items.indexOf(head![0]!)]).toEqual([of.name, el.name, true]);
        seen[told]++;
      }
    }
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(SCREENS.length);
  }, G2_READS_FILES_MS);

  it('a file with no slider and no switch gets none of their tracks', () => {
    const plain = files().filter((of) => ![...each(of.file.elements)].some((el) => el.role === 'slider' || el.role === 'toggle'));
    expect(plain.length).toBeGreaterThan(SCREENS.length);
    for (const of of plain) expect([of.name, piecesOf(composedOf(of.file).items).filter((p) => p.piece.part === SLIDER_TRACK || p.piece.part === TOGGLE_TRACK).length]).toEqual([of.name, [].length]);
  }, G2_READS_FILES_MS);
});

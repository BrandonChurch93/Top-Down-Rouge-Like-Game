// The slider and the switch of Settings (the probe of trial/t44, (g): "Settings' Sound draws no slider, track
// or switch"). A composed file asks for each by its `role` alone, with no part; the record draws them by rule
// (research/round7/compose/compose.py l.1307 to l.1319): a switch is its track in the state on or off and the
// round knob at its left or its right; a slider is its track at the groove's height in the middle of its box,
// the gold fill from its left end to the knob's middle, and the knob at its value.
// THE TRACK AND THE FILL DEPART FROM THE RECORD (the lead's ruling of Dec 4, 2026, 11:48 PM MT, on a sheet of
// both: "RULED: B, bar.groove.track, with the fill laid in the groove's well as the bars' fills are (compose's
// own well)"): on the record's `slider.track`, a bright gold tube, the filled part did not read as filled. The
// track is the kit's dark groove, and the fill lies in its well and names its track, as a bar's fill does.
// The sizes are the family's own by name (src/data/ui/rules.json shapes.<family>.sizes.toggle and .slider).
import { describe, expect, it } from 'vitest';
import rules from '../../../src/data/ui/rules.json';
import { each } from '../../../src/ui/bind';
import type { Control, Item, Piece } from '../../../src/ui/compose';
import type { LayoutElement } from '../../../src/ui/layouts';
import { G2_READS_FILES_MS, carried, composedOf, laps } from './g2-kit';
import type { Carried } from './g2-kit';

/** The parts of the kit of the two: the record's (compose.py l.1309, l.1311, l.1316, l.1318), but the slider's track, the kit's dark groove by the ruling above. */
const SLIDER_TRACK = 'bar.groove.track';
const SLIDER_FILL = 'bar.fill.gold';
const KNOB = 'knob.round';
const TOGGLE_TRACK = 'toggle.track';
/** The switch's two states, off first (compose.py l.1309). */
const TOGGLE_STATES = ['off', 'on'] as const;
/** The screens whose composed files hold a slider or a switch. */
const SCREENS = ['settings', 'save_notices'] as const;
/** How near two measures of the canvas are when they are one: a part of a px lost to the arithmetic. Not a number of the game. */
const NEAR_PX = 1e-6;

/** The part of a track's height the test's own well keeps clear on every side. Of the test; not a number of the game. */
const WELL_PART = 4;

type Sizes = { toggle: { knob: number }; slider: { groove: number; knob: number } };
const sizesOf = (family: string): Sizes => (rules.shapes as unknown as Record<string, { sizes: Sizes }>)[family]!.sizes;
type Rect = Item['rect'];
type Laid = Item & { piece: Piece };
const piecesOf = (items: Item[]): Laid[] => items.flatMap((item) => (item.kind !== 'text' && item.piece !== undefined ? [item as Laid] : []));
const round = (r: Rect): number[] => [r.x, r.y, r.width, r.height].map((v) => Math.round(v / NEAR_PX) * NEAR_PX);
/** Every element of a role with the element that holds it. */
function withParents(elements: LayoutElement[], role: string, parent: LayoutElement | null = null): { el: LayoutElement; parent: LayoutElement | null }[] {
  return elements.flatMap((el) => [...(el.role === role ? [{ el, parent }] : []), ...withParents(el.children ?? [], role, el)]);
}
/** A control that stands whole in its window: none cuts it, its list need not move for it, and it does not wait out of sight (src/ui/compose.ts, Control). */
const whole = (control: Control): boolean => !control.unseen && control.stop === undefined && control.reach === undefined;
const files = (): Carried[] => SCREENS.flatMap((screen) => carried(screen));

describe('the slider and the switch, laid by the record\'s rule', () => {
  it('each screen of the list holds a slider or a switch in a file it carries', () => {
    for (const screen of SCREENS) {
      const held = carried(screen).some((of) => [...each(of.file.elements)].some((el) => el.role === 'slider' || el.role === 'toggle'));
      expect([screen, held]).toEqual([screen, true]);
    }
  }, G2_READS_FILES_MS);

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
        // With no well told of the track's picture the fill is as high as the track (the bars' stand-in), from its left end to the knob's middle; it names its track.
        const gold = fill![0]!, groovePx = track![0]!.rect;
        expect([of.name, el.name, round(gold.rect), gold.kind !== 'text' && gold.well !== undefined ? [gold.well.piece.part, round(gold.well.rect)] : null]).toEqual([of.name, el.name, round({ ...groovePx, width: at }), [SLIDER_TRACK, round(groovePx)]]);
        // The track first, the fill on it, the knob over both.
        expect([of.name, el.name, made.items.indexOf(track![0]!) < made.items.indexOf(fill![0]!), made.items.indexOf(fill![0]!) < made.items.indexOf(head![0]!)]).toEqual([of.name, el.name, true, true]);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(SCREENS.length);
  }, G2_READS_FILES_MS);

  it('where the kit tells the well of the track\'s picture, the fill lies in that well, from the well\'s left end to the knob\'s middle', () => {
    // A well of the test's own: the track's rect less a part of its height on every side. Told of the slider's track alone.
    const well = (piece: Piece, rect: Rect): Rect => (piece.part === SLIDER_TRACK ? { x: rect.x + rect.height / WELL_PART, y: rect.y + rect.height / WELL_PART, width: rect.width - 2 * rect.height / WELL_PART, height: rect.height - 2 * rect.height / WELL_PART } : rect);
    let seen = 0;
    for (const of of files()) {
      const sliders = withParents(of.file.elements, 'slider');
      if (sliders.length === 0) continue;
      const made = composedOf(of.file, of.file.elements, { well });
      const pieces = piecesOf(made.items);
      const { knob } = sizesOf(of.family).slider;
      for (const { el } of sliders) {
        const control = made.controls.find((c) => c.name === el.name)!;
        if (!whole(control)) continue;
        const box = control.drawn, k = box.width / el.box![2]!;
        const mine = pieces.filter((p) => laps(p.rect, box));
        const at = knob * k / 2 + Math.max(0, Math.min(1, el.value ?? 0)) * (box.width - knob * k);
        const track = mine.find((p) => p.piece.part === SLIDER_TRACK)!, gold = mine.find((p) => p.piece.part === SLIDER_FILL)!;
        const inner = well(track.piece, track.rect);
        expect([of.name, el.name, round(gold.rect), gold.kind !== 'text' && gold.well !== undefined ? [gold.well.piece.part, round(gold.well.rect)] : null]).toEqual([of.name, el.name, round({ ...inner, width: box.x + at - inner.x }), [SLIDER_TRACK, round(track.rect)]]);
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

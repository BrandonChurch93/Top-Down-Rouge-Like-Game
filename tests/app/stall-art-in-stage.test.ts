// THE STALL'S PICTURE OF A PREVIEWED STAGE SHOWS NOTHING PAST ITS STAGE (row O1751 of the keeper's list: floor
// reader 1's P21, "the mount picture's box runs 70 past the stage's foot and under the name plate ... and under
// both Turn buttons").
//
// MEASURED here, and held: the box the plan's carried files lay for the picture of a previewed stage is larger
// than the stall's stage (src/ui/layouts/stable/mutation_preview_*.json: the element `stall art`, `clip: true`,
// and under it `mount art <stage>`), and the stage is a pane: the composer tells the picture the part of its box
// that lies in the stage (`clip`), and the painter holds the picture in a window of exactly that part
// (src/ui/paint.ts `Cut`). So nothing of the picture shows past the stage, on any window, at any Text size, for
// any stage of any line. The name plate and the two Turn buttons are laid after the picture, over it.
//
// What is NOT held here (a look, the plan's lay, said in the hand-in): where in the stage the figure stands.
// Nothing of the painter or the composer is copied: the stage and the box are the carried file's own boxes, the
// rest is the composer's and the painter's own word.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { TURN } from '../../src/ui/binders/g2/turn';
import { LINES, lineControl } from '../../src/ui/binders/stable';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import { MUTATIONS_AT, MUTATION_IDS, stallAddress } from '../../src/ui/item-art';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { HAIR, HALVES, WINDOWS, foot, partOf } from './hand-head';
import type { Rect } from './hand-head';
import { composed, layoutFile, makeCore } from './helpers';

/** Each test reads carried files and the pack's list; none rides the loop. */
const READS_CARRIED_MS = 60_000;
/** The screen and the moment a previewed stage shows (src/ui/binders/stable.ts `momentOf`). */
const STABLE = 'stable';
const PREVIEW = 'mutation_preview';
/** The presses from the Title of a returning player to the Stable (tests/app/turn-keys.test.ts `ROAD_TO`). */
const ROAD = ['menu.title.main_menu', 'menu.main.stable'];
/** The names the carried files give the stage and the picture in it (SEEN in src/ui/layouts/stable). */
const STAGE = 'stall art';
const ART = 'mount art ';
/** The parts laid on the stall over the picture (game-plan/rulings/LR504.md l.9: "nothing else stands on the stall but the two turn arrows at its lower corners", under "a plate that reads its name"). */
const NAME_PLATE = 'plate.name.mount';
/** The two Turn buttons, by their controls (src/ui/binders/g2/turn.ts). */
const TURNS: readonly string[] = Object.values(TURN);

type Plate = Item & { kind: 'rect' };
const right = (r: Rect): number => r.x + r.width;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= HAIR;
const same = (a: Rect, b: Rect): boolean => near(a.x, b.x) && near(a.y, b.y) && near(a.width, b.width) && near(a.height, b.height);
const inside = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - HAIR && inner.y >= outer.y - HAIR && right(inner) <= right(outer) + HAIR && foot(inner) <= foot(outer) + HAIR;
const meet = (a: Rect, b: Rect): Rect => {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  return { x, y, width: Math.min(right(a), right(b)) - x, height: Math.min(foot(a), foot(b)) - y };
};

/** A core on the Stable, Main's earned doors open (the Stable is one), at a Text size. */
function stable(window: string, scale: number): ReturnType<typeof makeCore> {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.setTextSize(pctOf(scale));
  core.openScreen('title', 'returning_main');
  for (const id of ROAD) core.act(id);
  expect(core.screen().id, `${window} at ${scale}: the road to the Stable`).toBe(STABLE);
  return core;
}

/** The stage and the picture's box of a carried file, in the file's units, the box from the window's corner. */
function laid(file: LayoutFile): { stage: number[]; box: number[] } | null {
  const stage = (file.elements as LayoutElement[]).find((el) => el.name === STAGE);
  const art = stage?.children?.find((el) => el.name.startsWith(ART) && el.picture !== undefined);
  if (stage?.box === undefined || art?.box === undefined) return null;
  const [sx, sy] = stage.box as [number, number, number, number];
  const [ax, ay, aw, ah] = art.box as [number, number, number, number];
  return { stage: stage.box, box: [sx + ax, sy + ay, aw, ah] };
}

/**
 * The stage in device px, by the picture's own item: the composer lays the file's units at one size from one
 * corner, so the size and the corner the picture's box was laid at are the stage's too.
 */
function stageOf(art: Plate, at: { stage: number[]; box: number[] }): Rect {
  const [bx, by, bw] = at.box as [number, number, number, number];
  const [sx, sy, sw, sh] = at.stage as [number, number, number, number];
  const px = art.rect.width / bw;
  return { x: art.rect.x + (sx - bx) * px, y: art.rect.y + (sy - by) * px, width: sw * px, height: sh * px };
}

const artOf = (items: readonly Item[]): Plate[] => items.filter((i): i is Plate => i.kind === 'rect' && i.art !== undefined && i.art.address.startsWith(MUTATIONS_AT));

/** The size of each stall picture, by the pack's own list (public/assets/mutations/pack.json `sheets`). */
const SIZES = new Map((JSON.parse(readFileSync('public/assets/mutations/pack.json', 'utf8')) as { sheets: { file: string; width: number; height: number }[] }).sheets.map((s) => [`${MUTATIONS_AT}${s.file}`, s]));

/** Every stage of every line as the Stable shows it: press a line's row from none through its stages. */
function eachPreview(window: string, scale: number, seen: (core: ReturnType<typeof makeCore>, stage: string) => void): number {
  let n = 0;
  for (const [line, stages] of Object.entries(LINES)) {
    const core = stable(window, scale);
    for (const stage of stages) {
      expect(core.act(lineControl(line)), `${window} at ${scale}: ${line}'s row takes the press`).toBe('screen');
      expect(core.screen(), `${window} at ${scale}: ${stage} is previewed`).toEqual({ id: STABLE, moment: PREVIEW });
      seen(core, stage);
      n += 1;
    }
  }
  return n;
}

describe('the picture of a previewed stage in the Stable\'s stall (O1751)', () => {
  it('the pack holds a picture of the stall for every stage of the data, and no stage is left out of the walk', () => {
    const walked = Object.values(LINES).flat();
    expect(new Set(walked)).toEqual(new Set(MUTATION_IDS));
    for (const id of walked) expect(SIZES.has(stallAddress(id)), id).toBe(true);
  }, READS_CARRIED_MS);

  it.each(WINDOWS)('%s: at every Text size and every stage of every line, the composer cuts the picture to the stage: its box may pass the stage, what it shows does not', (window) => {
    let n = 0;
    for (const scale of textScales()) {
      n += eachPreview(window, scale, (core, stage) => {
        const at = `${window} at ${scale}, ${stage}`;
        const out = composed(core);
        const arts = artOf(out.items);
        expect(arts.length, `${at}: one picture in the stall`).toBe(1);
        const art = arts[0]!;
        expect(art.art!.address, at).toBe(stallAddress(stage));
        const file = laid(layoutFile(STABLE, PREVIEW, core.layout().family, scale));
        expect(file, `${at}: the carried file lays a stage and a picture in it`).not.toBeNull();
        const pane = stageOf(art, file!);
        // The stage is a real place of the screen: inside the window.
        expect(inside(pane, { x: 0, y: 0, width: core.layout().widthPx, height: core.layout().heightPx }), `${at}: the stage ${JSON.stringify(pane)} lies in the window`).toBe(true);
        // What the picture shows is the part of its box in the stage, and no more.
        expect(art.clip, `${at}: the picture is cut`).toBeDefined();
        expect(same(art.clip!, meet(art.rect, pane)), `${at}: shown ${JSON.stringify(art.clip)} of the box ${JSON.stringify(art.rect)} in the stage ${JSON.stringify(pane)}`).toBe(true);
        expect(inside(art.clip!, pane), at).toBe(true);
        expect(art.clip!.width > 0 && art.clip!.height > 0, `${at}: a part of the picture shows`).toBe(true);
        // The name plate and the two Turn buttons are laid after the picture: where they meet it they stand over it.
        const i = out.items.indexOf(art);
        const plates = out.items.map((item, k) => ({ item, k })).filter(({ item }) => partOf(item) === NAME_PLATE);
        expect(plates.length, `${at}: one name plate`).toBe(1);
        expect(plates[0]!.k, `${at}: the name plate is laid after the picture`).toBeGreaterThan(i);
        const turns = out.controls.filter((c) => TURNS.includes(c.id));
        expect(turns.map((c) => c.id).sort(), `${at}: the two Turn buttons`).toEqual([...TURNS].sort());
        for (const turn of turns) {
          const k = out.items.findIndex((item) => partOf(item) !== undefined && same(item.rect, turn.drawn));
          expect(k, `${at}: ${turn.id} is drawn as a part of the kit, after the picture`).toBeGreaterThan(i);
        }
      });
    }
    expect(n).toBe(textScales().length * MUTATION_IDS.size);
  }, READS_CARRIED_MS);

  it.each(WINDOWS)('%s: the painter holds the picture, whole in its box and no larger than its file, in a window of the stage: nothing of it is shown past the stage\'s foot or sides', async (window) => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (tests/ui/warning-walk.ts).
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    const { Cut, kitOf, ScreenPainter } = await import('../../src/ui/paint');
    const { Texture, TextureSource } = await import('pixi.js');
    const kit = kitOf(COMMITTED);
    // The kit with the stall's pictures at hand, each of its file's own size by the pack's list; no byte of a picture is read.
    const held = new Map<string, InstanceType<typeof Texture>>();
    const withPictures: typeof kit = { ...kit, texture: (address: string) => {
      const size = SIZES.get(address);
      if (size === undefined) return kit.texture(address);
      if (!held.has(address)) held.set(address, new Texture({ source: new TextureSource({ width: size.width, height: size.height }) }));
      return held.get(address);
    } };
    let n = 0;
    for (const scale of textScales()) {
      n += eachPreview(window, scale, (core, stage) => {
        const at = `${window} at ${scale}, ${stage}`;
        const art = artOf(composed(core).items)[0]!;
        const pane = stageOf(art, laid(layoutFile(STABLE, PREVIEW, core.layout().family, scale))!);
        const painter = new ScreenPainter(withPictures);
        painter.show({ items: [art], controls: [], scrolls: [] }, null, null);
        expect(painter.root.children.length, `${at}: one thing is laid for the picture`).toBe(1);
        const holder = painter.root.children[0]!;
        expect(holder instanceof Cut, `${at}: the picture stands in a window that cuts`).toBe(true);
        const shown = (holder as InstanceType<typeof Cut>).clip;
        expect(same(shown, art.clip!), `${at}: the window ${JSON.stringify(shown)} is the composer's ${JSON.stringify(art.clip)}`).toBe(true);
        expect(inside(shown, pane), `${at}: the window lies in the stage`).toBe(true);
        // The picture itself: the file's address, in the middle of its box, whole and never larger than its file.
        const picture = holder.children[0]!;
        expect(picture.label, at).toBe(stallAddress(stage));
        const b = picture.getBounds();
        const drawn: Rect = { x: b.minX, y: b.minY, width: b.maxX - b.minX, height: b.maxY - b.minY };
        const size = SIZES.get(stallAddress(stage))!;
        expect(inside(drawn, art.rect), `${at}: drawn ${JSON.stringify(drawn)} in the box ${JSON.stringify(art.rect)}`).toBe(true);
        expect(drawn.width, at).toBeLessThanOrEqual(size.width + HAIR);
        expect(drawn.height, at).toBeLessThanOrEqual(size.height + HAIR);
        expect(near(drawn.width * size.height, drawn.height * size.width) || Math.abs(drawn.width / drawn.height - size.width / size.height) <= HAIR, `${at}: the picture keeps its shape`).toBe(true);
        expect(near(drawn.x + drawn.width / HALVES, art.rect.x + art.rect.width / HALVES) && near(drawn.y + drawn.height / HALVES, art.rect.y + art.rect.height / HALVES), `${at}: in the middle of its box`).toBe(true);
      });
    }
    expect(n).toBe(textScales().length * MUTATION_IDS.size);
  }, READS_CARRIED_MS);
});

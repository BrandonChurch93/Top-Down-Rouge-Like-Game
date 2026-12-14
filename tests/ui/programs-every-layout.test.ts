// ROW O1540 OF work/OWED.md: THE GUARD OF THE PROGRAMS MADE INSIDE A RIDE, IN THE OTHER THREE FAMILIES. A TEST
// ALONE: EVERY CARRIED LAYOUT OF EVERY FAMILY, DRAWN BY THE SCREENS' PAINTER AFTER ITS PROGRAMS' PICTURE, ASKS
// THE CARD FOR NO PROGRAM (the packs' order, NO WAIT INSIDE A RIDE, as tests/ui/programs-made.mjs l.3 to l.4
// quotes it: "nothing a ride can show while it goes or stands still ... is loaded or made at its first
// showing"; the keeper's pick in his mail of Dec 13, 2026, 4:53 PM MT, STATED from the mail: "the other three
// families of the guard of the programs made inside a ride, tests alone, no stored ride before the lead's GO").
// HOW: the library's own renderer (`createStage` of src/core/renderer.ts, as the app makes it) stands on a MADE
// CARD (tests/ui/made-card.ts), under the recorder of the programs check (tests/ui/programs-made.mjs, the same
// text the built page is given). A window of each family (config/showcase.json) has a stage and one painter
// of the screens (src/ui/paint.ts, `ScreenPainter`) on the committed kit. Before the step the stage draws the
// painter's empty root, after whose first drawing the painter gives the renderer its programs' picture
// (`PROGRAMS_BEFORE_A_RIDE`, `warmPicture`). Then the step is told, and every layout the family carries, at
// every Text size, is composed as it is carried (src/ui/compose.ts) and shown and drawn, one after another, on
// that one painter. What the library then asks the card to link is kept with the layout it was asked at.
// THE FLOORS "more than one" are this test's own, of no plan line: one program is the library's batch alone,
// so THE ROW asks that the layouts are given corners by more than one program (they draw things the batch
// does not), and the first control asks for more than one program inside and at more than one layout (a
// control that kept all at one layout would not tell the layouts apart).
// THE TWO CONTROLS INSIDE show that the measure sees: the first, that the layouts do ask for programs where
// the painter's picture is left undrawn (so THE ROW is not green for want of a thing that asks); the second,
// that a program asked for after the step is kept as one inside, at the layout drawn then. Neither shows an
// expect of THE ROW to turn red: that is the aimed controls' to show (work/reports/screens_helper_3.md).
// The words are laid on a made canvas of words (tests/ui/made-card.ts): the painter's own `word` runs, with
// its treatments and its lit strings, and the library draws each word's picture as a thing of its batch.
// PICK J112 (game-plan/GAME-PLAN-systems.md has no line of a card's programs; the keeper's pick above, "tests
// alone"): the guard of the other three families is held under Node on a made card by what the screens'
// painter draws of the carried layouts, family by family, and not by a ride of the built page in a browser
// (tests/ui/programs-page-check.mjs --window=all, hours of a browser, another seat's to ride). To undo: this
// file whole (tests/ui/made-card.ts stays if another test stands on it).
// NOT HELD HERE, each named: what a real card does; a screen as a state of the game BINDS it (src/ui/bind.ts:
// a layout is drawn here as it is carried, every element in its carried state, which is not a state a ride
// shows; a thing a binding alone adds is not drawn); what src/app/ draws beside the painter (the Treasure
// show's lights, the map, the legend, the hand, the fades between screens); the scene under a screen
// (tests/ui/programs-three-drawings.test.ts draws three of its things); a focus ring, a held or pressed
// control, a list moved; the pictures sent to the card and every first of the card other than a program; the
// width of a word (the made canvas's own measure, not the face's: a word may be fitted smaller or wrap
// otherwise than on the page, which changes no kind of thing drawn). The made card tells the library of no
// uniform and no attribute of a program.
// No number of the game is typed: the windows, the families, the Text sizes and the layouts are the data's.
import './fit/limit-files';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Texture } from 'pixi.js';
import { compose } from '../../src/ui/compose';
import { COMMITTED, addressOf, wellOf } from '../../src/ui/kit-register';
import { layoutsOf, loadLayout } from '../../src/ui/layouts';
import { FAMILIES, layoutWindow, textScales } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS, READS_FILES_MS } from './fit/patience';
import { layoutsOf as carriedOf, screenFolders } from './fit/walk';
import { Context, FIRST_WORD, Older, Pen, cardOf, wordsCanvas } from './made-card';
import { FIRST_STEP, KEEP, judge, recorder } from './programs-made.mjs';
import { PCT, WINDOWS, windowOf } from './stills/over3.case';

type Pixi = typeof import('pixi.js');
type Core = typeof import('../../src/core/renderer');
type Paint = typeof import('../../src/ui/paint');
/** A program as the recorder keeps it, and the record it keeps them in (tests/ui/programs-made.mjs). */
interface Made { step: number; ended: boolean; screen: string | null; texts: string[]; links: number }
interface Seen { list: Made[]; step: number; ended: boolean; screen: string | null }

/** The time of a family's ride: every layout it carries composed and drawn (a walk of the carried files, no loop of the game). */
const FAMILY_MS = RIDES_LOOP_MS;

/** The screens that have a folder of layouts, and the Text sizes in per cent. */
const SCREENS = screenFolders();
const SIZES = textScales().map((scale) => scale * PCT);
/** The first window of config/showcase.json that the window rule gives a family. */
const windowNameOf = (family: Family): string => {
  const name = WINDOWS.find((one) => layoutWindow(windowOf(one)).family === family);
  if (name === undefined) throw new Error(`config/showcase.json holds no window of the family ${family}`);
  return name;
};

/** The line of a program's text by which the library names it (its own word), and the count it adds to a name it has given before in the same run. */
const NAMED = /^#define SHADER_NAME (\S+?)(-\d+)?$/m;
/** A program by the lengths of its texts, as the programs check names one, and by the library's names of its parts. */
const lettersOf = (p: Made): string => `${p.texts.map((text) => text.length).join(' + ')} letters (${p.texts.map((text) => NAMED.exec(text)?.[1] ?? '').join(', ')})`;
/** A program's texts without that count: the same program asked for on a later stage of one run is told as the same. */
const sameAs = (p: Made): string => p.texts.map((text) => text.replace(NAMED, (_line, name: string) => name)).join('\n');

/**
 * What a family's ride tells: the programs made before the step; those made inside it, each with the layout
 * it was asked at; whether the judge was blind; how many layouts were shown, and which of them the card was
 * given no corner for; the programs the card was given corners by after the step, each with the step it was
 * made at; and the kinds of thing the painter's tree held over the ride, by the library's own class names.
 */
interface Told {
  before: Made[];
  inside: { layout: string; line: string; made: Made }[];
  blind: boolean;
  shown: number;
  undrawn: string[];
  drawn: { line: string; madeAt: number; corners: number }[];
  kinds: Map<string, number>;
}

describe('every carried layout asks the card for no program after the painter\'s own picture of them (row O1540)', () => {
  let pixi: Pixi;
  let core: Core;
  let paint: Paint;
  let kit: ReturnType<Paint['kitOf']>;
  const scope: Record<string, unknown> = { WebGL2RenderingContext: Context };
  const pictures = new Map<string, Texture>();

  beforeAll(async () => {
    vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
    // The app's stage asks whether the card is the browser's second kind by this name; the library's ticker asks for the next frame and is never given one.
    vi.stubGlobal('WebGL2RenderingContext', Context);
    vi.stubGlobal('requestAnimationFrame', () => 0);
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    // The page's document as far as the painter asks it: a canvas to measure a word's lines on (src/ui/paint.ts, `faceOf`, `lit`).
    vi.stubGlobal('document', { createElement: () => wordsCanvas(), baseURI: '' });
    recorder(scope, KEEP);
    pixi = await import('pixi.js');
    // The made canvas of words wherever the library asks for a canvas, its pen's class, and the older card's class.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: (width?: number, height?: number) => wordsCanvas(width, height) as never, getCanvasRenderingContext2D: () => Pen as never, getWebGLRenderingContext: () => Older as never });
    // The library's parts that stand on a page's document (pointer events, the reader's aids, page elements over the canvas): none of them asks a card for a program.
    await pixi.loadEnvironmentExtensions(false);
    pixi.extensions.remove(pixi.EventSystem, pixi.AccessibilitySystem, pixi.DOMPipe);
    core = await import('../../src/core/renderer');
    paint = await import('../../src/ui/paint');
    // The committed kit, its pictures made with their own sizes and no pixels; told no window, it holds every row's picture (src/ui/paint.ts, kitOf).
    const sizes = new Map<string, readonly [number, number]>();
    for (const row of Object.values(COMMITTED.parts)) if (row.file !== undefined && row.size !== undefined) sizes.set(addressOf(row.file), row.size);
    kit = paint.kitOf(COMMITTED, {
      load: async (address: string) => {
        let one = pictures.get(address);
        if (one === undefined) {
          const [width, height] = sizes.get(address) ?? [FIRST_WORD, FIRST_WORD];
          one = new pixi.Texture({ source: new pixi.TextureSource({ width, height }), label: address });
          pictures.set(address, one);
        }
        return one;
      },
      unload: async () => undefined,
    });
    await kit.ready;
  }, READS_FILES_MS);

  /** The turn after a drawing, in which the painter gives the renderer its programs' picture. */
  const turn = async (): Promise<void> => {
    await Promise.resolve();
    await new Promise((done) => { setTimeout(done, 0); });
  };

  /** Counts the things of a tree that are shown, by the name of their class. */
  function kindsOf(box: Container, into: Map<string, number>): void {
    if (!box.visible) return;
    const name = box.constructor.name;
    into.set(name, (into.get(name) ?? 0) + 1);
    if (box.filters !== null && box.filters !== undefined && (box.filters as readonly unknown[]).length > 0) into.set('under a filter', (into.get('under a filter') ?? 0) + 1);
    if ((box.effects ?? []).length > 0) into.set('under an effect', (into.get('under an effect') ?? 0) + 1);
    for (const child of box.children as Container[]) kindsOf(child, into);
  }

  /**
   * One ride of a family's window. Before the step the stage draws the painter's empty root, and in the turn
   * after it the painter gives the renderer its programs' picture, as on the page. `picture` false: the
   * renderer takes no drawing into a texture, so the painter's picture is asked for and not drawn (a control:
   * the page without `PROGRAMS_BEFORE_A_RIDE`). Then the step is told and every layout the family carries is
   * shown and drawn. `beside`: a thing of the test's own drawn with the layouts.
   */
  async function ride(family: Family, picture: boolean, beside: Container | null = null): Promise<Told> {
    const win = windowOf(windowNameOf(family));
    const lay = layoutWindow(win);
    const seen = scope[KEEP] as Seen;
    seen.list.length = 0;
    seen.step = 0;
    const canvas: Record<string, unknown> = { width: win.width, height: win.height, style: {}, addEventListener: () => undefined, removeEventListener: () => undefined };
    const gl = cardOf(canvas, win.width, win.height);
    canvas.getContext = (kind: string) => (kind === 'webgl2' ? gl : null);
    const stage = await core.createStage(canvas as never, win.width, win.height);
    const painter = new paint.ScreenPainter(kit);
    const root = new pixi.Container();
    root.addChild(painter.root);
    if (!picture) {
      // The library's `render` is given a thing to draw, or a thing and the texture to draw it into: the second is left undone.
      const real = stage.renderer.render.bind(stage.renderer) as (asked: unknown) => void;
      (stage.renderer as unknown as { render(asked: unknown): void }).render = (asked) => { if (asked instanceof pixi.Container) real(asked); };
    }
    stage.renderer.render(root);
    await turn();
    seen.step = FIRST_STEP;
    gl.counts = true;
    if (beside !== null) root.addChild(beside);
    const cut = (part: string): boolean => kit.register.parts[part] !== undefined;
    const well = (piece: Parameters<typeof wellOf>[1], rect: Rect): Rect => wellOf(kit.register, piece, rect);
    const inside: { layout: string; line: string; made: Made }[] = [];
    const undrawn: string[] = [];
    const kinds = new Map<string, number>();
    let shown = 0;
    for (const size of SIZES) {
      for (const [id, moment] of layoutsOf(SCREENS, family, size)) {
        const layout = `${id}/${moment} at ${size}`;
        const file = await loadLayout(id, moment, family, size);
        const had = seen.list.length;
        const given = gl.cornersGiven;
        painter.show(compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll: {}, cut, well }), null, null);
        stage.renderer.render(root);
        await turn();
        kindsOf(painter.root, kinds);
        for (const made of seen.list.slice(had)) inside.push({ layout, line: lettersOf(made), made });
        if (gl.cornersGiven === given) undrawn.push(layout);
        shown += 1;
      }
    }
    const told = judge(seen.list) as { before: Made[]; inside: Made[]; blind: boolean };
    if (gl.linked.length !== seen.list.length) throw new Error(`the card linked ${gl.linked.length} programs and the recorder kept ${seen.list.length}`);
    if (told.inside.length !== inside.length) throw new Error(`the judge tells ${told.inside.length} programs inside and the layouts were asked ${inside.length}`);
    const drawn = [...gl.corners].map(([program, corners]) => {
      const made = seen.list[gl.linked.indexOf(program)];
      if (made === undefined) throw new Error('the card was given corners by a program it never linked');
      return { line: lettersOf(made), madeAt: made.step, corners };
    });
    painter.destroy();
    stage.renderer.destroy();
    return { before: told.before, inside, blind: told.blind, shown, undrawn, drawn, kinds };
  }

  it('the kit stands, and config/showcase.json holds a window of every family', () => {
    expect(kit.faults()).toEqual([]);
    expect(FAMILIES.map((family) => layoutWindow(windowOf(windowNameOf(family))).family)).toEqual([...FAMILIES]);
  }, READS_FILES_MS);

  it('the families\' layouts together are every carried file, each once', () => {
    const carried = SCREENS.reduce((sum, screen) => sum + carriedOf(screen).length, 0);
    const named = FAMILIES.flatMap((family) => SIZES.flatMap((size) => layoutsOf(SCREENS, family, size).map(([id, moment]) => `${id}/${moment} ${family} ${size}`)));
    expect(carried).toBeGreaterThan(0);
    expect(named.length).toBe(carried);
    expect(new Set(named).size).toBe(carried);
  }, READS_FILES_MS);

  for (const family of FAMILIES) {
    it(`THE ROW, ${family}: after the painter's picture of its programs, every layout the family carries is drawn and none asks the card for a program`, async () => {
      const told = await ride(family, true);
      expect(told.blind).toBe(false);
      expect(told.shown).toBeGreaterThan(0);
      expect(told.inside.map((row) => `${row.line} at ${row.layout}`)).toEqual([]);
      // Every layout was truly drawn: the card was given corners for each, by programs made before the step alone, and by more than one (the test's own floor: more than the library's batch).
      expect(told.undrawn).toEqual([]);
      expect(told.drawn.filter((row) => row.madeAt >= FIRST_STEP)).toEqual([]);
      expect(told.drawn.length).toBeGreaterThan(1);
      console.log(`O1540 MEASURED ${family} (${windowNameOf(family)}): ${told.shown} layouts shown; before the step ${told.before.length} programs; after it corners by ${told.drawn.length} of them: ${told.drawn.map((row) => `${row.corners} by ${row.line}`).join('; ')}`);
      console.log(`O1540 MEASURED ${family}: the painter's things over the ride: ${[...told.kinds].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, count]) => `${name} ${count}`).join(', ')}`);
    }, FAMILY_MS);
  }

  it('A CONTROL: on a renderer that leaves the painter\'s picture undrawn, the layouts ask the card for programs inside the ride, each kept at the layout that first asked for it, and each one the picture makes', async () => {
    const told = await ride(FAMILIES[0], false);
    const drawnFirst = await ride(FAMILIES[0], true);
    expect(told.inside.length).toBeGreaterThan(1);
    // More than one layout asks for a program: the programs are told apart by the layouts.
    expect(new Set(told.inside.map((row) => row.layout)).size).toBeGreaterThan(1);
    // What the layouts ask for where the picture is undrawn is what stands before the step where it is drawn: nothing more.
    const before = new Set(drawnFirst.before.map(sameAs));
    expect(told.inside.filter((row) => !before.has(sameAs(row.made))).map((row) => row.line)).toEqual([]);
    console.log(`O1540 CONTROL ${FAMILIES[0]}, the painter's picture undrawn: before the step ${told.before.length} programs (${told.before.map(lettersOf).join('; ')}); inside ${told.inside.length}: ${told.inside.map((row) => `${row.line} at ${row.layout}`).join('; ')}`);
    console.log(`O1540 CONTROL ${FAMILIES[0]}, of the ${drawnFirst.before.length} programs before the step with the picture drawn, no layout asks for: ${drawnFirst.before.filter((p) => ![...told.before, ...told.inside.map((row) => row.made)].some((q) => sameAs(q) === sameAs(p))).map(lettersOf).join('; ')}`);
  }, FAMILY_MS);

  it('A CONTROL: a thing under a filter no one made before the step, drawn beside the layouts, is one program inside the ride, kept at the first layout', async () => {
    const under = new pixi.Sprite(pixi.Texture.WHITE);
    under.filters = [new pixi.NoiseFilter()];
    const told = await ride(FAMILIES[0], true, under);
    expect(told.inside.length).toBe(1);
    const [size] = SIZES;
    const [first] = layoutsOf(SCREENS, FAMILIES[0], size!);
    expect(told.inside[0]!.layout).toBe(`${first![0]}/${first![1]} at ${size}`);
    console.log(`O1540 CONTROL ${FAMILIES[0]}, a noise filter beside the layouts: ${told.inside.map((row) => `${row.line} at ${row.layout}`).join('; ')}`);
  }, FAMILY_MS);
});

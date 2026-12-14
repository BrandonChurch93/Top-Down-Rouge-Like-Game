// The height a box of an entry's own words needs, and the room a pane opens for it (src/ui/own-words.ts).
// Every expectation is read from the carried files, the data, or the fit test's own measure.
import './fit/limit-files';
import { describe, expect, it, vi } from 'vitest';
import { each, named } from '../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { growOwnWords, lineCount, needOf, ownNeeds, panesOf, reachHead, saidBy, widestPiece, widths, widthsOwed, type FrameIn, type Way } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import * as armoury from '../../src/ui/binders/codex_armoury';
import * as bestiary from '../../src/ui/binders/codex_bestiary';
import { freshRunUi } from '../../src/ui/flow';
import { judge, wrap } from './fit/measure';
import { patience } from './fit/patience';
import { ruled } from './binders/g3-rules';
import { FAMILIES, WINDOWS, asCarried, boundBy, everyFile, inWindow, rested, showing } from './binders/screens3_helpers';
import owed from './binders/codex_owed.json';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const CODEX = ['codex_armoury', 'codex_bestiary', 'codex_achievements'];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const texts = (file: LayoutFile): LayoutElement[] => [...each(file.elements)].filter((el) => el.box !== undefined && el.size !== undefined && saidBy(el) !== '');
const bottom = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;

describe('the table of widths, its own chunk of the game', () => {
  it('is asked for at the first measure: until it has come nothing is measured and the table is owed; then it measures and nothing is owed', async () => {
    vi.resetModules();
    const fresh = await import('../../src/ui/own-words');
    const { file } = everyFile(CODEX[0]!)[0]!;
    const el = texts(file).find((t) => needOf(t, file) !== null)!;
    expect(fresh.widthsOwed()).toBeNull();
    expect(fresh.needOf(el, file)).toBeNull();
    expect(fresh.wordWidth(el, file)).toBeNull();
    expect(fresh.pillPads(file.elements, file, () => 'left').size).toBe(0);
    const owed = fresh.widthsOwed();
    expect(owed).not.toBeNull();
    await owed;
    expect(fresh.widthsOwed()).toBeNull();
    expect(fresh.needOf(el, file)).toEqual(needOf(el, file));
    expect(widthsOwed()).toBeNull();
  });
});

describe('the measure of own words', () => {
  it('counts the lines of every word of the Codex as the fit test wraps them', () => {
    let seen = 0;
    for (const screen of CODEX) for (const { file } of everyFile(screen)) for (const el of texts(file)) {
      const size = sizeAt(el, file);
      expect(lineCount(saidBy(el), el.style, size, el.box![W]!), `${screen} ${file.shape} ${file.text_scale} ${el.name}`).toBe(wrap(saidBy(el), el.style!, size, el.box![W]!).length);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('gives the composed box of every own word the lists composed to its words: the lines\' height, up to the half unit', () => {
    const tight = (el: LayoutElement): boolean => el.name === 'lore' || el.name === 'land rule words' || el.name === 'entry words';
    let seen = 0;
    for (const screen of CODEX) for (const { file } of everyFile(screen)) for (const el of texts(file).filter(tight)) {
      expect(needOf(el, file)!.height, `${screen} ${file.shape} ${file.text_scale} ${el.name}`).toBe(el.box![H]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    // No own word of a carried file is taller than its box: a file is composed for the words it shows.
    for (const [screen, own] of [['codex_armoury', armoury.isOwn], ['codex_bestiary', bestiary.isOwn]] as const) {
      for (const { file } of everyFile(screen)) for (const [el, need] of ownNeeds(file.elements, file, own)) expect(need.height, `${screen} ${file.shape} ${file.text_scale} ${el.name}`).toBeLessThanOrEqual(el.box![H]!);
    }
  });
});

describe('a pane opens room for longer words and closes it for shorter', () => {
  const files = everyFile('codex_bestiary').filter((f) => f.moment === bestiary.PAGES.rule);
  it.each(files.map((f) => [f.file.shape, f.file.text_scale, f.file] as const))('the land rule\'s page in %s at Text size %s', (_shape, _scale, file) => {
    const lay = (change: (lore: LayoutElement) => void): { els: LayoutElement[]; by: number } => {
      const els = structuredClone(file.elements);
      const before = ownNeeds(els, file, bestiary.isOwn);
      const lore = named(els, 'lore')!;
      change(lore);
      const grown = growOwnWords(els, file, bestiary.isOwn, before);
      return { els, by: (grown.find((g) => g.name === 'lore')?.to ?? lore.box![H]!) - named(file.elements, 'lore')!.box![H]! };
    };
    const was = (name: string): LayoutElement => named(file.elements, name)!;
    const said = saidBy(was('lore'));
    // The same words: nothing moves.
    expect(lay(() => undefined).els).toEqual(file.elements);
    for (const change of [(lore: LayoutElement) => { lore.text = `${said} ${said} ${said}`; }, (lore: LayoutElement) => { lore.text = said.split(' ')[0]!; }]) {
      const { els, by } = lay(change);
      const now = (name: string): LayoutElement => named(els, name)!;
      expect(Math.sign(by)).toBe(Math.sign(saidBy(now('lore')).length - said.length));
      expect(now('lore').box![H]).toBe(needOf(now('lore'), file)!.height);
      expect(judge(now('lore'), file, saidBy(now('lore'))).fits).toBe(true);
      // What stands under the words moves by what they took; the words of the rule keep their own height.
      for (const name of ['land rule', 'land rule words', 'classes']) {
        expect(now(name).box![Y], name).toBe(was(name).box![Y]! + by);
        expect(now(name).box![H], name).toBe(was(name).box![H]);
      }
      // The panel behind the words grows with them where it reaches under them; what stands over them stays.
      const panel = was('entry panel');
      const behind = panesOf(file.elements).some((pane) => (pane.children ?? []).includes(panel) && (pane.children ?? []).includes(was('lore'))) && bottom(panel) >= bottom(was('lore'));
      expect(now('entry panel').box![H]).toBe(panel.box![H]! + (behind ? by : 0));
      expect(now('land').box).toEqual(was('land').box);
      // The pane keeps its box: it scrolls by its rows' new end (src/ui/compose.ts).
      expect(panesOf(els).map((p) => p.box)).toEqual(panesOf(file.elements).map((p) => p.box));
    }
  });
});

describe('a head word wider than its head (the manager\'s ruling, BUILD-32 point 1 (g), Dec 3, 2026)', () => {
  // A head the lists composed: the Bestiary's, on the first file that holds one in a frame the register knows.
  const SCREEN = 'codex_bestiary';
  const found = everyFile(SCREEN).flatMap(({ file }) => [...each(file.elements)].flatMap((panel) => (panel.children ?? []).filter((el) => bestiary.isHead(el) && bestiary.frameOf(panel) !== null && panel.box !== undefined).map((el) => ({ file, panel, el }))))[0]!;
  /** LEAD-RULINGS.md l.640, LR481 (1): "a quarter of `S.pad_s`": the pad is this many of that part. */
  const PARTS_OF_PAD = 4;
  const frame = bestiary.frameOf(found.panel)!;
  const pad = bestiary.padOf(found.file);
  /** The head in its panel in a pane of its own, the head's box so much narrower than its widest word (`lack`). */
  const made = (lack: number, top = found.el.box![Y]!): { pane: LayoutElement; panel: LayoutElement; el: LayoutElement } => {
    const el = structuredClone(found.el);
    const wide = widestPiece(el, found.file)!;
    const panel = { ...structuredClone(found.panel), children: [el] } as LayoutElement;
    el.box = [(panel.box![W]! - (wide - lack)) / 2, top, wide - lack, el.box![H]!];
    const pane = { name: 'made pane', clip: 'y', box: [...panel.box!], children: [panel] } as unknown as LayoutElement;
    return { pane, panel, el };
  };
  /** The layout's boxes stand on halves of its unit. */
  const HALVES = 2;
  const leftOf = (m: { panel: LayoutElement; el: LayoutElement }): number => Math.min(m.el.box![X]!, m.panel.box![W]! - m.el.box![X]! - m.el.box![W]!);

  it('takes its widest word\'s width about its own middle where the padding left keeps the bound and the corners are clear', () => {
    const m = made(pad);
    const middle = m.el.box![X]! + m.el.box![W]! / 2;
    const got = reachHead([m.pane], found.file, bestiary.isHead, bestiary.frameOf, pad);
    expect(got.held).toEqual([]);
    expect(got.reached.map((r) => r.el)).toEqual([m.el]);
    expect(m.el.box![W]!).toBeGreaterThanOrEqual(widestPiece(m.el, found.file)!);
    expect(m.el.box![X]! + m.el.box![W]! / 2).toBe(middle);
    expect(got.reached[0]!.left).toBe(leftOf(m));
    expect(got.reached[0]!.least).toBe(Math.max(frame.band + pad / PARTS_OF_PAD, pad));
    expect(got.reached[0]!.left).toBeGreaterThanOrEqual(got.reached[0]!.least);
    expect(got.reached[0]!.was.box![W]!).toBeLessThan(m.el.box![W]!);
  });

  it('is held as composed where the padding left would pass the bound and the panel is given no way to grow', () => {
    const m = made(pad);
    const was = structuredClone(m.el);
    // The same word under a bound as wide as the panel: no padding keeps it.
    const got = reachHead([m.pane], found.file, bestiary.isHead, bestiary.frameOf, m.panel.box![W]!);
    expect(got.reached).toEqual([]);
    expect(got.grown).toEqual([]);
    expect(got.held).toEqual([m.el]);
    expect(m.el).toEqual(was);
    // A way with less room than both sides lack, and a panel that stands in no pane of its own: held as well.
    for (const way of [() => null, () => ({ toward: 'left' as const, room: 0 })]) {
      expect(reachHead([m.pane], found.file, bestiary.isHead, bestiary.frameOf, m.panel.box![W]!, way).held).toEqual([m.el]);
      expect(m.el).toEqual(was);
    }
    const deep = made(pad);
    const holder = { name: 'made holder', box: [...deep.panel.box!], children: [deep.panel] } as unknown as LayoutElement;
    deep.pane.children = [holder];
    const roomy = (): Way => ({ toward: 'left', room: deep.panel.box![W]! * HALVES });
    expect(reachHead([deep.pane], found.file, bestiary.isHead, bestiary.frameOf, deep.panel.box![W]!, roomy).held).toEqual([deep.el]);
    // RED CONTROL: the same panel in the pane itself grows.
    deep.pane.children = [deep.panel];
    expect(reachHead([deep.pane], found.file, bestiary.isHead, bestiary.frameOf, deep.panel.box![W]!, roomy).grown.map((g) => g.el)).toEqual([deep.el]);
  });

  it('where the padding left would pass the bound the panel grows by what lacks on both sides, toward the side it is given, and all it and its pane hold stays about its middle', () => {
    /** A frame whose band asks `lack` more than the padding the reach leaves. */
    const bandFor = (m: { panel: LayoutElement; el: LayoutElement }, lack: number): FrameIn => {
      const side = Math.ceil((widestPiece(m.el, found.file)! - m.el.box![W]!) / 2 * HALVES) / HALVES;
      return { corner: frame.corner, band: leftOf(m) - side - pad / PARTS_OF_PAD + lack };
    };
    const lacks = [1 / HALVES / HALVES, 1 / HALVES, 1, 1 + 1 / HALVES / HALVES, pad / PARTS_OF_PAD + 1 / HALVES / HALVES];
    for (const toward of ['left', 'right'] as const) {
      for (const lack of lacks) {
        const m = made(pad);
        // The pane holds the panel and a thing beside it; the panel holds the head and a thing under it.
        const under = { name: 'made under', box: [m.el.box![X]!, m.el.box![Y]! + m.el.box![H]!, m.el.box![W]!, 1] } as unknown as LayoutElement;
        const beside = { name: 'made beside', box: [m.el.box![X]!, 0, m.el.box![W]!, 1] } as unknown as LayoutElement;
        m.panel.children!.push(under);
        m.pane.children!.push(beside);
        const before = structuredClone({ pane: m.pane.box!, panel: m.panel.box!, under: under.box!, beside: beside.box!, el: m.el.box! });
        const band = bandFor(m, lack);
        const least = Math.max(band.band + pad / PARTS_OF_PAD, pad);
        const side = Math.ceil(lack * HALVES) / HALVES;
        const got = reachHead([m.pane], found.file, bestiary.isHead, () => band, pad, () => ({ toward, room: side + side }));
        const at = `${toward} ${lack}`;
        expect(got.held, at).toEqual([]);
        expect(got.reached, at).toEqual([]);
        expect(got.grown.map((g) => [g.el, g.panel, g.by, g.least]), at).toEqual([[m.el, m.panel, side + side, least]]);
        // The panel and its pane are wider by twice what a side lacks, up to the next half; the far edge stays.
        expect(m.panel.box![W]! - before.panel[W]!, at).toBe(side + side);
        expect(m.pane.box![W]! - before.pane[W]!, at).toBe(side + side);
        expect(m.pane.box![X]! - before.pane[X]!, at).toBe(toward === 'left' ? -(side + side) : 0);
        expect(m.panel.box![X], at).toBe(before.panel[X]);
        // All that the panel and the pane hold moved by what one side lacks: about the panel's middle as before.
        expect(under.box![X]! - before.under[X]!, at).toBe(side);
        expect(beside.box![X]! - before.beside[X]!, at).toBe(side);
        expect(m.el.box![X]! + m.el.box![W]! / 2, at).toBe(before.el[X]! + before.el[W]! / 2 + side);
        expect(m.el.box![X]! + m.el.box![W]! / 2, at).toBe(m.panel.box![W]! / 2);
        // The word holds its widest piece, and the padding left is the least or more, and under a half unit more.
        expect(m.el.box![W]!, at).toBeGreaterThanOrEqual(widestPiece(m.el, found.file)!);
        expect(got.grown[0]!.left, at).toBe(leftOf(m));
        expect(leftOf(m), at).toBeGreaterThanOrEqual(least);
        expect(leftOf(m) - least, at).toBeLessThan(1 / HALVES);
        // RED CONTROL: a half unit less of room, and the word is held, nothing moved.
        const tight = made(pad);
        const stood = structuredClone(tight.pane);
        expect(reachHead([tight.pane], found.file, bestiary.isHead, () => band, pad, () => ({ toward, room: side + side - 1 / HALVES })).held, at).toEqual([tight.el]);
        expect(tight.pane, at).toEqual(stood);
      }
    }
  });

  it('is held as composed where it would lie in a corner of the frame, where the rivets are, and where its panel is no frame', () => {
    const corner = made(pad, 0);
    const was = structuredClone(corner.el);
    expect(reachHead([corner.pane], found.file, bestiary.isHead, bestiary.frameOf, pad)).toEqual({ reached: [], held: [corner.el], grown: [] });
    expect(corner.el).toEqual(was);
    const plain = made(pad);
    expect(reachHead([plain.pane], found.file, bestiary.isHead, () => null, pad)).toEqual({ reached: [], held: [plain.el], grown: [] });
    // A word in a corner is held though its panel could grow: the rivets do not move.
    const cornered = made(pad, 0);
    expect(reachHead([cornered.pane], found.file, bestiary.isHead, () => ({ ...frame, band: frame.band + pad }), pad, () => ({ toward: 'left', room: cornered.panel.box![W]! })).held).toEqual([cornered.el]);
  });

  it('changes no head whose words fit: every head the lists composed stays as composed', () => {
    let seen = 0;
    for (const { file } of everyFile(SCREEN)) {
      const copy = structuredClone(file.elements);
      expect(reachHead(copy, file, bestiary.isHead, bestiary.frameOf, bestiary.padOf(file), bestiary.towardGrid(copy, bestiary.padOf(file))), `${file.shape} ${file.text_scale}`).toEqual({ reached: [], held: [], grown: [] });
      expect(copy).toEqual(file.elements);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, patience('ownWordsReachComposed'));
});

describe('every entry of the Codex on the page of its kind', () => {
  // Each test that lays every entry on every file of a page kind in a window has its own time limit, by its
  // name in tests/ui/fit/patience.ts (the lead's ruling of Dec 3, 2026, 1:58 PM MT); vitest's own is not touched.
  const apart = (a: LayoutElement, b: LayoutElement): boolean => bottom(a) <= b.box![Y]! || bottom(b) <= a.box![Y]!;
  /** The pairs of boxes side by side under one parent that the file keeps apart from top to foot and the laid page does not. */
  function crowded(file: LayoutElement[], laid: LayoutElement[], at: string): string[] {
    const out: string[] = [];
    const walk = (was: LayoutElement[], now: LayoutElement[]): void => {
      // A tile that wears another tile's look holds that tile's pieces: it is one box of the page, judged from outside.
      if (was.length !== now.length) return;
      was.forEach((a, i) => {
        if (a.box === undefined || now[i]!.hidden === true) return;
        was.forEach((b, j) => {
          if (j <= i || b.box === undefined || now[j]!.hidden === true) return;
          if (apart(a, b) && !apart(now[i]!, now[j]!)) out.push(`${at}: ${now[i]!.name} on ${now[j]!.name}`);
        });
        walk(a.children ?? [], now[i]!.children ?? []);
      });
    };
    for (const pane of panesOf(file)) walk(pane.children ?? [], named(laid, pane.name)!.children ?? []);
    return out;
  }

  const pages = everyFile('codex_bestiary').filter((f) => (Object.values(bestiary.PAGES) as string[]).includes(f.moment));
  const reaches = owed.codex_bestiary_reached as string[];
  // A test a page kind and a window: every body on every file is a long walk.
  const kinds = [...new Set(pages.map((f) => `${f.moment} ${f.file.shape}`))].map((kind) => kind.split(' ') as [string, string]);
  it.each(kinds)('the Bestiary\'s %s in %s: each body\'s own words fit the boxes they took, nothing the file keeps apart meets, the pane keeps its box', (moment, shape) => {
    const a = bestiary.shownView();
    let seen = 0;
    for (const { file } of pages.filter((f) => f.moment === moment && f.file.shape === shape)) {
      for (const id of bestiary.bodyIds().filter((body) => bestiary.bestiaryMoment(body) === moment)) {
        const els = structuredClone(file.elements);
        bestiary.show(els, { ...a, met: bestiary.bodyIds(), opened: id }, file);
        const at = `${id} ${file.shape} ${file.text_scale}`;
        const inPanes = new Set(panesOf(els).flatMap((p) => [...each([p])]));
        for (const el of showing(els)) if (bestiary.isOwn(el) && inPanes.has(el)) { expect(judge(el, file, saidBy(el)).fits, `${at} ${el.name}`).toBe(true); seen += 1; }
        expect(crowded(file.elements, els, at)).toEqual([]);
        const [now, was] = [panesOf(els).map((p) => p.box!), panesOf(file.elements).map((p) => p.box!)];
        // THE PANEL GROWS (the lead's ruling of Dec 3, 2026, 3:44 PM MT, point (b)): in a place of the list of head
        // words that reach, on a register whose row names the band, a pane grows with its panel: its far edge, its
        // top and its height as composed, and no narrower. On a register with no such row it keeps its box there
        // too. Everywhere else the pane keeps its box. (How far it grows: tests/ui/binders/codex_bestiary.test.ts.)
        if (!reaches.some((line) => line.startsWith(`${id} | `) && line.endsWith(` | ${file.shape} | ${file.text_scale}`))) { expect(now, at).toEqual(was); continue; }
        expect(now.map((box) => [box[Y], box[H], box[X]! + box[W]!]), at).toEqual(was.map((box) => [box[Y], box[H], box[X]! + box[W]!]));
        now.forEach((box, i) => expect(box[W], at).toBeGreaterThanOrEqual(was[i]![W]!));
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, patience('ownWordsBestiary'));

  it.each(FAMILIES)('the Armoury in %s: each entry\'s own words fit the boxes they took, nothing the file keeps apart meets, the pane keeps its box', (family) => {
    const a = armoury.shownView();
    const whole = { ...a, revealed: armoury.foundWeapons(), bought: armoury.foundWeapons(), made: armoury.entries() };
    for (const { file } of everyFile('codex_armoury').filter((f) => f.family === family)) {
      const sample = armoury.chosenIn(file.elements);
      if (sample === null) continue;
      for (const id of armoury.entries().filter((entry) => armoury.armouryMoment(entry) === armoury.armouryMoment(sample))) {
        const els = structuredClone(file.elements);
        armoury.show(els, { ...whole, chosen: id }, file);
        const at = `${id} ${file.shape} ${file.text_scale}`;
        for (const el of showing(els)) if (armoury.isOwn(el)) expect(judge(el, file, saidBy(el)).fits, `${at} ${el.name}`).toBe(true);
        expect(crowded(file.elements, els, at)).toEqual([]);
        expect(panesOf(els).map((p) => p.box), at).toEqual(panesOf(file.elements).map((p) => p.box));
      }
    }
  }, patience('ownWordsArmoury'));

  it('a file bound for the account it was composed for stands as composed: no box of its own words moves', () => {
    for (const [screen, bind] of [['codex_armoury', armoury.bind], ['codex_bestiary', bestiary.bind]] as const) {
      for (const { file } of everyFile(screen)) {
        const own = screen === 'codex_armoury' ? armoury.isOwn : bestiary.isOwn;
        // Every own word under a pane, with its box and how far down the pane it stands.
        const boxes = (els: LayoutElement[]): unknown[] => {
          const out: unknown[] = [];
          const walk = (under: LayoutElement[], top: number): void => {
            for (const el of under) {
              if (el.box === undefined) continue;
              if (own(el)) out.push([el.name, top + el.box[Y]!, el.box]);
              walk(el.children ?? [], top + el.box[Y]!);
            }
          };
          for (const pane of panesOf(els)) walk(pane.children ?? [], 0);
          return out;
        };
        expect(boxes(boundBy(bind, screen, file)), `${screen} ${file.shape} ${file.text_scale}`).toEqual(boxes(file.elements));
      }
    }
  });

  it('the Bestiary\'s binder lays the road\'s view on the file of its moment, grown; a view of another moment leaves the file to the account', () => {
    const ui = freshRunUi();
    const a = bestiary.shownView();
    for (const { moment, file } of pages) {
      const sample = bestiary.entryIn(file.elements)!;
      const other = bestiary.bodyIds().find((id) => bestiary.bestiaryMoment(id) === moment && id !== sample && bestiary.loreOf(id) !== null)!;
      const view = { ...a, met: bestiary.bodyIds(), opened: other };
      const [byBinder, byShow, asAccount, elsewhere] = [0, 1, 2, 3].map(() => structuredClone(file.elements)) as [LayoutElement[], LayoutElement[], LayoutElement[], LayoutElement[]];
      bestiary.bind(byBinder, { screen: 'codex_bestiary', state: null, ui, file, view });
      bestiary.show(byShow, view, file);
      // O2068: the binder lays the title of a short header in the middle of its room first (src/ui/head-room.ts).
      // Piece 7: and the kit's pointed rule after the view (src/ui/pointed-rule.ts), as `ruled` lays it.
      // O2679: and between the two the land row at rest with a cut chip at its edge (src/ui/chips-rest.ts), as `rested` lays it.
      expect(byBinder, `${moment} ${file.shape} ${file.text_scale}`).toEqual(ruled(rested(asCarried(byShow), file)));
      expect(named(byBinder, 'lore')!.box![H]).toBe(needOf(named(byBinder, 'lore')!, file)!.height);
      const away = bestiary.bodyIds().find((id) => bestiary.bestiaryMoment(id) !== moment)!;
      bestiary.bind(elsewhere, { screen: 'codex_bestiary', state: null, ui, file, view: { ...view, opened: away } });
      bestiary.bind(asAccount, { screen: 'codex_bestiary', state: null, ui, file });
      expect(elsewhere).toEqual(asAccount);
    }
  });

  it.each(FAMILIES)('the Armoury\'s binder lays the road\'s view in %s as its reducer left it, grown', (family) => {
    const ui = freshRunUi();
    const whole = { ...armoury.shownView(), revealed: armoury.foundWeapons(), bought: armoury.foundWeapons(), made: armoury.entries() };
    let seen = 0;
    for (const { file } of everyFile('codex_armoury').filter((f) => f.family === family)) {
      const sample = armoury.chosenIn(file.elements);
      if (sample === null) continue;
      for (const id of armoury.entries().filter((entry) => armoury.armouryMoment(entry) === armoury.armouryMoment(sample))) {
        const view = { ...whole, chosen: id };
        const [byBinder, byShow] = [structuredClone(file.elements), structuredClone(file.elements)];
        // The road's view names no section: the binder lays it with the first section's chip lit (`atRest`; tests/ui/binders/codex_armoury_section_rest.test.ts)
        // and with what each section's chip brings (`onRoad`; tests/ui/control-brings.test.ts).
        armoury.onRoad(byShow, view, file);
        armoury.bind(byBinder, { screen: 'codex_armoury', state: null, ui, file, view });
        // O2068: the title of a short header in the middle of its room, as the binder lays it first.
        // O2928: and the section row at rest with a cut chip at its edge (src/ui/chips-rest.ts), as `rested` lays it.
        expect(byBinder, `${id} ${file.shape} ${file.text_scale}`).toEqual(ruled(rested(asCarried(byShow), file)));
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, patience('ownWordsArmouryView'));

  it('composes in the four windows: the pane of a page with longer words scrolls further', () => {
    const moment = bestiary.PAGES.body;
    const a = bestiary.shownView();
    const sample = bestiary.entryIn(everyFile('codex_bestiary').find((f) => f.moment === moment)!.file.elements)!;
    const longest = bestiary.bodyIds().filter((id) => bestiary.bestiaryMoment(id) === moment && bestiary.loreOf(id) !== null).sort((x, y) => bestiary.loreOf(y)!.length - bestiary.loreOf(x)!.length)[0]!;
    expect(bestiary.loreOf(longest)!.length).toBeGreaterThan(bestiary.loreOf(sample)!.length);
    const over = (window: string, opened: string): number => {
      const view = { ...a, met: bestiary.bodyIds(), opened };
      const composed = inWindow((els, ctx) => bestiary.show(els, view, ctx.file), 'codex_bestiary', moment, window);
      expect(composed, window).not.toBeNull();
      return composed!.scrolls.filter((s) => s.name.startsWith('entry')).reduce((sum, s) => sum + s.over, 0);
    };
    for (const window of WINDOWS) expect(over(window, longest), window).toBeGreaterThanOrEqual(over(window, sample));
    expect(WINDOWS.some((window) => over(window, longest) > over(window, sample))).toBe(true);
  });
});

// WHAT IS LAID AHEAD OF A HAND IS DRESSED AS THE HAND DRESSES IT (row O2086, the hand's first picture).
//
// THE LINE (the lead's mail of Dec 5, 2026, 10:05 PM MT; game-plan/BALANCE-feel.md l.412; the prober's
// tests/doorways/hand-paint-check.mjs on the built page): the picture a hand opens in makes few textures, since
// what a hand needs is made ahead, before the ride's clock begins. A word is taken as made by its label
// (src/ui/paint.ts `wordLabel`: its letters, size, weight, ink): a word laid ahead in another dress is no use
// to the hand, which makes it anew in that one picture.
// MEASURED Dec 11, 2026 on the built page: the first hand made 24, 21, 21, 19 textures against the line of 20
// (wide, iPad, upright, sideways). The words made that the stored row did not make: `New` and `Mutation` in the
// ribbon's ink on the wide window (the state tag on the kit's ribbon, src/ui/binders/level_up.ts), and the
// words of the first hand's lessons on every window (src/ui/binders/first-hand-lesson.ts).
//
// HELD HERE, under Node, with no page: of the first hand of a new account's first ride, in each judged window,
// every state tag's word and every lesson's word is among the words of the file the page lays ahead
// (src/app/hand-ahead-dress.ts `handAheadFile`, composed as src/app/game.ts `handAhead` composes it), label for
// label. The built page's count stays the prober's check.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { handAheadFile, lessonAhead } from '../../src/app/hand-ahead-dress';
import type { Core } from '../../src/app/core';
import { bound } from '../../src/ui/bound';
import { FOUND, MUTATION_TAG, READY_TAG } from '../../src/ui/binders/level_up';
import { CARD_TOOLS, FIRST_CARD, screens as LESSON_SCREENS } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import type { LayoutFile } from '../../src/ui/layouts';
import handInputs from '../../src/ui/lay-hand.inputs.json';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { textScales, unitsPerPt } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, layoutFile, makeCore, stepTo, toHand, WINDOW_NAMES } from './helpers';
import { settingNumber } from '../../src/data/index';
import { views } from '../../src/data/views';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { foot, HALVES, middle, partOf, RIDES_REAL_LOOP_MS } from './hand-head';

type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/hand-pictures-played.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  paint = await import('../../src/ui/paint');
});

/** The judged windows (the config's list holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The tags of a card's state whose keys the binder gives out, and `New`, read of the data's text by its key's own name. */
const NEW_TAG = 'run.card.badge_new';
const HELD_TAG = 'run.card.badge_held';
const STATE_TAGS = [NEW_TAG, FOUND, HELD_TAG, READY_TAG, MUTATION_TAG];
const LESSON_WORDS = [FIRST_CARD, CARD_TOOLS];

type Word = Item & { kind: 'text' };
const wordsOf = (laid: Composed): Word[] => laid.items.filter((item): item is Word => item.kind === 'text');
const labels = (list: readonly Word[]): string[] => list.map((item) => paint.wordLabel(item, paint.STAND_IN_FACE));

/** The first Text size's file of a screen's moment for the core's window, or null where none is carried. */
function fileOf(core: Core, id: string, moment: string): LayoutFile | null {
  try { return layoutFile(id, moment, core.layout().family, textScales().find((s) => pctOf(s) === core.store.textSizePct())!); } catch { return null; }
}

/** What the page lays ahead in a new account's first ride, before its first hand: composed as src/app/game.ts `handAhead` composes it. */
function aheadOf(window: string): { core: Core; laid: Composed } {
  const core = makeCore(window);
  core.act('menu.title.ride');
  stepTo(core, 'hud');
  const file = fileOf(core, HAND_STANDARD.id, HAND_STANDARD.moment)!;
  const ahead = handAheadFile(file, core.ui(), (moment) => fileOf(core, LESSON_SCREENS[0], moment), core.state()!.charges);
  return { core, laid: compose(ahead, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut }) };
}

/** The words of the first hand, as the page composes it, that say one of the keys given. */
function handWords(core: Core, keys: readonly string[]): Word[] {
  const said = keys.map((key) => words(key));
  return wordsOf(composed(core)).filter((item) => said.includes(item.text));
}

describe('the state tags of the first hand are laid ahead in the dress the hand gives them', () => {
  it.each(WINDOWS)('%s: every state tag of the first hand has its label among the words laid ahead', (window) => {
    const { laid } = aheadOf(window);
    const core = makeCore(window);
    toHand(core);
    const tags = handWords(core, STATE_TAGS);
    // The first hand of the showcase's ride wears a state tag (the measure's own `New`): the test rides something.
    expect(tags.length).toBeGreaterThan(0);
    const ahead = new Set(labels(wordsOf(laid)));
    expect(labels(tags).filter((label) => !ahead.has(label))).toEqual([]);
  });
});

describe('the lessons of the first hand are laid ahead', () => {
  it.each(WINDOWS)('%s: every lesson word of the first hand has its label among the words laid ahead', (window) => {
    const { laid } = aheadOf(window);
    const core = makeCore(window);
    toHand(core);
    const lessons = handWords(core, LESSON_WORDS);
    // A new account's first hand lays the first card's lesson in every window.
    expect(lessons.some((item) => item.text === words(FIRST_CARD))).toBe(true);
    const ahead = new Set(labels(wordsOf(laid)));
    expect(labels(lessons).filter((label) => !ahead.has(label))).toEqual([]);
  });

  it('an account that has seen both lessons is laid none ahead', () => {
    const core = makeCore(WINDOWS[0]!);
    core.act('menu.title.ride');
    stepTo(core, 'hud');
    const seen = { ...core.ui(), lessonsSeen: LESSON_WORDS };
    expect(lessonAhead(seen)).toBeNull();
    const one = { ...core.ui(), lessonsSeen: [FIRST_CARD] };
    expect(lessonAhead(one)?.keys).toEqual([CARD_TOOLS]);
  });

  it('where the page holds no lessons\' file the file laid ahead is the hand\'s alone, and the file given is not touched', () => {
    const core = makeCore(WINDOWS[0]!);
    core.act('menu.title.ride');
    stepTo(core, 'hud');
    const file = fileOf(core, HAND_STANDARD.id, HAND_STANDARD.moment)!;
    const before = JSON.stringify(file);
    const ahead = handAheadFile(file, core.ui(), () => null, core.state()!.charges);
    expect(ahead.elements.length).toBe(file.elements.length);
    expect(JSON.stringify(file)).toBe(before);
  });
});

// Compare the actual tool counts, not a digit elsewhere on a card. The painter takes one
// object per label occurrence, even where several objects can share one texture.
const CHARGED = ['reroll', 'hold', 'banish'] as const;
const toolKey = (tool: typeof CHARGED[number]) => `run.card.tool_${tool}`;

function counts(screen: Composed) {
  const seen = screen.items.filter(({ alpha, rect }) => alpha > 0 && rect.width > 0 && rect.height > 0);
  return CHARGED.map((tool) => {
    const controls = screen.controls.filter((control) => control.id === toolKey(tool));
    expect(controls, tool).toHaveLength(1);
    const box = controls[0]!.drawn;
    const badges = seen.filter((item) => partOf(item) === 'badge.count' &&
      middle(item.rect) >= box.x && middle(item.rect) <= box.x + box.width &&
      foot(item.rect) >= box.y && item.rect.y <= foot(box));
    const figures = badges.flatMap(({ rect }) => seen.filter((item): item is Word =>
      item.kind === 'text' && middle(item.rect) >= rect.x && middle(item.rect) <= rect.x + rect.width &&
      item.rect.y + item.rect.height / HALVES >= rect.y && item.rect.y + item.rect.height / HALVES <= foot(rect)));
    return { tool, badges: badges.length, values: figures.map((item) => item.text), labels: labels(figures) };
  });
}

function toolRide(window: string, scale: number, bought: boolean): Core {
  const account = emptyKept();
  const extra = Object.entries(views.unlocks.singles.bySingle).filter(([, row]) => row.chargeSetting === 'extra_reroll_charges');
  expect(extra).toHaveLength(1);
  const core = makeCore(window, undefined, undefined, bought ? { ...account, purchases: [extra[0]![0]] } : account);
  core.setTextSize(pctOf(scale));
  expect(core.store.textSizePct()).toBe(pctOf(scale));
  return core;
}

function warmTools(core: Core) {
  core.act('menu.title.ride');
  stepTo(core, 'hud');
  const file = fileOf(core, HAND_STANDARD.id, HAND_STANDARD.moment)!;
  const before = JSON.stringify(file);
  const charges = { ...core.state()!.charges };
  const originals = CHARGED.map((tool) => {
    const button = file.elements.find((el) => el.name === `tool ${tool}`)!;
    return words(toolKey(tool), button.vars);
  });
  const ahead = handAheadFile(file, core.ui(), (moment) => fileOf(core, LESSON_SCREENS[0], moment), core.state()!.charges);
  const laid = compose(ahead, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut });
  expect(JSON.stringify(file)).toBe(before);
  expect(core.state()!.charges).toEqual(charges);
  return { laid, charges, originals };
}

describe('first-hand tool lettering laid ahead', () => {
  const [normal] = textScales();
  const cases = [
    ...textScales().map((scale) => ({ window: 'ipad', scale, bought: false })),
    { window: 'ipad', scale: normal!, bought: true },
    { window: 'wide', scale: normal!, bought: false },
    { window: 'phoneUpright', scale: normal!, bought: false },
  ];
  for (const { window, scale, bought } of cases) {
    it(`${window} ${pctOf(scale)}% ${bought ? 'extra' : 'base'}: warm the exact round-tool labels`, { timeout: RIDES_REAL_LOOP_MS }, () => {
      const { laid, charges, originals } = warmTools(toolRide(window, scale, bought));
      const live = toolRide(window, scale, bought);
      toHand(live);
      expect(live.state()!.charges).toEqual(charges);
      expect(charges.reroll).toBe(settingNumber('starting_rerolls') + (bought ? settingNumber('extra_reroll_charges') : 0));
      const visible = counts(composed(live));
      for (const row of visible) {
        expect(row.badges, row.tool).toBe(1);
        expect(row.values, row.tool).toEqual([String(charges[row.tool])]);
        expect(row.labels, row.tool).toHaveLength(1);
      }
      const obsolete = wordsOf(laid).filter((item) => originals.includes(item.text)).map((item) => item.text);
      expect({ counts: counts(laid), obsolete }, 'round-tool cache labels').toEqual({ counts: visible, obsolete: [] });
    });
  }

  it('sideways keeps its carried tool words and has no round count badges', () => {
    const { laid, originals } = warmTools(toolRide('phoneSideways', normal!, false));
    expect(wordsOf(laid).filter((item) => originals.includes(item.text)).map((item) => item.text).sort()).toEqual([...originals].sort());
    expect(laid.items.filter((item) => partOf(item) === 'badge.count')).toHaveLength(0);
  });
});

// A card's quick-pick cap is not a tool's. Keep each occurrence under its own control, even for equal words.
function toolCaps(screen: Composed) {
  const inside = (item: Item, box: Item['rect']) => {
    const y = item.rect.y + item.rect.height / HALVES;
    return middle(item.rect) >= box.x && middle(item.rect) <= box.x + box.width && y >= box.y && y <= foot(box);
  };
  const seen = screen.items.filter(({ alpha, rect }) => alpha > 0 && rect.width > 0 && rect.height > 0);
  return [...CHARGED, 'skip'].map((tool) => {
    const controls = screen.controls.filter(({ id }) => id === `run.card.tool_${tool}`);
    expect(controls, tool).toHaveLength(1);
    const caps = seen.filter((item) => (partOf(item) === 'key.square' || partOf(item) === 'key.wide') && inside(item, controls[0]!.drawn));
    const letters = caps.flatMap((cap) => seen.filter((item): item is Word => item.kind === 'text' && inside(item, cap.rect)));
    return { tool, caps: caps.length, text: letters.map((item) => item.text), sizes: letters.map((item) => item.sizePx), labels: labels(letters) };
  });
}

function checkCaps(window: string, scale: number, expected: readonly (string | null)[], keys?: RunUiFacts['toolKeys']) {
  const warm = toolRide(window, scale, false);
  warm.act('menu.title.ride');
  stepTo(warm, 'hud');
  const file = fileOf(warm, HAND_STANDARD.id, HAND_STANDARD.moment)!;
  const ui: RunUiFacts = keys === undefined ? warm.ui() : { ...warm.ui(), toolKeys: keys };
  const charges = warm.state()!.charges;
  const before = structuredClone({ file, charges, keys: ui.toolKeys });
  const ahead = handAheadFile(file, ui, (moment) => fileOf(warm, LESSON_SCREENS[0], moment), charges);
  const draw = (core: Core, layout: LayoutFile) => compose(layout, core.layout(), {
    overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut,
  });
  const made = toolCaps(draw(warm, ahead));
  expect({ file, charges, keys: ui.toolKeys }).toEqual(before);

  // Only the oracle opens a hand, on another ride and after the warm labels have been read.
  const live = toolRide(window, scale, false);
  toHand(live);
  const shown = toolCaps(keys === undefined ? composed(live) : draw(live, bound(
    HAND_STANDARD.id, fileOf(live, HAND_STANDARD.id, HAND_STANDARD.moment)!, live.state(),
    { ...live.ui(), toolKeys: keys } as RunUiFacts, true, () => null, live.view(),
  )));
  const size = handInputs.tools.figure_pt * unitsPerPt(file.shape) * live.layout().pxPerUnit;
  expect(shown.map((row) => row.text)).toEqual(expected.map((key) => key === null ? [] : [key]));
  for (const row of shown) {
    expect(row.caps, row.tool).toBe(row.text.length);
    expect(row.sizes, row.tool).toEqual(row.text.map(() => size));
  }
  expect(made, 'tool caps laid ahead by occurrence').toEqual(shown);
}

describe('first-hand tool cap lettering laid ahead', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} ${pctOf(scale)}%: exact tool cap labels`, { timeout: RIDES_REAL_LOOP_MS }, () => {
      checkCaps(window, scale, window === 'wide' ? ['R', 'H', 'B', 'S'] : [null, null, null, null]);
    });
  }

  it('wide: first bound slot, missing row, unbound tool and remapped Skip', { timeout: RIDES_REAL_LOOP_MS }, () => {
    checkCaps('wide', textScales()[0]!, ['PageUp', 'H', null, 'PageDown'], {
      reroll: ['PageUp', 'R'], banish: [null, null], skip: [null, 'PageDown'],
    });
  });
});

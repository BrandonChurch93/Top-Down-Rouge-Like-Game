// The wallet's gold on four binders that did not size its pill, and the ground a dim layer stands on (the
// mapper's row O69, the app builder's: "G2's asks 1, 2, 4 and the prober's (a `line` piece not drawn; a `free`
// box and a pill not sized to their words; no live open of a menu screen from outside; a `dim` with its own box
// laid over the whole window)"; tests alone by the app builder's yes of Dec 10, 2026, 7:00 AM MT; the `bind`
// line of the four binders lent by the third screens' helper, 7:07 AM MT).
// Of the four asks, two are met and held elsewhere (the line: tests/ui/lines.test.ts; the live open:
// tests/app/road.test.ts). The two that are left are held here.
//
// THE PILL (LEAD-RULINGS.md LR363: rows and text never shrink; game-plan/GAME-PLAN-text.md l.34: "never smaller
// type"; the lead's ruling of Dec 5, 2026, 3:38 PM MT, by tests/ui/binders/wallet-room.test.ts): the wallet's
// pill is as wide as the gold it shows on the ten binders that call `walleted` (src/ui/binders/g2/wallet.ts),
// held by that test. FOUR more binders lay the gold a view hands them in the file's pill: the Abandon prompt,
// the Resume panel, the Armoury and the Bestiary. They moved no box: a wallet of more digits than its file's
// sample (five or more, by this test's first ride) was wider than its room, and the painter drew it smaller
// (src/ui/paint.ts, `fit`).
// CURED for two, and held: the Abandon prompt and the Resume panel call `walleted`. A wallet of one digit up to
// the digits of the most a wallet keeps (the data's `wallet_gold_max`) is drawn at the size of its row in every
// carried file, the pill's right edge where the file has it (the pick of wallet.ts), and the grown pill meets
// no word and no control it did not meet as composed, but in the one place wallet-room holds as owed for the
// ten: Main's lettering on the sideways phone (the stand-in of a painting owed; the row waits on Main's
// painting). The header's title on the upright phone is held with the rest (the keeper's row O3360, the lead's
// kp90 of Dec 12, 2026: ruling 62 drawn for the upright phone alone, the pill on a line of its own under the
// header where the title and the pill do not hold one line). OWED, one expected fail: it meets nothing at all.
// OWED for two until the cure of Dec 10, 2026 (src/ui/codex-head.ts; the two tests turned with it, see the
// foot of this file), each then an expected fail: the Armoury and the Bestiary. MEASURED
// with the same wrap laid on them and taken off again (Dec 10, 2026, in no head): the gold is then drawn at its
// size, and the pill grown to the left stands on the tab ACHIEVEMENTS from five digits, on the computer and on
// the sideways phone. Where the pill or the tabs go is a pick of their owner's, not made here.
// The sum is wallet-room's own (the room the painter fits the words in: the pill less its padding, its coin and
// the gap, src/ui/beside.ts `wordsRoom`), and the file's own sample is held by it first, so the sum is the
// page's. Not ridden here: the Achievements and the save's notices, whose `bind` takes no view and lays the
// lists' fixture alone; a file of the Armoury or of the Bestiary where the binder lays the fixture's gold and
// not the view's is counted and not ridden.
//
// THE DIM (research/round7/compose/SCHEMA.md l.87: "black at 60% over everything drawn before it, inside the
// box"; game-plan/rulings/LR515.md (e) by P2C-170 (b), as src/ui/compose.ts quotes it: "A ground is a top-level
// piece marked `bleed` or `dim` that covers the whole design window"). The composer lays every dim layer over
// the whole window (src/ui/compose.ts, the layer's rect is the window's), which is the record's for a ground
// and not for a layer with a smaller box of its own. Held here: no carried file holds the second kind; every
// `dim` is a top-level piece whose box is the whole window its family is composed in (the reference window of
// src/ui/window-rule.ts, `referenceSize`, from its corner). The day a smaller one is carried this names it, and
// the composer's answer to it is owed then.
// No number of the game is typed: the amounts are the test's own digits, the widest of the face, and the
// wallet's most is read by name.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { iconWidth, wordsRoom } from '../../../src/ui/beside';
import { count, each } from '../../../src/ui/bind';
import type { Binder } from '../../../src/ui/bind';
import * as abandon from '../../../src/ui/binders/abandon_confirm';
import * as armoury from '../../../src/ui/binders/codex_armoury';
import * as bestiary from '../../../src/ui/binders/codex_bestiary';
import { isWallet } from '../../../src/ui/binders/g2/wallet';
import * as resume from '../../../src/ui/binders/resume_panel';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineMeasure, over, widths, wordWidth } from '../../../src/ui/own-words';
import { referenceSize } from '../../../src/ui/window-rule';
import { everyElement, layoutsOf, screenFolders } from '../fit/walk';
import { FAMILIES, carried, composedOf, contextOf } from './g2-kit';

type Word = Extract<Item, { kind: 'text' }>;
const DIGITS = '0123456789';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/** The most a wallet keeps (src/app/save/numbers.ts reads it by this name). */
const MOST = settingNumber('wallet_gold_max');

/** The four binders, each with the view its lists' fixture makes for a file, the wallet the test's own. */
const LAY = {
  abandon_confirm: { bind: abandon.bind, view: (elements: LayoutElement[], wallet: number): unknown => ({ ...abandon.shownView(abandon.roadOf(elements)), wallet }) },
  resume_panel: { bind: resume.bind, view: (_: LayoutElement[], wallet: number): unknown => ({ ...resume.shownView(), wallet }) },
  codex_armoury: { bind: armoury.bind, view: (_: LayoutElement[], wallet: number): unknown => ({ ...armoury.shownView(), wallet }) },
  codex_bestiary: { bind: bestiary.bind, view: (_: LayoutElement[], wallet: number): unknown => ({ ...bestiary.shownView(), wallet }) },
} as const satisfies Record<string, { bind: Binder; view: (elements: LayoutElement[], wallet: number) => unknown }>;
type Screen = keyof typeof LAY;
const SCREENS = Object.keys(LAY) as Screen[];

const hook = { iconWidth: (piece: Parameters<typeof iconWidth>[1], h: number): number => iconWidth(COMMITTED, piece, h) };
const walletsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => isWallet(el) && el.size !== undefined && el.hidden !== true);
/** The composed words of the wallets: the gold `said` beside its coin. */
const wordsOf = (file: LayoutFile, elements: LayoutElement[], said: string): Word[] =>
  composedOf(file, elements, hook).items.filter((item): item is Word => item.kind === 'text' && item.text === said && item.icon !== undefined);
/** The room the painter fits a composed word in, and the word's width at its own size. */
function fitOf(item: Word, style: string | undefined): { room: number; need: number } {
  const room = item.icon === undefined ? item.rect : wordsRoom(item.rect, { width: iconWidth(COMMITTED, item.icon.piece, item.icon.h), height: item.icon.h, gap: item.icon.gap, side: item.icon.side });
  return { room: room.width, need: lineMeasure(style)!(item.text, item.sizePx) };
}

interface Placed { el: LayoutElement; box: [number, number, number, number]; ground: boolean }
/** Every element in sight with its box on the screen; `ground`: it stands on the screen's ground (a bleed), the stand-in of a painting owed. As tests/ui/binders/wallet-room.test.ts reads it. */
function placed(elements: LayoutElement[], left = 0, top = 0, ground = false, out: Placed[] = []): Placed[] {
  for (const el of elements) {
    if (el.hidden === true || el.box === undefined) continue;
    const box: Placed['box'] = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
    out.push({ el, box, ground });
    placed(el.children ?? [], box[X], box[Y], ground || (el as { bleed?: boolean }).bleed === true, out);
  }
  return out;
}
const lapping = (a: Placed['box'], b: Placed['box']): boolean => a[X] < b[X] + b[W] - NEAR && b[X] < a[X] + a[W] - NEAR && a[Y] < b[Y] + b[H] - NEAR && b[Y] < a[Y] + a[H] - NEAR;
/** A word of the screen or a thing pressed: what a pill must not stand on. */
const told = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined || el.role !== undefined;
/** The words and controls a wallet's pill meets, by their names. */
function met(elements: LayoutElement[]): { pill: string; on: string }[] {
  const all = placed(elements);
  const out: { pill: string; on: string }[] = [];
  for (const pill of all.filter((p) => isWallet(p.el))) for (const other of all) {
    if (other.ground || isWallet(other.el) || !told(other.el) || !lapping(pill.box, other.box)) continue;
    // What holds the pill is no neighbour of it.
    if (other.box[X] <= pill.box[X] + NEAR && other.box[X] + other.box[W] >= pill.box[X] + pill.box[W] - NEAR && other.box[Y] <= pill.box[Y] + NEAR && other.box[Y] + other.box[H] >= pill.box[Y] + pill.box[H] - NEAR) continue;
    out.push({ pill: pill.el.name, on: other.el.name });
  }
  return out;
}
/** A word or a control a grown pill meets that it did not meet as composed. */
interface Meet { at: string; family: string; on: string; digits: number }

/** What one binder's files show: the files with a wallet, the samples wider than their room, the wallets composed with the test's gold, those wider than their room, the files where the binder laid another gold than the one handed, and the families ridden. */
interface Seen { files: number; samples: number; sampleNarrow: string[]; held: number; narrow: string[]; byDigits: Record<number, number>; other: number; families: Set<string>; moved: string[]; meets: Meet[] }
const seen: Partial<Record<Screen, Seen>> = {};
/** Every carried file of a binder's screen, bound with a wallet of each count of digits: read once a binder. */
function walk(screen: Screen): Seen {
  const done = seen[screen];
  if (done !== undefined) return done;
  const { bind, view } = LAY[screen];
  const digitsMost = String(MOST).length;
  const out: Seen = { files: 0, samples: 0, sampleNarrow: [], held: 0, narrow: [], byDigits: {}, other: 0, families: new Set(), moved: [], meets: [] };
  for (const of of carried(screen)) {
    const file = of.file;
    const sample = walletsOf(file.elements);
    if (sample.length === 0) continue;
    out.files += 1;
    // The file's own sample, by the same sum: the page draws it whole.
    for (const item of wordsOf(file, file.elements, sample[0]!.text!)) {
      out.samples += 1;
      const { room, need } = fitOf(item, sample[0]!.style);
      if (over(need, room)) out.sampleNarrow.push(`${screen}/${of.name}: the sample ${item.text}`);
    }
    const before = met(file.elements);
    // The widest digit of the wallet's face at this file's size: the wallet of each count of digits is made of it.
    const wide = [...DIGITS].sort((a, b) => wordWidth(sample[0]!, file, b)! - wordWidth(sample[0]!, file, a)!)[0]!;
    let handed = true;
    for (let digits = 1; digits <= digitsMost && handed; digits++) {
      const gold = Math.min(MOST, Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits)));
      const elements = structuredClone(file.elements);
      bind(elements, contextOf(screen, of, elements, view(file.elements, gold)));
      // A file whose binder lays the lists' fixture and not the view handed (a moment the view does not reach) is counted and not ridden.
      const laid = walletsOf(elements);
      if (laid.some((pill) => pill.text !== count(gold))) { out.other += 1; handed = false; continue; }
      const at = `${screen}/${of.name}: ${count(gold)}`;
      laid.forEach((pill, i) => {
        const was = sample[i]!.box!;
        if (Math.abs(pill.box![X]! + pill.box![W]! - was[X]! - was[W]!) > NEAR) out.moved.push(`${at}: the right edge at ${pill.box![X]! + pill.box![W]!}, composed at ${was[X]! + was[W]!}`);
      });
      for (const pair of met(elements)) if (!before.some((b) => b.pill === pair.pill && b.on === pair.on)) out.meets.push({ at: `${at}: ${pair.pill} on ${pair.on}`, family: of.family, on: pair.on, digits });
      for (const item of wordsOf(file, elements, count(gold))) {
        out.held += 1;
        out.families.add(of.family);
        const { room, need } = fitOf(item, sample[0]!.style);
        if (over(need, room)) { out.narrow.push(`${screen}/${of.name}: ${count(gold)}: ${need.toFixed(1)} px of words in ${room.toFixed(1)} px (${(room / need).toFixed(2)} of its size)`); out.byDigits[digits] = (out.byDigits[digits] ?? 0) + 1; }
      }
    }
  }
  seen[screen] = out;
  return out;
}

/** The binders cured here (their `bind` wrapped in `walleted`), and those whose cure is their owner's pick. */
const CURED = ['abandon_confirm', 'resume_panel'] as const satisfies readonly Screen[];
/** The one place where a grown pill meets what stands beside it, as wallet-room holds it for the ten (OWED: the head of this file). */
const OWED: readonly { family: (typeof FAMILIES)[number]; on: string }[] = [
  { family: FAMILIES.find((family) => family.startsWith('sideways'))!, on: 'lettering word' },
];
const owed = (meet: Meet): boolean => OWED.some((o) => o.family === meet.family && o.on === meet.on);

describe('the wallet on the Abandon prompt, the Resume panel, the Armoury and the Bestiary (O69)', () => {
  beforeAll(async () => { await widths(); });

  it('each of the four lays the gold it is handed in files of the four families, and each file\'s own sample is drawn at the size of its row by the sum held here', () => {
    for (const screen of SCREENS) {
      const { files, samples, sampleNarrow, held, narrow, byDigits, other, families } = walk(screen);
      console.log(`wallets of ${screen}: ${files} files, ${samples} samples composed, ${sampleNarrow.length} of them narrower than their words; ${other} files where the binder lays another gold than the one handed; ${held} wallets composed with the gold handed, ${narrow.length} narrower than their words${narrow.length > 0 ? ` (by digits: ${Object.entries(byDigits).map(([k, n]) => `${k}: ${n}`).join(', ')}); the first: ${narrow[0]!}` : ''}`);
      expect(files, screen).toBeGreaterThan(0);
      expect(samples, screen).toBeGreaterThanOrEqual(files);
      expect(sampleNarrow, screen).toEqual([]);
      expect(held, screen).toBeGreaterThan(0);
      expect([...families].sort(), screen).toEqual([...FAMILIES].sort());
    }
  });
  it('the Abandon prompt draws a wallet of one digit up to the most a wallet keeps at the size of its row, and the pill\'s right edge stands where the file has it', () => {
    const { narrow, moved } = walk('abandon_confirm');
    expect(moved).toEqual([]);
    expect(narrow).toEqual([]);
  });
  it('the Resume panel draws a wallet of one digit up to the most a wallet keeps at the size of its row, and the pill\'s right edge stands where the file has it', () => {
    const { narrow, moved } = walk('resume_panel');
    expect(moved).toEqual([]);
    expect(narrow).toEqual([]);
  });
  it('on the Abandon prompt and the Resume panel the grown pill meets no word and no control it did not meet as composed, but for Main\'s lettering on the sideways phone', () => {
    const meets = CURED.flatMap((screen) => walk(screen).meets);
    const [known, other] = [meets.filter(owed), meets.filter((meet) => !owed(meet))];
    const least: Record<string, number> = {};
    for (const meet of known) { const k = `${meet.at.split('/')[0]} ${meet.family} ${meet.on}`; least[k] = Math.min(least[k] ?? meet.digits, meet.digits); }
    console.log(`wallets of the Abandon prompt and the Resume panel: ${meets.length} meet a word or a control: ${known.length} in the one place owed (the fewest digits: ${Object.entries(least).map(([k, n]) => `${k}: ${n}`).join(', ')}), ${other.length} elsewhere${other.length > 0 ? `; the first: ${other.slice(0, 4).map((meet) => meet.at).join(' | ')}` : ''}`);
    expect(other.map((meet) => meet.at)).toEqual([]);
  });
  // OWED (the head of this file): the day the place is cured this turns, and the test above takes its place.
  it.fails('OWED: on the Abandon prompt and the Resume panel the grown pill meets no word and no control at all', () => {
    expect(CURED.flatMap((screen) => walk(screen).meets).map((meet) => meet.at)).toEqual([]);
  });
  // TURNED (Dec 10, 2026, with the cure, by the head of this file; the third screens' helper, the binders' owner): the two tabs wear
  // the Codex's head (src/ui/codex-head.ts: the pill as wide as its gold, the tabs giving it room; held whole by codex-head.test.ts).
  it('the Armoury draws a wallet of one digit up to the most a wallet keeps at the size of its row', () => {
    expect(walk('codex_armoury').narrow).toEqual([]);
  });
  it('the Bestiary draws a wallet of one digit up to the most a wallet keeps at the size of its row', () => {
    expect(walk('codex_bestiary').narrow).toEqual([]);
  });
});

describe('the dim layer of the carried files (O69)', () => {
  it('every `dim` is a top-level piece whose box is the whole window its family is composed in, so the layer the composer lays over the whole window is a ground', () => {
    let files = 0, dims = 0;
    const within: string[] = [], smaller: string[] = [];
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      files += 1;
      const window = referenceSize(file.shape);
      for (const { el, who, outer } of everyElement(file)) {
        if (el.dim === undefined || el.dim === false) continue;
        dims += 1;
        if (outer.length > 0) within.push(`${screen}/${name}: ${who}`);
        const box = el.box;
        if (box === undefined || Math.abs(box[X]!) > NEAR || Math.abs(box[Y]!) > NEAR || Math.abs(box[W]! - window.width) > NEAR || Math.abs(box[H]! - window.height) > NEAR) smaller.push(`${screen}/${name}: ${who}: ${JSON.stringify(box)} in a window of ${window.width} by ${window.height}`);
      }
    }
    console.log(`dim layers: ${files} carried files, ${dims} pieces marked \`dim\`; ${within.length} inside another piece, ${smaller.length} with another box than the family's window${smaller.length > 0 ? `; the first: ${smaller[0]!}` : ''}`);
    expect(dims).toBeGreaterThan(0);
    expect(within).toEqual([]);
    expect(smaller).toEqual([]);
  });
});

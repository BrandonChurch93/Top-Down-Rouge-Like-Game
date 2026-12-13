// THE PILL'S OWN LINE ON THE UPRIGHT PHONE (the keeper's row O3360; the lead's kp90 of Dec 12, 2026: "RULING 62
// IS DRAWN for the upright phone alone ...: where the title and the wallets pill do not hold one line, the pill
// takes a line of its own under the header"; research/round7/compose/look/upgrades/RULES.md l.103, ruling 62).
// tests/ui/binders/wallet-room.test.ts and wallet-room-others.test.ts hold that a grown pill meets no word and
// no control of the header. This file holds WHERE the pill then stands and what the view under it gives, on the
// wallet's own hand (src/ui/binders/g2/wallet.ts, `walletRoom`) laid on every carried file that shows a wallet,
// with a wallet of one digit up to the digits of the most a wallet keeps, against the file as composed:
//   the pill that left the title's line stands under everything of that line and on nothing of the view or of
//     a prompt over it, its right edge where the file has it, and its twin above a prompt's dim stands where
//     it does;
//   the title then stands on the header's middle;
//   what stood under the header is where it was (the dock), or lower by one step (the pill's height and the
//     space the view keeps under its header), or lower by it and shorter by it (a list that travels, and a
//     frame that holds one); nothing ends lower than the view did, nothing of a prompt over the view moves, no
//     two pieces meet that did not, and a list that travels still holds its smallest row whole;
//   a pill that stays on the title's line moves nothing but the header's own (the title and the rule under it);
//   on the three other windows nothing moves but the pill.
// No number of the game is typed: the amounts are the test's own digits, the widest of the face, and the
// wallet's most is read by name.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { count, each } from '../../../src/ui/bind';
import { isWallet, walletRoom } from '../../../src/ui/binders/g2/wallet';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths, wordWidth } from '../../../src/ui/own-words';
import { screenFolders } from '../fit/walk';
import { FAMILIES, G2_READS_FILES_MS, carried } from './g2-kit';

const DIGITS = '0123456789';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = number[];
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/** The composed boxes stand on halves of a unit of the layout (src/ui/own-words.ts, HALF). */
const HALF = 2;
/** The header's title and the rule under it, by their names in the carried files. */
const [TITLE, RULE] = ['screen title', 'header rule'] as const;
/** The window whose header holds Back, the title and the wallet on one line. */
const UPRIGHT = FAMILIES.find((family) => family.startsWith('upright'))!;
/** The most a wallet keeps (src/app/save/numbers.ts reads it by this name). */
const MOST = settingNumber('wallet_gold_max');

const foot = (box: Box): number => box[Y]! + box[H]!;
const end = (box: Box): number => box[X]! + box[W]!;
const middle = (box: Box): number => box[X]! + box[W]! / HALF;
const lapsDown = (a: Box, b: Box): boolean => a[Y]! < foot(b) - NEAR && b[Y]! < foot(a) - NEAR;
const meets = (a: Box, b: Box): boolean => a[X]! < end(b) - NEAR && b[X]! < end(a) - NEAR && lapsDown(a, b);
const same = (a: Box | undefined, b: Box | undefined): boolean => (a === undefined || b === undefined ? a === b : a.every((n, i) => Math.abs(n - b[i]!) < NEAR));
const inSight = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true;
const isDim = (el: LayoutElement): boolean => el.dim !== undefined && el.dim !== false;
const isGround = (el: LayoutElement): boolean => (el as { bleed?: boolean }).bleed === true || isDim(el);
const walletsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => isWallet(el) && el.size !== undefined && el.hidden !== true);
/** Every box of a list of elements, the children's after their holder's. */
const boxesOf = (elements: LayoutElement[]): (Box | undefined)[] => [...each(elements)].map((el) => el.box);

interface Seen { files: number; laid: number; taken: Record<string, number>; least: Record<string, number>; kept: number; faults: string[]; others: string[] }
let seen: Seen | null = null;
/** Every carried file with a wallet in sight, the hand laid on it for a wallet of each count of digits: read once. */
function walk(): Seen {
  if (seen !== null) return seen;
  const out: Seen = { files: 0, laid: 0, taken: {}, least: {}, kept: 0, faults: [], others: [] };
  const digitsMost = String(MOST).length;
  for (const screen of screenFolders()) for (const of of carried(screen)) {
    const file = of.file;
    const sample = walletsOf(file.elements);
    if (sample.length === 0) continue;
    out.files += 1;
    const wide = [...DIGITS].sort((a, b) => wordWidth(sample[0]!, file, b)! - wordWidth(sample[0]!, file, a)!)[0]!;
    for (let digits = 1; digits <= digitsMost; digits++) {
      const gold = Math.min(MOST, Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits)));
      const at = `${screen}/${of.name}: ${count(gold)}`;
      const elements = structuredClone(file.elements);
      const fit = walletRoom(elements, file);
      for (const pill of walletsOf(elements)) pill.text = count(gold);
      fit();
      out.laid += 1;
      const [was, now] = [[...each(file.elements)], [...each(elements)]];
      const pills = now.flatMap((el, i) => (isWallet(el) && inSight(el) && el.size !== undefined ? [{ el, was: was[i]!.box! }] : []));
      const fault = (what: string): void => { out.faults.push(`${at}: ${what}`); };
      for (const pill of pills) if (Math.abs(end(pill.el.box!) - end(pill.was)) > NEAR) fault(`the pill's right edge at ${end(pill.el.box!)}, composed at ${end(pill.was)}`);
      const down = pills.filter((pill) => Math.abs(pill.el.box![Y]! - pill.was[Y]!) > NEAR);
      // The header's own: the pills, the title and the rule under it with its parts.
      const own = new Set(now.filter((el) => isWallet(el) || el.name === TITLE || el.name === RULE).flatMap((el) => [el, ...each(el.children ?? [])]));
      if (of.family !== UPRIGHT) {
        now.forEach((el, i) => { if (!isWallet(el) && !same(el.box, was[i]!.box)) out.others.push(`${at}: "${el.name}" moved`); });
        if (down.length > 0) out.others.push(`${at}: the pill left its line`);
        continue;
      }
      if (down.length === 0) {
        out.kept += 1;
        now.forEach((el, i) => { if (!own.has(el) && !same(el.box, was[i]!.box)) fault(`the pill holds the title's line and "${el.name}" moved`); });
        continue;
      }
      const key = `${screen}${of.size}`;
      out.taken[key] = (out.taken[key] ?? 0) + 1;
      out.least[key] = Math.min(out.least[key] ?? digits, digits);
      // The pill's list as composed and as laid, piece by piece; a prompt's dim and what is laid after it stand over the view.
      const first = down[0]!;
      const list = elements.includes(first.el) ? elements : null;
      if (list === null) { fault('the pill that left its line is no piece of the view itself'); continue; }
      const composed = file.elements;
      const dimAt = composed.findIndex(isDim);
      const pair = composed.map((el, i) => ({ was: el, now: list[i]!, over: dimAt >= 0 && i >= dimAt }));
      for (const pill of down) if (Math.abs(pill.el.box![Y]! - first.el.box![Y]!) > NEAR) fault('a twin of the pill stands on another line than the pill');
      // The title's line as composed: what laps the pill's line, the ground apart.
      const line = pair.filter((p) => !p.over && inSight(p.was) && !isGround(p.was) && !isWallet(p.was) && lapsDown(p.was.box!, first.was));
      const lineFoot = Math.max(...line.map((p) => foot(p.was.box!)));
      const [left, right] = [Math.min(...line.map((p) => p.was.box![X]!)), Math.max(end(first.was), ...line.map((p) => end(p.was.box!)))];
      if (first.el.box![Y]! < lineFoot - NEAR) fault(`the pill begins at ${first.el.box![Y]!}, over the foot of the title's line at ${lineFoot}`);
      for (const p of line) if (!own.has(p.now) && !same(p.now.box, p.was.box)) fault(`"${p.now.name}" of the title's line moved`);
      const title = line.find((p) => p.was.name === TITLE);
      if (title === undefined) fault('no title stands on the line the pill left');
      else if (Math.abs(middle(title.now.box!) - (left + right) / HALF) > 1 / HALF + NEAR) fault(`the title's middle at ${middle(title.now.box!)}, the header's at ${(left + right) / HALF}`);
      // The view under the header.
      const body = pair.filter((p) => !p.over && inSight(p.was) && !isGround(p.was) && !isWallet(p.was) && p.was.box![Y]! >= lineFoot - NEAR);
      const gap = Math.min(...body.map((p) => p.was.box![Y]!)) - lineFoot;
      const step = first.el.box![H]! + gap;
      if (Math.abs(first.el.box![Y]! - lineFoot - gap) > NEAR) fault(`the pill begins at ${first.el.box![Y]!}, the view's space under its header ends at ${lineFoot + gap}`);
      const lowest = Math.max(...body.map((p) => foot(p.was.box!)));
      let gave = 0;
      for (const p of body) {
        const [a, b] = [p.was.box!, p.now.box!];
        const stays = same(a, b);
        const lower = same([a[X]!, a[Y]! + step, a[W]!, a[H]!], b);
        const shorter = same([a[X]!, a[Y]! + step, a[W]!, a[H]! - step], b);
        if (!stays && !lower && !shorter) fault(`"${p.now.name}" stands at ${b.join(' ')}, composed at ${a.join(' ')}, the step ${step}`);
        if (shorter) gave += 1;
        if (foot(b) > lowest + NEAR) fault(`"${p.now.name}" ends at ${foot(b)}, lower than the view did at ${lowest}`);
        if (meets(b, first.el.box!)) fault(`the pill stands on "${p.now.name}"`);
        if (p.now.clip === 'y') {
          const rows = (p.now.children ?? []).filter(inSight).map((row) => row.box![H]!);
          if (rows.length > 0 && b[H]! < Math.min(...rows) - NEAR) fault(`the list "${p.now.name}" is ${b[H]!} tall, its smallest row ${Math.min(...rows)}`);
        }
        // What is laid inside a piece is where it was in it.
        const [inWas, inNow] = [boxesOf(p.was.children ?? []), boxesOf(p.now.children ?? [])];
        if (inWas.some((box, i) => !same(box, inNow[i]))) fault(`a piece laid in "${p.now.name}" moved in it`);
      }
      if (gave === 0) fault('no piece of the view is shorter for the pill\'s line');
      for (const [i, p] of body.entries()) for (const q of body.slice(0, i)) if (!meets(p.was.box!, q.was.box!) && meets(p.now.box!, q.now.box!)) fault(`"${p.now.name}" meets "${q.now.name}"`);
      for (const p of pair) if (p.over && !isWallet(p.now) && !same(p.now.box, p.was.box)) fault(`"${p.now.name}" of the prompt over the view moved`);
      // The pill and its twin stand on no piece of the view or of a prompt over it that they did not stand on as composed.
      for (const pill of down) for (const p of pair) if (inSight(p.now) && !isGround(p.now) && !isWallet(p.now) && meets(p.now.box!, pill.el.box!) && !meets(p.was.box!, pill.was)) fault(`"${pill.el.name}" stands on "${p.now.name}"`);
    }
  }
  seen = out;
  return out;
}

describe('the wallet\'s pill on a line of its own under the header (O3360)', () => {
  beforeAll(async () => { await widths(); });

  it('on the upright phone a pill that leaves the title\'s line stands under it on nothing of the view, the title on the header\'s middle, and the view under the header gives the line: a step lower, the list shorter, the dock where it was, nothing lower than the view ended', () => {
    const { files, laid, taken, least, kept, faults } = walk();
    const sum = Object.values(taken).reduce((a, b) => a + b, 0);
    console.log(`the pill's own line: ${files} files with a wallet, ${laid} wallets laid; on the upright phone ${sum} take a line of their own (by screen and Text size, from the fewest digits: ${Object.keys(taken).sort().map((k) => `${k}: ${taken[k]} from ${least[k]}`).join(', ')}), ${kept} hold the title's line; ${faults.length} faults${faults.length > 0 ? `; the first: ${faults.slice(0, 6).join(' | ')}` : ''}`);
    expect(files).toBeGreaterThan(0);
    expect(sum).toBeGreaterThan(0);
    expect(kept).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, G2_READS_FILES_MS);

  it('on the computer, the iPad and the sideways phone the hand moves nothing but the pill, and no pill leaves its line', () => {
    const { others } = walk();
    expect(others).toEqual([]);
  }, G2_READS_FILES_MS);
});

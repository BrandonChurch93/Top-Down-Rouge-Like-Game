// THE COUNTED WORK OF A HAND'S FIRST PAINT (the lead's row of Dec 5, 2026, 10:05 PM MT: "a test of COUNTED
// WORK for the first paint of a hand (textures made, texts laid, draws), red first on todays hand, that the new
// hand must pass"; his mail of 10:14 PM MT: "a check that rides the built page to the first hand and counts;
// its judging held by a vitest test on made numbers; todays row as it.fails OWED: YOUR PICK STANDS").
// The check (tests/doorways/hand-paint-check.mjs) rides the built page; this file holds the count it lays
// under the page and the judging (tests/doorways/hand-paint.mjs) on made numbers, and judges the row of the
// tree (tests/doorways/hand-paint.row.json, written by the check's --write). The made numbers of this file are
// no number of the game.
// THE THREE OWED ROWS ARE PLAIN (the lead's PR20 of Dec 10, 2026, 1:08 AM MT: "Your offer: YES"). They stood as
// `it.fails` on the hand of Dec 5, 2026 (MEASURED then: 2 to 4 pictures worked out in script, 39 to 45 textures,
// 186 to 218 texts written). The new hand is within every line (the row made again on the merged main, Dec 10,
// 2026: 0, 18 to 20, 63 to 66), so each is held as a plain test: a hand that goes over a line again is red.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { COUNTS, DOOR, DRAWS, HAND, KINDS, LAYS, LINES, ROW_FILE, WORK_SCRIPT, WRITES, judgeWindow, noWork, over, readRow, rowFaults, rowText, workBetween, type HandRow, type HandWindow, type Work } from './hand-paint.mjs';

// The file's own patience: it reads carried files (the lead's rule: none stands on the runner's default).
const OWN_MS = 60_000;

const TWO = 1 + 1;
/** A made work: every count the same made number. */
const made = (n: number): Work => ({ textures: n, laid: { script: n, canvas: n, picture: n, empty: n }, pixels: { script: n, canvas: n, picture: n, empty: n }, draws: n, measured: n, written: n });
/** A made window that is on every line: the opening picture does the most each line lets it. */
const onTheLines = (): HandWindow => {
  const before = { ...noWork(), draws: TWO + 1 };
  const opened = { ...noWork(), textures: LINES.texturesMost, written: LINES.writtenMost, draws: before.draws * LINES.drawsTimes, measured: LINES.writtenMost * TWO };
  opened.laid.canvas = LINES.texturesMost;
  opened.laid.script = LINES.scriptMost;
  return { step: 1, screen: HAND, moment: null, opened, before, after: { ...noWork(), draws: opened.draws } };
};
const rowOf = (windows: Record<string, HandWindow>): HandRow => ({ what: 'made', tree: 'made', windows });
const NAMES: string[] = Object.entries(JSON.parse(readFileSync(resolve(__dirname, '../../config/showcase.json'), 'utf8')).windows as Record<string, unknown>).filter(([, w]) => typeof w === 'object').map(([name]) => name);

describe('the count laid under the page', () => {
  it('counts a texture made, a laying by where its dots come from with its dots, a draw, a text measured and a text written, each once, and makes each as asked', () => {
    const asked: string[] = [];
    class Canvas { width = TWO * TWO; height = TWO; }
    class Picture { width = TWO; height = TWO + 1; }
    class Card {
      createTexture() { asked.push('createTexture'); return 't'; }
      texImage2D(...given: unknown[]) { asked.push(`texImage2D ${given.length}`); }
      texSubImage2D(...given: unknown[]) { asked.push(`texSubImage2D ${given.length}`); }
      drawArrays() { asked.push('drawArrays'); }
      drawElements() { asked.push('drawElements'); return 'e'; }
      drawArraysInstanced() { asked.push('drawArraysInstanced'); }
      drawElementsInstanced() { asked.push('drawElementsInstanced'); }
      drawRangeElements() { asked.push('drawRangeElements'); }
      clear() { asked.push('clear'); }
    }
    class Pen {
      measureText(text: string) { asked.push(`measureText ${text}`); return { width: text.length }; }
      fillText(text: string) { asked.push(`fillText ${text}`); }
      strokeText(text: string) { asked.push(`strokeText ${text}`); }
      fillRect() { asked.push('fillRect'); }
    }
    const window: Record<string, Work> = {};
    const world = { window, WebGL2RenderingContext: Card, CanvasRenderingContext2D: Pen, HTMLCanvasElement: Canvas, ArrayBuffer, Object, JSON, Number };
    runInNewContext(WORK_SCRIPT, { ...world, globalThis: world });
    const work = window[DOOR]!;
    expect(work).toEqual(noWork());
    const card = new Card();
    const pen = new Pen();
    expect(card.createTexture()).toBe('t');
    // The long form: the sides are told before the dots; dots worked out in script, and room alone.
    card.texImage2D(0, 0, 0, TWO * TWO, TWO * TWO, 0, 0, 0, new Uint8Array(TWO));
    card.texImage2D(0, 0, 0, TWO, TWO, 0, 0, 0, null);
    card.texSubImage2D(0, 0, 0, 0, TWO + 1, TWO, 0, 0, new Uint8Array(TWO));
    // The short form: a source that knows its sides; a canvas, and a picture.
    card.texImage2D(0, 0, 0, 0, 0, new Canvas());
    card.texSubImage2D(0, 0, 0, 0, 0, 0, new Picture());
    expect(card.drawElements()).toBe('e');
    card.clear();
    for (const name of DRAWS) (card as unknown as Record<string, () => void>)[name]!();
    expect(pen.measureText('abc')).toEqual({ width: 3 });
    pen.fillText('a');
    pen.strokeText('b');
    pen.fillRect();
    expect(work.textures).toBe(1);
    expect(work.laid).toEqual({ script: TWO, canvas: 1, picture: 1, empty: 1 });
    expect(work.pixels).toEqual({ script: TWO * TWO * TWO * TWO + (TWO + 1) * TWO, canvas: TWO * TWO * TWO, picture: TWO * (TWO + 1), empty: TWO * TWO });
    expect(work.draws).toBe(1 + DRAWS.length);
    expect(work.measured).toBe(1);
    expect(work.written).toBe(WRITES.length);
    // Each was made as asked, and a call that is none of them was made and not counted.
    expect(asked).toContain('clear');
    expect(asked).toContain('fillRect');
    expect(asked.filter((a) => LAYS.some((lay) => a.startsWith(lay))).length).toBe(TWO * TWO + 1);
  }, OWN_MS);

  it('the work between two readings is the later less the earlier, count by count', () => {
    expect(workBetween(made(TWO), made(TWO + TWO + 1))).toEqual(made(TWO + 1));
    expect(workBetween(made(TWO), made(TWO))).toEqual(noWork());
    expect(Object.keys(noWork().laid)).toEqual([...KINDS]);
  }, OWN_MS);
});

describe('the judging of a hand\'s first picture, on made numbers', () => {
  it('a window that does the most each line lets it is over none; the counts judged are told in their order', () => {
    const judged = judgeWindow(onTheLines());
    expect(judged.map((j) => j.count)).toEqual([...COUNTS]);
    expect(judged.filter((j) => j.over)).toEqual([]);
    for (const count of COUNTS) expect(over(rowOf({ a: onTheLines() }), count)).toEqual([]);
  }, OWN_MS);

  it('RED CONTROL: one more than a line lets is over that count alone, and is named by its window', () => {
    const more: [string, (w: HandWindow) => void][] = [
      ['script', (w) => { w.opened.laid.script += 1; }],
      ['textures', (w) => { w.opened.textures += 1; }],
      ['written', (w) => { w.opened.written += 1; }],
      ['draws', (w) => { w.opened.draws += 1; }],
    ];
    expect(more.map(([count]) => count)).toEqual(COUNTS.filter((count) => count !== 'after'));
    for (const [count, add] of more) {
      const window = onTheLines();
      add(window);
      expect(judgeWindow(window).filter((j) => j.over).map((j) => j.count), count).toEqual([count]);
      const faults = over(rowOf({ good: onTheLines(), bad: window }), count);
      expect(faults.length, count).toBe(1);
      expect(faults[0]).toContain('bad');
      for (const other of COUNTS.filter((c) => c !== count)) expect(over(rowOf({ good: onTheLines(), bad: window }), other), `${count} beside ${other}`).toEqual([]);
    }
  }, OWN_MS);

  it('RED CONTROL: a texture made, a laying of any kind or a text written in the picture after the opening one is over; a draw and a text measured there are not', () => {
    const adds: ((w: Work) => void)[] = [(w) => { w.textures += 1; }, (w) => { w.written += 1; }, ...KINDS.map((kind) => (w: Work) => { w.laid[kind] += 1; })];
    for (const add of adds) {
      const window = onTheLines();
      add(window.after);
      expect(judgeWindow(window).filter((j) => j.over).map((j) => j.count)).toEqual(['after']);
    }
    const quiet = onTheLines();
    quiet.after.draws += TWO;
    quiet.after.measured += TWO;
    expect(judgeWindow(quiet).filter((j) => j.over)).toEqual([]);
  }, OWN_MS);

  it('the draws are held to the ride\'s picture before the hand: the same opening is over beside a ride that draws less', () => {
    const window = onTheLines();
    expect(judgeWindow(window).find((j) => j.count === 'draws')!.most).toBe(window.before.draws * LINES.drawsTimes);
    window.before.draws -= 1;
    expect(judgeWindow(window).filter((j) => j.over).map((j) => j.count)).toEqual(['draws']);
  }, OWN_MS);

  it('a row is whole where it holds each window of the rule, each at a hand, with whole counts; what it lacks is named', () => {
    const names = ['a', 'b'];
    expect(rowFaults(rowOf({ a: onTheLines(), b: onTheLines() }), names)).toEqual([]);
    expect(rowFaults(rowOf({ a: onTheLines() }), names)).toEqual(['b: no row']);
    expect(rowFaults(rowOf({ a: onTheLines(), b: onTheLines(), c: onTheLines() }), names).length).toBe(1);
    expect(rowFaults(rowOf({ a: onTheLines(), b: { ...onTheLines(), screen: 'run' } }), names).length).toBe(1);
    expect(rowFaults(rowOf({ a: onTheLines(), b: { ...onTheLines(), step: 0 } }), names).length).toBe(1);
    const half = onTheLines();
    half.opened.written += 1 / TWO;
    expect(rowFaults(rowOf({ a: onTheLines(), b: half }), names)).toEqual(['b: the counts of opened are not whole']);
    expect(rowFaults(null, names).length).toBe(1);
    expect(rowFaults({}, names).length).toBe(1);
  }, OWN_MS);

  it('the lines name where they are from; no line lets less than nothing', () => {
    expect(LINES.where).toContain('BALANCE-feel.md');
    for (const most of [LINES.scriptMost, LINES.texturesMost, LINES.writtenMost, LINES.afterMost]) expect(Number.isInteger(most) && most >= 0).toBe(true);
    expect(LINES.drawsTimes).toBeGreaterThanOrEqual(1);
  }, OWN_MS);
});

describe('the row of the tree: the first hand\'s first picture as the check counted it', () => {
  const row = readRow()!;

  it('is written as the check writes it, holds every window of the window rule and no other, each at its first hand with whole counts', () => {
    expect(readRow()).not.toBeNull();
    expect(readFileSync(resolve(__dirname, '../..', ROW_FILE), 'utf8')).toBe(rowText(row));
    expect(NAMES.length).toBeGreaterThan(0);
    expect(rowFaults(row, NAMES)).toEqual([]);
  }, OWN_MS);

  it('no picture is worked out in script and laid on the card in the picture a hand opens in', () => {
    expect(over(row, 'script')).toEqual([]);
  }, OWN_MS);

  it('the textures made in the picture a hand opens in are within their line', () => {
    expect(over(row, 'textures')).toEqual([]);
  }, OWN_MS);

  it('the texts written on a canvas in the picture a hand opens in are within their line', () => {
    expect(over(row, 'written')).toEqual([]);
  }, OWN_MS);

  it('the picture a hand opens in draws no more than the line\'s times the draws of the ride\'s picture before it', () => {
    expect(over(row, 'draws')).toEqual([]);
  }, OWN_MS);

  it('the picture after the opening one, the hand standing, makes no texture, lays nothing on the card and writes no text', () => {
    expect(over(row, 'after')).toEqual([]);
  }, OWN_MS);
});

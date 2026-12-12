// NO BODY USES THE DANGER COLOUR, MEASURED AT THE FINAL CUT SIZE (the keeper's row O3229; the lead's bod209 (c) of
// Dec 11, 2026: "the Boar Raider's body test as a piece of its own, failing test first: YES").
// THE PLAN: game-plan/GAME-PLAN-settings.md l.121, the body test ("a body pixel is in the window if its CIELAB dE76 is
// under 20 (strictly less) from the default core stroke ... or fill ... A body passes at no more than 0.10% of its body
// pixels in the window"), and l.124, its clause (c): "It is measured when the build cuts its sprites, and recoloured by
// the same script if it is over the line. Both the measure and the recolour are run on the sprite at its final cut
// size: a pass at full size does not carry to game size".
// WHAT IS MEASURED: every frame of a part as the pack holds it, cut from the pack's own sheet by the frame's box in
// pack.json (public/assets/<pack>/), body = alpha over the plan's number, as the game loads it. No record stands
// between: the sheets are read here (pipeline/art/lib/webp.mjs, decodeWebp), so a pack made anew is measured anew.
// WHICH PARTS: a part says it itself, by the word `"dangerTest": true` in its part.json (the sheets builder's pick of
// Dec 12, 2026, 2:08 AM MT: "on a part that can hurt the knight"; the knight's rig and his mount are not measured,
// l.126, point (e)). Every part of any owner that says the word is held here; the parts of this folder's builder that
// can hurt the knight must say it.
// A PART PASSED BY WHOLE (pipeline/art/held.json, "passed"; pipeline/art/pack.mjs l.195, passedOf) is in no pack of
// the game, so there is no cut of it to measure: it is left out here by that list alone, no part's name is written
// in this file for it; a clause holds that no pack carries a frame of it and that none of this builder's parts stands
// on that list, and a clause on made rows that nothing else is left out (the sheets builder's find of Dec 12, 2026,
// 7:09 AM MT: the giants of Lands 2 and 3 say the word and no pack of la2 or la3 is laid; the lead's bod217 (4)).
// THE CURE IS THE PACKER'S (pipeline/art/pack.mjs, the sheets builder's, his mail of the same minute): the recolour
// at the cut. A recolour in a source of 768 px does not hold at the cut (l.124).
// PICKS: (1) a frame is measured as a cut-out of its own, a layer of an elite's body too (`head-`, `nohead-`): it is
// what the packer can measure and recolour at the cut.
// POINT (a), l.122 ("A part that the body's card names as a danger source it holds or throws ... is not counted, and it
// must be there: give its box to the script"): the sheets builder's words of Dec 12, 2026, 2:26 AM MT. A part.json
// names the boxes on the frame's row, `"dangerExclude": [[x0, y0, x1, y1]]`, in the pixels of the frame's own source
// file; the packer carries them into pack.json on that frame's record under the same word, in the frame's own pixels
// after trim and sizing, right and bottom not included. This test leaves out the pixels of those boxes, of the body
// and of the window alike, as the plan's script does (danger_check.py, `counted`), and holds that the pack carries
// no box a part.json did not name. The Crossbowman elite holds the crimson quarrel on his bow (the knight painter's
// RECIPE.md l.41 for the regular: "the only crimson on him"): his rows must name it where it lies on the bow.
// No number of the game is typed: the window, the line and the body's alpha are read out of the plan's own sentence;
// the conversion to CIELAB is the plan's script's (research/round6/tools/danger_check.py, to_lab: sRGB, D65).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The word a part says in its part.json to be measured. */
const WORD = 'dangerTest';
/** The word under which a part.json's row names its boxes, and the pack's record carries them. */
const BOXES = 'dangerExclude';
/** The part of this builder's whose card names a danger source it holds: the quarrel on the bow. */
const HOLDS_ONE = 'body-la1-brigand-crossbowman-elite';

/**
 * The parts of this folder's builder that hold a body that can hurt the knight (the package's folders; body-ice and
 * body-common hold no body). Each must say the word.
 */
const MINE: readonly string[] = [
  'body-la1-boar-raider', 'body-la1-boar-raider-elite',
  'body-la1-gargoyle-hound', 'body-la1-gargoyle-hound-elite',
  'body-la1-ogre-knight', 'body-la1-ogre-knight-elite',
  'body-la1-brigand-crossbowman-elite', 'body-la1-siege-sapper',
];

const PLAN = readFileSync(resolve('game-plan/GAME-PLAN-settings.md'), 'utf8');
const SENTENCE = /body = alpha over (\d+);[^\n]*?CIELAB dE76 is under (\d+(?:\.\d+)?) \(strictly less\) from the default core stroke `#([0-9A-Fa-f]{6})` or fill `#([0-9A-Fa-f]{6})`\. A body passes at no more than (\d+(?:\.\d+)?)% of its body pixels in the window/.exec(PLAN);

type Lab = readonly [number, number, number];
/** sRGB, 8 bits a channel, to CIELAB under D65, as the plan's script converts it. */
function labOf(r: number, g: number, b: number): Lab {
  const lin = (v: number): number => { const c = v / 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const R = lin(r), G = lin(g), B = lin(b);
  const f = (t: number): number => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047);
  const fy = f(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const fz = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
const hexLab = (hex: string): Lab => labOf(parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16));

/** A box in a frame's own pixels: left, top, right, bottom; right and bottom not included. */
type Box = readonly [number, number, number, number];
interface Frame { sheet: number; x: number; y: number; w: number; h: number; dangerExclude?: Box[] }
interface Pack { sheets: { file: string }[]; frames: Record<string, Frame> }
interface Sheet { width: number; height: number; data: Uint8Array }

const packs = new Map<string, Pack>();
const packOf = (name: string): Pack => {
  if (!packs.has(name)) packs.set(name, JSON.parse(readFileSync(resolve(`public/assets/${name}/pack.json`), 'utf8')) as Pack);
  return packs.get(name)!;
};
const sheets = new Map<string, Sheet>();
const sheetOf = (pack: string, n: number): Sheet => {
  const file = `public/assets/${pack}/${packOf(pack).sheets[n]!.file}`;
  if (!sheets.has(file)) sheets.set(file, decodeWebp(readFileSync(resolve(file))) as Sheet);
  return sheets.get(file)!;
};

/** Every part folder of assets-src/ with a part.json, and whether it says the word. */
const PARTS = readdirSync(resolve('assets-src')).filter((d) => existsSync(resolve(`assets-src/${d}/part.json`))).map((d) => {
  const j = JSON.parse(readFileSync(resolve(`assets-src/${d}/part.json`), 'utf8')) as Record<string, unknown>;
  const rows = (Array.isArray(j['frames']) ? j['frames'] : []) as Record<string, unknown>[];
  const boxed = rows.filter((r) => Array.isArray(r[BOXES]) && (r[BOXES] as unknown[]).length > 0).map((r) => String(r['name']));
  return { part: d, pack: String(j['pack']), says: j[WORD] === true, boxed };
});

/** The parts passed by whole (pipeline/art/held.json, "passed"): no pack holds a frame of them. */
const PASSED: readonly string[] = ((JSON.parse(readFileSync(resolve('pipeline/art/held.json'), 'utf8')) as { passed?: { part: string }[] }).passed ?? []).map((r) => r.part);
/** The parts that are measured: one that says the word or is this builder's, unless it is passed by whole. */
const heldOf = <P extends { part: string; says: boolean }>(parts: readonly P[], passed: readonly string[]): P[] => parts.filter((p) => (p.says || MINE.includes(p.part)) && !passed.includes(p.part));
/** This builder's parts that do not say the word. */
const silentOf = (parts: readonly { part: string; says: boolean }[]): string[] => MINE.filter((m) => parts.find((p) => p.part === m)?.says !== true);

describe('the body test at the final cut size (GAME-PLAN-settings.md l.121 to l.124)', () => {
  it('reads the window, the line and the body\'s alpha out of the plan\'s own sentence', () => {
    expect(SENTENCE).not.toBeNull();
  });

  it('every part of this builder\'s that can hurt the knight says the word in its part.json', () => {
    expect(silentOf(PARTS).join(', ')).toBe('');
  });

  it('every frame the pack holds of a part of this builder\'s, and of every part that says the word, is at or under the line', () => {
    const [, alphaOver, window, stroke, fill, line] = SENTENCE!;
    const over = Number(alphaOver), within = Number(window), most = Number(line);
    const danger = [hexLab(stroke!), hexLab(fill!)];
    const held = heldOf(PARTS, PASSED);
    expect(held.length).toBeGreaterThanOrEqual(MINE.length);
    const faults: string[] = [];
    for (const p of held) {
      const frames = Object.entries(packOf(p.pack).frames).filter(([name]) => name.startsWith(`${p.part}/`));
      expect(frames.length, `${p.part}: the pack ${p.pack} holds no frame of it`).toBeGreaterThan(0);
      let bad = 0, worst = 0, worstKey = '';
      for (const [name, f] of frames) {
        const s = sheetOf(p.pack, f.sheet);
        let body = 0, inWindow = 0;
        const out = f.dangerExclude ?? [];
        for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) {
          const i = (y * s.width + x) * 4;
          if (s.data[i + 3]! <= over) continue;
          const fx = x - f.x, fy = y - f.y;
          if (out.some(([x0, y0, x1, y1]) => fx >= x0 && fx < x1 && fy >= y0 && fy < y1)) continue;
          body++;
          const lab = labOf(s.data[i]!, s.data[i + 1]!, s.data[i + 2]!);
          if (danger.some((d) => Math.hypot(lab[0] - d[0], lab[1] - d[1], lab[2] - d[2]) < within)) inWindow++;
        }
        const share = body > 0 ? (100 * inWindow) / body : 0;
        if (share > most) bad++;
        if (share > worst) { worst = share; worstKey = name.slice(p.part.length + 1); }
      }
      if (bad > 0) faults.push(`${p.part}: ${bad} of ${frames.length} frames over ${most} percent, the worst ${worst.toFixed(3)} (${worstKey})`);
    }
    expect(faults.join('\n')).toBe('');
  });

  it('a part passed by whole is not measured because no pack holds a frame of it, and none of this builder\'s is passed', () => {
    expect(MINE.filter((m) => PASSED.includes(m)).join(', ')).toBe('');
    const inPack = PARTS.filter((p) => PASSED.includes(p.part) && existsSync(resolve(`public/assets/${p.pack}/pack.json`))
      && Object.keys(packOf(p.pack).frames).some((n) => n.startsWith(`${p.part}/`))).map((p) => p.part);
    expect(inPack.join(', ')).toBe('');
  });

  it('nothing but the passed list leaves a part out: on made rows a part that is not passed is still measured, and one of this builder\'s that lacks the word still fails', () => {
    const mine = MINE[0]!;
    const made = [{ part: 'a made part that says the word', says: true }, { part: 'a made part passed by', says: true }, { part: 'a made part that says nothing', says: false }, { part: mine, says: false }];
    expect(heldOf(made, ['a made part passed by']).map((p) => p.part)).toEqual(['a made part that says the word', mine]);
    expect(heldOf(made, []).map((p) => p.part)).toEqual(['a made part that says the word', 'a made part passed by', mine]);
    expect(silentOf(made)).toContain(mine);
    expect(silentOf([{ part: mine, says: true }])).not.toContain(mine);
  });

  it('the part that holds a danger source names its box, and the pack carries a box only where a part.json names one', () => {
    const own = PARTS.find((p) => p.part === HOLDS_ONE)!;
    expect(own.boxed.length, `${HOLDS_ONE}: no row of its part.json names a box`).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const p of PARTS) {
      if (!existsSync(resolve(`public/assets/${p.pack}/pack.json`))) continue;
      const frames = packOf(p.pack).frames;
      // a box a row names lies on the body, so it is never wholly outside the trimmed frame: the pack must carry it
      for (const name of p.boxed) if (!((frames[`${p.part}/${name}`]?.dangerExclude?.length ?? 0) > 0)) faults.push(`${p.part}/${name}: part.json names a box and the pack carries none`);
      for (const [name, f] of Object.entries(frames)) {
        if (!name.startsWith(`${p.part}/`) || f.dangerExclude === undefined) continue;
        if (!p.says) faults.push(`${name}: the pack carries a box and the part does not say ${WORD}`);
        if (!p.boxed.includes(name.slice(p.part.length + 1))) faults.push(`${name}: the pack carries a box and part.json names none on that row`);
        for (const [x0, y0, x1, y1] of f.dangerExclude) if (!(x0 >= 0 && y0 >= 0 && x1 <= f.w && y1 <= f.h && x0 < x1 && y0 < y1)) faults.push(`${name}: the box ${x0},${y0},${x1},${y1} does not lie in the frame of ${f.w} by ${f.h}`);
      }
    }
    expect(faults.slice(0, 12).join('\n')).toBe('');
  });

  it('each key the maker\'s own record names with the source on it carries the record\'s box on its row', () => {
    // keys/quarrel.json is the record the part's OWN MAKER keeps of the quarrel (the regular's quarrel.py, run on this
    // folder by the elite's make.py): on each key whether the quarrel is on it, and its box after the maker's mend. The
    // lead's pr143 (3) of Dec 12, 2026: "a part that holds such a crimson carries its box, as the knight writes it for
    // the quarrel". assets-src/body-common/danger-word.py carries that box to the key's row; make.py ends by running
    // it, since it writes the rows anew. This fails where a row lost its box or holds another than the record's.
    const rec = (JSON.parse(readFileSync(resolve(`assets-src/${HOLDS_ONE}/keys/quarrel.json`), 'utf8')) as { keys: Record<string, { quarrel: string; after: { box: number[] | null } }> }).keys;
    const part = JSON.parse(readFileSync(resolve(`assets-src/${HOLDS_ONE}/part.json`), 'utf8')) as { frames: { name: string; dangerExclude?: number[][] }[] };
    const on = Object.keys(rec).filter((k) => rec[k]!.quarrel === 'on');
    expect(on.length).toBeGreaterThan(0);
    const lost = on.filter((k) => JSON.stringify(part.frames.find((f) => f.name === k)?.dangerExclude) !== JSON.stringify([rec[k]!.after.box]));
    expect(lost.join(', ')).toBe('');
    const stray = part.frames.filter((f) => f.dangerExclude !== undefined && !on.some((k) => f.name === k || f.name.endsWith(`-${k}`))).map((f) => f.name);
    expect(stray.join(', ')).toBe('');
  });
});

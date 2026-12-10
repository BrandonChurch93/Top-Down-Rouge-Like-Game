// KIT 122, THE TITLE'S RIDER IS THE KNIGHT PAINTER'S PICTURE (the lead's orders of Dec 9, 2026: kt13, 5:28 PM MT,
// "KIT 122 for art.title.rider ONE sha over KIT 121"; kt16, 7:58 PM MT, "Bind the riders picture as ordered, a
// working picture not approved"; kt17, 8:04 PM MT, "bind his file as it stands, as a working picture not approved").
//
// The ONE row `art.title.rider` takes the picture the knight painter made for the Title (assets-src/rider/title/
// rider.png, by assets-src/rider/title-rider.py from his take assets-src/rider/original/t11_title.png), bound from
// his folder as it lies there, no copy in the kit's folder; the cut of the approved KN1-1 that the row held leaves
// the pack (it stays the body the rider's head portrait is cut from, assets-src/ui-kit/portraits/).
//
// THE ROW CARRIES TWO THINGS THE HAND'S RECORD SAYS, read by the kit's script from assets-src/rider/title/rider.json
// and typed nowhere in the kit:
//   - `bleed`, four sides in px of the picture: what of it lies outside the box it is laid in (the ground under his
//     feet), as src/ui/kit-register.ts `lay` reads the word;
//   - `on_painting`, by each family's name, where he stands in that family's painting, in shares of the painting. In
//     the painter's own words (the record's `on_painting_what`): "`foot_line` (of its height, from its top): the lower
//     edge of his inner box, under which the kit lays the bleed; `foot_middle` (of its width, from its left): the
//     middle of his picture; `height`, `width`: his inner box; `bleed`: the picture's rows under the foot's line (of
//     the painting's height); `hooves`: the lowest row of his paint (of the painting's height), inside the bleed."
//     The screens app builder lays him by it (his mail of Dec 9, 2026, 7:56 PM MT: "the rider's box is made from
//     `on_painting` on the painting AS LAID (covering the window), and `lay` puts the picture in that box with your
//     `bleed`").
// The shares were read on the four paintings the kit binds: a painting made again under him is a fault of the build.
//
// `least_pt` OF THE PLAIN RULE (the lead's kt16: "PICK 5: YES, least_pt as a field of divider.plain in KIT 122"): the
// least height the hand looked at his rule at (assets-src/ui-kit-hand/divider.plain/look.json `heights_pt`), read by
// the script from that file.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOLDS, ROOT, SRC, build, familiesOf, sizeOf } from '../../../pipeline/art/ui_kit.mjs';

/** The limit of a test that reads the built kit, a carried file or decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const RIDER = 'art.title.rider';
/** The hand's folder, from the repo's root, and his record of the picture. */
const HAND = 'assets-src/rider';
const RECORD = `${HAND}/title/rider.json`;
/** The six shares of a family, by the names the hand's record gives them. */
const SHARES = ['foot_line', 'foot_middle', 'height', 'width', 'bleed', 'hooves'] as const;
const SIDES = ['left', 'top', 'right', 'bottom'] as const;
const RULE = 'divider.plain';
const LOOK = 'assets-src/ui-kit-hand/divider.plain/look.json';

type Sides = Record<(typeof SIDES)[number], number>;
type Stand = Record<(typeof SHARES)[number], number> & { painting: string; painting_sha256: string };
type Hand = { file: string; size: [number, number]; inner: [number, number]; bleed: Sides; take: string; take_sha256: string; sha256: string; model: string; on_painting: Record<string, Stand> };
type Bind = { piece: string; take: string; take_from?: string; hand?: string; look?: string; status: string; window?: string };
type Part = { file: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; kind: string; status?: string; hold?: string; window?: string; from?: string; bleed?: Sides; on_painting?: Record<string, Record<string, number>>; least_pt?: number };

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const hand = read(RECORD) as Hand;
const binds = (read(`${SRC}/binds.json`) as { rows: Record<string, Bind> }).rows;
const kit = (read(`${SRC}/kit.json`) as { rows: Record<string, { original: string; sha256: string; take: string; take_sha256: string; size: [number, number] }> }).rows;
const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const FAMILIES = familiesOf(ROOT) as string[];

describe('the Title\'s rider, the knight painter\'s picture bound from his folder (KIT 122)', { timeout: READS_MS }, () => {
  it('binds the hand\'s picture as it lies in his folder, with his take and his record, a working picture of every window', () => {
    const b = binds[RIDER]!;
    expect(b.piece).toBe(`../${hand.file.slice('assets-src/'.length)}`);
    expect(b.take).toBe(`../${hand.take.slice('assets-src/'.length)}`);
    expect(b.take_from).toBeUndefined();
    expect(b.hand).toBe(`../${RECORD.slice('assets-src/'.length)}`);
    expect(b.status).toBe('not approved');
    expect(b.window).toBeUndefined();
    // the record's own word of its file, and the file as it lies
    expect(sha(readFileSync(join(ROOT, hand.file)))).toBe(hand.sha256);
    expect(sha(readFileSync(join(ROOT, hand.take)))).toBe(hand.take_sha256);
    expect(sizeOf(readFileSync(join(ROOT, hand.file)), hand.file)).toEqual(hand.size);
    // the kit's record of the row is of that file and that take
    expect(kit[RIDER]!.original).toBe(b.piece);
    expect(kit[RIDER]!.sha256).toBe(hand.sha256);
    expect(kit[RIDER]!.take_sha256).toBe(hand.take_sha256);
    expect(kit[RIDER]!.size).toEqual(hand.size);
  });

  it('ships it whole as the one row, held with the menus, traced to the hand\'s take by its own path', () => {
    expect(made.faults).toEqual([]);
    const row = parts[RIDER]!;
    expect(row.kind).toBe('piece');
    expect(row.status).toBe('not approved');
    expect(row.window).toBeUndefined();
    expect(row.hold).toBe(HOLDS.at(-1));
    expect(row.size).toEqual(hand.size);
    expect(row.frame).toEqual({ x: 0, y: 0, w: hand.size[0], h: hand.size[1] });
    expect(sizeOf(made.files.get(row.file)!, row.file)).toEqual(hand.size);
    // the path of the take is the hand's own, as his row of ASSETS.md names it: no `..` in it
    expect(row.from).toBe(hand.take);
    const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { originals: Record<string, string>; frames: Record<string, { from?: string[] }> };
    expect(pack.originals[hand.take]).toBe(hand.take_sha256);
    expect(Object.keys(pack.originals).filter((p) => p.includes('..'))).toEqual([]);
    expect(Object.values(pack.frames).flatMap((f) => f.from ?? []).filter((p) => p.includes('..'))).toEqual([]);
  });

  it('carries the bleed the hand\'s record says, four sides in px of the picture, and leaves his inner box', () => {
    const row = parts[RIDER]!;
    expect(row.bleed).toEqual(hand.bleed);
    expect(Object.keys(row.bleed!).sort()).toEqual([...SIDES].sort());
    expect([row.size[0] - row.bleed!.left - row.bleed!.right, row.size[1] - row.bleed!.top - row.bleed!.bottom]).toEqual(hand.inner);
    // no other row of the register says a bleed that the record of the kit does not: the word is read, not typed
    for (const [name, p] of Object.entries(parts)) if (name !== RIDER && p.bleed !== undefined) expect(Object.keys(p.bleed).sort(), name).toEqual([...SIDES].sort());
  });

  it('carries where he stands in each family\'s painting, the six shares of the hand\'s record and nothing else', () => {
    const row = parts[RIDER]!;
    expect(Object.keys(row.on_painting ?? {}).sort()).toEqual([...FAMILIES].sort());
    for (const family of FAMILIES) {
      const says = hand.on_painting[family]!, got = row.on_painting![family]!;
      expect(Object.keys(got).sort(), family).toEqual([...SHARES].sort());
      for (const k of SHARES) {
        expect(got[k], `${family} ${k}`).toBe(says[k]);
        expect(got[k], `${family} ${k}`).toBeGreaterThan(0);
        expect(got[k], `${family} ${k}`).toBeLessThan(1);
      }
      // the picture's rows under the foot's line are the bleed, and his paint ends inside it
      expect(got.hooves!, family).toBeGreaterThanOrEqual(got.foot_line!);
      expect(got.hooves!, family).toBeLessThanOrEqual(got.foot_line! + got.bleed!);
    }
  });

  it('stands on the paintings the kit binds: the painting of each family is the file the hand read his shares on', () => {
    for (const family of FAMILIES) {
      const says = hand.on_painting[family]!;
      const painting = binds[`art.title.${family}`]!;
      expect(`${SRC}/${painting.piece}`, family).toBe(says.painting);
      expect(sha(readFileSync(join(ROOT, says.painting))), family).toBe(says.painting_sha256);
    }
  });

  it('ships no file of the cut of KN1-1 that the row held', () => {
    const row = parts[RIDER]!;
    const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { frames: Record<string, { from?: string[] }> };
    const from = Object.entries(pack.frames).filter(([k]) => k.startsWith(`${RIDER}/`)).flatMap(([, f]) => f.from ?? []);
    expect(from).toEqual([hand.take]);
    expect([...made.files.keys()].filter((f) => f.startsWith(`kit/${RIDER}.`))).toEqual([row.file]);
  });
});

describe('the least height of the plain rule, the word least_pt (KIT 122)', { timeout: READS_MS }, () => {
  it('says on the row of divider.plain the least height the hand looked at his rule at, read from his look', () => {
    const look = read(LOOK) as { heights_pt: number[] };
    expect(binds[RULE]!.look).toBe(`../${LOOK.slice('assets-src/'.length)}`);
    expect(look.heights_pt.length).toBeGreaterThan(0);
    expect(parts[RULE]!.least_pt).toBe(Math.min(...look.heights_pt));
    // the word stands on that row alone
    expect(Object.entries(parts).filter(([, p]) => p.least_pt !== undefined).map(([n]) => n)).toEqual([RULE]);
  });
});

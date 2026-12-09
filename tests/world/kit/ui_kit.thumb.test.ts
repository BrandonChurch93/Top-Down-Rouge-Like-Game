// KIT 120c, THE SCROLL BAR'S THUMB IS HELD IN A RIDE (the look sample's line settings.173; the screens app builder's
// mails of Dec 9, 2026, 2:55 and 3:25 PM MT: his src/ui/compose.ts `scrollBar` lays the kit's `scroll.thumb`, standing,
// on the thumb of every list longer than its window, by a rule of the composer and by no element of a layout, so the
// kit's walk of the layouts cannot see who draws it; with the hold `menus` the picture is let go at a land's load and
// a list over a ride shows the code pill. The lead's yes of 3:00 PM MT, kt5 (2): "scroll.thumb goes to hold run ...
// and lands with the screens app builders rev"; the track stays by code, STAND-INS entry 3.17).
//
// THE RULE AS THE COMPOSER HAS IT (the screens app builder's mail of 3:28 PM MT, READ by him in src/ui/compose.ts at
// his 399acd91): the thumb is laid for an element with `clip: "y"`, and for one with `clip: true` and a `content_h`;
// not for `clip: "x"`, not where the element says `scrollbar: false`. "The rule is the composer's own and names no
// screen": so the kit's row names the screens whose carried layouts hold such a list, and this file holds that list
// to the layouts.
//
// Held here:
//   - LAID_BY_CODE names scroll.thumb, a part, on exactly the screens that hold a list the composer's rule gives a bar;
//   - the row is asked by the screen whose layouts name it and awaited by the others; it is on no list of what is not
//     drawn yet; and it is held for a ride (`run`), its file's row of pack.json with it;
//   - the picture is the one that stood, its size, caps and turn: held for a ride it ships as its PNG, no longer as that
//     PNG's lossless WebP (the kit's rule for what a ride holds); no px moves.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HOLDS, LAID_BY_CODE, LAYOUTS, NOT_DRAWN_YET, ROOT, build } = kitScript;

/** The limit of a test that reads the built kit or a carried file (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
const THUMB = 'scroll.thumb';
/** The picture as it stood on main 988badfc. This rev moves its hold alone, and with the hold the file's kind: a picture held for
 * a ride ships as the PNG it is made of, one let go as that PNG's lossless WebP, px for px (pipeline/art/ui_kit.lossless.mjs). */
const STOOD = { png: 'kit/scroll.thumb.png', webp: 'kit/scroll.thumb.webp', size: [36, 127], caps: [17, 17] };

type Part = { file: string; size: [number, number]; kind: string; caps?: number[]; turned?: boolean; status?: string; hold?: string; asked_by?: string[]; awaited_by?: string[] };
type Element = { clip?: unknown; content_h?: unknown; scrollbar?: unknown; part?: unknown; children?: Element[] };
const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
/** The pack's own list of files as it ships, with the word of each file's hold. */
const pack = JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/pack.json'), 'utf8')) as { sheets: { file: string; hold?: string }[] };
const row = made.register.parts[THUMB]!;
const [RUN] = HOLDS as string[];

/** Whether the composer's rule gives this element a bar (see the head of this file). */
const barred = (e: Element): boolean => e.scrollbar !== false && (e.clip === 'y' || (e.clip === true && e.content_h !== undefined));
/** The carried screens that hold such a list, and those whose layouts name the thumb as a part. */
const read = (): { scroll: string[]; name: string[] } => {
  const scroll = new Set<string>();
  const name = new Set<string>();
  for (const screen of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, screen)).filter((n) => n.endsWith('.json'))) {
      const walk = (e: Element): void => { if (barred(e)) scroll.add(screen); if (e.part === THUMB) name.add(screen); for (const c of e.children ?? []) walk(c); };
      for (const e of (JSON.parse(readFileSync(join(ROOT, LAYOUTS, screen, f), 'utf8')) as { elements?: Element[] }).elements ?? []) walk(e);
    }
  }
  return { scroll: [...scroll].sort(), name: [...name].sort() };
};

describe('the scroll bar\'s thumb, laid by the composer\'s rule on every list longer than its window, is held in a ride (KIT 120c)', { timeout: READS_MS }, () => {
  const { scroll, name } = read();

  it('the kit names the thumb as laid by code on exactly the screens whose carried layouts hold a list the rule gives a bar', () => {
    const laid = (LAID_BY_CODE as Record<string, { screens: string[]; what?: string; by: string } | undefined>)[THUMB];
    expect(laid, `LAID_BY_CODE: ${THUMB}`).toBeDefined();
    expect(scroll.length).toBeGreaterThan(0);
    expect([...laid!.screens].sort()).toEqual(scroll);
    expect(laid!.what).toBe('part');
    expect(laid!.by).toContain('scrollBar');
  });

  it('builds with no fault; the row is asked by what names it, awaited by the others, on no list of what is not drawn yet, and held for a ride', () => {
    expect(made.faults).toEqual([]);
    expect([...(row.asked_by ?? [])].sort()).toEqual(name);
    expect([...(row.awaited_by ?? [])].sort()).toEqual(scroll.filter((s) => !name.includes(s)));
    expect(Object.keys(NOT_DRAWN_YET as Record<string, unknown>)).not.toContain(THUMB);
    expect(row.hold).toBe(RUN);
    expect(pack.sheets.find((s) => s.file === row.file)?.hold).toBe(RUN);
  });

  it('the picture is the one that stood, its size, caps and turn; held for a ride it ships as its PNG and its lossless WebP leaves the pack', () => {
    expect(row.file).toBe(STOOD.png);
    expect(made.files.has(STOOD.webp), 'the lossless WebP of a picture now held for a ride leaves the pack').toBe(false);
    expect(row.size).toEqual(STOOD.size);
    expect(row.caps).toEqual(STOOD.caps);
    expect(row.turned).toBe(true);
    const shipped = readFileSync(join(ROOT, 'public/assets/ui', row.file));
    expect(createHash('sha256').update(shipped).digest('hex')).toBe(createHash('sha256').update(made.files.get(row.file)!).digest('hex'));
  });
});

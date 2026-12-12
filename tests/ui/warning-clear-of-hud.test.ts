// THE BANNER OF THE BOSS WARNING COVERS NEITHER THE HEALTH AND THE SLOTS NOR THE PAUSE BUTTON (the keeper's row
// O893, its part (i); the lead's ruling sa48 of Dec 10, 2026, 4:45 AM MT, as the screens and app builder's brief of
// 4:48 AM MT hands it on).
// THE PLAN: game-plan/SCREENS-run.md l.955, Screen 17, the boss warning: "Never covers the knight, any danger
// mark, the top-left health/slots, or the Pause button".
// WHAT IS JUDGED, on the composer's own items, in EVERY carried file of src/ui/layouts/boss_warning (the four
// families, every Text size of src/data/ui/rules.json `text_scales`), bound for every fight's name of every land
// (tests/ui/warning-walk.ts `everyName`) and composed in its family's own window: the banner AS DRAWN, which is
// the plate under the name, each line of the name and each line of the kind word as the painter lays them
// (`linesOf`, `lineBoxes`), meets
//  - no piece of the health and no slot of the SAME composed screen, and
//  - not the Pause button of the same composed screen, as drawn.
// HOW THE THREE ARE FOUND: by what the file lays and never by a typed place. The health is the piece of the part
// its bar names (`bar.health.track`, the files' own word; src/ui/binders/hand-parts.ts holds the same word); a
// slot is a piece of the strip's slot part or of its final form (src/ui/strip-words.ts `SLOT_PART`,
// src/ui/bind.ts `SLOT_FINAL_PART`); the Pause button is the composed control of the role the file lays for it
// (src/ui/compose.ts `controlId`: "if (el.role === 'pause') return 'pause'").
// WHAT IS SAID BESIDE THE VERDICT: the nearest gap of each family at each Text size, to the health and the slots
// and to the Pause button, with the name that stands nearest; and, said but not judged, the nearest gap to the
// place Pause takes a press on (its hit box, wider than the button on a touch window).
// No word and no number of the game is typed: the names are the data's, every place is the composer's.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import { SLOT_FINAL_PART, byKey } from '../../src/ui/bind';
import { bind } from '../../src/ui/binders/boss_warning';
import { compose, type Composed } from '../../src/ui/compose';
import { freshRunUi } from '../../src/ui/flow';
import { COMMITTED, wellOf, type Piece } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { SLOT_PART } from '../../src/ui/strip-words';
import { layoutWindow, referenceInsets, referenceSize, type Family, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { runState, warn } from './binders/boss_helpers';
import { READS_FILES_MS } from './fit/patience';
import { layoutsOf } from './fit/walk';
import { apart, everyName, holds, lineBoxes, linesOf, meetsBy, ready, type Word } from './warning-walk';

/** The time the walk may take, in ms: every name is composed in every carried file of the warning. A test's patience, not a number of the game. */
const WALK_MS = 480_000;
const SCREEN = 'boss_warning';
/** The text key of the banner's name (the binder's own, src/ui/binders/boss_warning.ts). */
const NAME_KEY = 'run.boss.name_banner';
/** The part the carried files name for the health's bar (src/ui/binders/hand-parts.ts `HEALTH` is the same word). */
const HEALTH_PART = 'bar.health.track';
/** The parts of a slot of the strip: the slot, and the slot of a final form. */
const SLOT_PARTS: readonly string[] = [SLOT_PART, SLOT_FINAL_PART];
/** The role the carried files lay for the Pause button, which is the id its control is pressed by (src/ui/compose.ts `controlId`). */
const PAUSE = 'pause';
const PER_CENT = 100; // a unit

/** A carried file as the app composes it in its family's own window, over the field (tests/ui/warning-walk.ts `composed`), with its controls. */
function whole(file: LayoutFile): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), {
    overScene: true, words, nameOf, deviceScale: win.deviceScale,
    cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
    well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
  });
}

/** The least clear room between any box of one list and any box of another, in px; nothing where two meet. */
const nearest = (these: readonly Rect[], those: readonly Rect[]): number => these.reduce((least, a) => those.reduce((l, b) => Math.min(l, apart(a, b)), least), Infinity);
/** Whether any box of one list lies on any box of another by more than a sum's rounding. */
const lies = (these: readonly Rect[], those: readonly Rect[]): boolean => these.some((a) => those.some((b) => meetsBy(a, b)));

/** One name in one carried file, as composed; every length in px of the window the file is composed in. */
interface Row {
  file: string; family: Family; pct: number; name: string; unit: number;
  /** The banner as drawn: the plate under the name, the name's lines, the kind word's lines. */
  banner: Rect[];
  /** The health's pieces, the slots, the Pause button as drawn and the place it takes a press on, of the same composed screen. */
  health: Rect[]; slots: Rect[]; pause: Rect[]; press: Rect[];
}

describe('the banner of the boss warning covers neither the health and the slots nor the Pause button', () => {
  const rows: Row[] = [];
  const files = new Set<string>();
  let names = 0;

  beforeAll(async () => {
    await ready();
    const every = everyName();
    names = every.names.length;
    const state = runState();
    for (const held of layoutsOf(SCREEN)) {
      const family = held.file.shape as Family;
      const pct = Math.round(held.file.text_scale * PER_CENT);
      files.add(held.name);
      for (const one of every.names) {
        state.meta.start.level = one.level;
        warn(state, one.fight);
        const file = structuredClone(held.file) as LayoutFile;
        bind(file.elements, { screen: SCREEN, state, ui: freshRunUi(), file });
        const nameEl = byKey(file.elements, NAME_KEY)[0]!;
        const kindEl = byKey(file.elements, one.kind)[0]!;
        const { items, controls } = whole(file);
        const at = items.findIndex((item) => item.kind === 'text' && item.text === one.name);
        const name = items[at] as Word;
        const word = items.find((item): item is Word => item.kind === 'text' && item.text === words(one.kind))!;
        let plate: Rect | null = null;
        for (let i = at - 1; i >= 0 && plate === null; i -= 1) {
          const item = items[i]!;
          if (item.kind !== 'text' && item.piece !== undefined && holds(item.rect, name.rect)) plate = item.rect;
        }
        if (plate === null || name.unit === undefined) throw new Error(`${held.name}: no plate under ${one.name}`);
        const pieces = (parts: readonly string[]): Rect[] => items.filter((item) => item.kind !== 'text' && item.piece !== undefined && parts.includes(item.piece.part)).map((item) => item.rect);
        const pause = controls.filter((c) => c.role === PAUSE || c.id === PAUSE);
        rows.push({
          file: held.name, family, pct, name: one.name, unit: name.unit,
          banner: [plate, ...lineBoxes(name, nameEl, linesOf(name, nameEl, file)), ...lineBoxes(word, kindEl, linesOf(word, kindEl, file))],
          health: pieces([HEALTH_PART]), slots: pieces(SLOT_PARTS), pause: pause.map((c) => c.drawn), press: pause.map((c) => c.hit),
        });
      }
    }
  }, WALK_MS);

  it('every name of every land is walked in every carried file of the warning: the four families at every Text size, and each composed screen lays the health, its slots and one Pause button', () => {
    const families = Object.keys(rules.shapes);
    const scales = (rules as unknown as { text_scales: readonly number[] }).text_scales;
    expect(names).toBeGreaterThan(0);
    expect(rows.length).toBe(files.size * names);
    expect([...new Set(rows.map((r) => r.family))].sort()).toEqual([...families].sort());
    expect([...new Set(rows.map((r) => r.pct))].sort()).toEqual(scales.map((s) => Math.round(s * PER_CENT)).sort());
    expect(files.size % (families.length * scales.length)).toBe(0);
    const bare = rows.filter((r) => r.health.length === 0 || r.slots.length === 0 || r.pause.length !== 1);
    expect(bare.map((r) => `${r.file}: ${r.name}: health ${r.health.length}, slots ${r.slots.length}, Pause ${r.pause.length}`)).toEqual([]);
  }, READS_FILES_MS);

  it('THE NEAREST GAPS, MEASURED AND SAID: per family and Text size, from the banner as drawn to the health and the slots, to the Pause button, and to the place Pause takes a press on', () => {
    const said: string[] = [];
    const keys = [...new Set(rows.map((r) => `${r.family} ${r.pct}`))];
    for (const key of keys) {
      const mine = rows.filter((r) => `${r.family} ${r.pct}` === key);
      const least = (of: (r: Row) => readonly Rect[]): string => {
        const row = mine.reduce((a, b) => (nearest(b.banner, of(b)) < nearest(a.banner, of(a)) ? b : a));
        const px = nearest(row.banner, of(row));
        return `${(px / row.unit).toFixed(1)} of the file's units (${px.toFixed(1)} px) at ${row.name} in ${row.file}`;
      };
      said.push(`${key}: health and slots ${least((r) => [...r.health, ...r.slots])}; Pause as drawn ${least((r) => r.pause)}; Pause's press ${least((r) => r.press)}`);
    }
    console.log(`THE WARNING'S BANNER AND THE HUD, MEASURED: ${rows.length} names in ${files.size} files\n${said.join('\n')}`);
    expect(said.length).toBe(keys.length);
  }, READS_FILES_MS);

  it('THE BANNER MEETS NO PIECE OF THE HEALTH AND NO SLOT of the same composed screen: the plate, the name\'s lines and the kind word\'s lines', () => {
    const on = rows.filter((r) => lies(r.banner, [...r.health, ...r.slots]));
    expect(on.map((r) => `${r.file}: ${r.name}: the banner lies on ${lies(r.banner, r.health) ? 'the health' : ''}${lies(r.banner, r.health) && lies(r.banner, r.slots) ? ' and ' : ''}${lies(r.banner, r.slots) ? 'a slot' : ''}`)).toEqual([]);
  }, READS_FILES_MS);

  it('THE BANNER DOES NOT MEET THE PAUSE BUTTON of the same composed screen, as drawn', () => {
    const on = rows.filter((r) => lies(r.banner, r.pause));
    expect(on.map((r) => `${r.file}: ${r.name}: the banner lies on the Pause button`)).toEqual([]);
  }, READS_FILES_MS);
});

// The kit rev after WORLD 9: the hold of every picture (`hold`: "run" or "menus"), and one file for two rows
// the record gives one original (the lead's rulings of Dec 3, 2026, 12:03 PM MT).
// KIT 26: a third word, `over` (the lead's order of Dec 4, 2026, 12:57 PM MT: "NO WAIT INSIDE A RIDE: nothing a
// ride can show while it goes or stands still (the HUD, the lesson, banners, the boss bar, Level up, a chest,
// Pause, evolution, fusion, revive) is loaded or made at its first showing; what is let go is what is never drawn
// while a ride goes; those are let go at a land's load and awaited back before their screen shows (Defeat,
// Victory, Mount won, Settings, and what else you find by the same test)"; the name and its meaning by the packs'
// builder's line of the same day).
//
// The words are worked out by pipeline/art/ui_kit.mjs `holdsOf` from the carried layouts and the two screen
// lists of the data; this file holds what the register and the pack say, walks the layouts once more by itself,
// and proves the working out on a made tree. No list of pictures is typed here.
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AWAITED, HALVES, HOLDS, LAID_AS, LAID_BY_CODE, LAYOUTS, NOT_DRAWN_YET, OFFERED, OVER_A_RUN, PLACED, RIDE_OVER, ROOT, SRC, TALL_TABLE, asksOver, build, cutOf, holdsOf, picturesOf } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type Part = { file: string; kind: string; size: [number, number]; hold?: string; copy_of?: string; well_mask?: string; states?: Record<string, string>; built_into?: string[]; awaited_by?: string[]; asked_by?: string[]; caps?: unknown; slice?: unknown; slice_pt?: number; floor?: string; fixed?: boolean; narrowed?: unknown };
type El = { part?: string; state?: string; icon?: string; floor?: string | false; box?: number[]; hidden?: boolean; children?: El[] };
type KitRow = { original?: string; take?: string; kind?: string };

const made = build(ROOT);
const parts = (made.register as { parts: Record<string, Part> }).parts;
const files = made.files as Map<string, Uint8Array>;
const pack = JSON.parse(Buffer.from(files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; sha256: string; hold?: string }[] };
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, KitRow>;
const PICTURE = /\.(png|webp)$/;
const [RUN, OVER, MENUS] = HOLDS as [string, string, string];
/** The words of a hold from the weakest to the strongest: a file named by more than one row takes the strongest any of them asks. */
const RISING = [MENUS, OVER, RUN];
/** A row of OVER_A_RUN: a screen of the menus half that can stand over a loaded land; `in_a_ride`, the plan's line by which it can stand over a ride that stands still, so that its pictures stay of a run. */
type OverRow = { screen: string; moments?: string[]; by?: string; app?: string; in_a_ride?: string };
const OVER_ROWS = OVER_A_RUN as OverRow[];
/** The screens of the run half that stand only when the ride is over. */
const ENDED = new Set(RIDE_OVER as string[]);
/** The lead's own list of what a ride shows while it goes or stands still (12:57 PM MT, Dec 4, 2026), by the data's ids. */
const THE_LEADS = ['hud', 'teach_captions', 'found_banner', 'boss_bar', 'level_up', 'chest', 'pause', 'evolution', 'fusion', 'revive_prompt'];
/** And its list of what is let go, of the run half ("Defeat, Victory"). */
const THE_LEADS_OVER = ['defeat', 'victory'];
const holdOfFile = new Map(pack.sheets.filter((s) => s.hold !== undefined).map((s) => [s.file, s.hold!]));

/**
 * KIT 107: the composer's table of tall kinds, by screen, read here by this file itself (src/ui/tail-plates.json `tall`, the
 * third screens helper's; src/ui/strip-words.ts `tallKinds`): a part the table names a tall kind for on a screen is DRAWN there
 * as the tall part with no state, where the element names the part itself and has a box. The kept part's picture is then
 * drawn by no frame of that screen (the lead's ruling of Dec 7, 2026, 1:33 PM MT, way A: such a picture is let go).
 */
const TALL = (JSON.parse(readFileSync(join(ROOT, TALL_TABLE as string), 'utf8')) as { tall: Record<string, Record<string, string>> }).tall;
/**
 * KIT 116: the kit's list of a part a screen's binder lays under another row's name on one moment (pipeline/art/ui_kit.mjs
 * `LAID_AS`; the lead's ruling of Dec 8, 2026, 1:59 AM MT: "the large picture goes back to the screens outside a ride and a
 * ride holds the cut alone"), applied here by this file's own walk: on a file of that moment an element that names the part
 * itself, with no state, is DRAWN as the other row where the register holds it. That the binder does so on every such
 * element is held by tests/world/kit/ui_kit.lock.test.ts, which runs the game's own binder on every file of the moment.
 */
const LAID = LAID_AS as { part: string; screen: string; moment: string; as: string }[];
const drawnOf = new Map<string, Set<string>>();

/** Every file the layouts of a screen draw, by this file's own walk (the moments wanted, or all): as named, but a part laid as its tall kind by that kind's picture, and a part its binder lays under another row's name (LAID) by that row's. */
function filesAsked(screen: string, moments?: string[]): Set<string> {
  const key = `${screen}\n${(moments ?? []).join('\n')}`;
  if (drawnOf.has(key)) return drawnOf.get(key)!;
  const out = new Set<string>();
  drawnOf.set(key, out);
  const kinds = TALL[screen];
  const dir = join(ROOT, LAYOUTS, screen);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
    const layout = JSON.parse(readFileSync(join(dir, f), 'utf8')) as { shape?: string; elements?: El[] };
    if (moments && !moments.some((m) => f.startsWith(`${m}_${layout.shape}`))) continue;
    const walk = (e: El) => {
      for (const [name, state] of [[e.part, e.state], [e.icon, undefined]] as const) {
        if (typeof name !== 'string' || !parts[name]) continue;
        const to = typeof state === 'string' ? parts[name]!.states?.[state] : undefined;
        const kept = to && parts[to] ? parts[to]! : parts[name]!;
        const tall = name === e.part && e.hidden !== true && Array.isArray(e.box) && e.box[2]! > 0 && e.box[3]! > 0 ? kinds?.[typeof state === 'string' ? `${name} ${state}` : name] : undefined;
        const swap = name === e.part && state === undefined ? LAID.find((l) => l.part === name && l.screen === screen && f.startsWith(`${l.moment}_${layout.shape}`)) : undefined;
        const row = swap !== undefined && parts[swap.as] ? parts[swap.as]! : tall !== undefined && parts[tall] ? parts[tall]! : kept;
        out.add(row.file);
        if (row.well_mask) out.add(row.well_mask);
        // A frame draws its floor behind it: another row's picture, named by the element or by the frame's row
        // (src/ui/kit-register.ts `floorOf`; the third screens agent's fault of Dec 4, 2026, 3:10 PM MT). Not a
        // hollow frame (`floor: false` on the element), nor a frame of a fixed size.
        if (name === e.part && row.kind === 'frame' && row.fixed !== true && e.floor !== false) {
          const floor = typeof e.floor === 'string' ? e.floor : row.floor;
          if (typeof floor === 'string' && parts[floor]) out.add(parts[floor]!.file);
        }
      }
      for (const c of e.children ?? []) walk(c);
    };
    for (const e of layout.elements ?? []) walk(e);
  }
  return out;
}

describe('the hold of the kit\'s pictures', { timeout: READS_MS }, () => {
  it('the register builds with no fault, and there are three words', () => {
    expect(made.faults).toEqual([]);
    expect(HOLDS).toEqual(['run', 'over', 'menus']);
  });

  it('every picture of the pack has one of the words, and what is no picture has none', () => {
    // But the app's icon (LR159): of its files under icon/ the game loads one, the register's part's, which
    // has its word as every part's picture has; the others are the page's (the manifest's, the tab's), which
    // no painter loads and no hold holds, so they have no word.
    const held = new Set(Object.values(parts).flatMap((r) => (r.well_mask ? [r.file, r.well_mask] : [r.file])));
    let pictures = 0;
    for (const s of pack.sheets) {
      if (s.file.startsWith('icon/') && !held.has(s.file)) expect(s.hold, s.file).toBeUndefined();
      else if (PICTURE.test(s.file)) { pictures += 1; expect(HOLDS, s.file).toContain(s.hold); }
      else expect(s.hold, s.file).toBeUndefined();
    }
    expect(pictures).toBeGreaterThan(0);
    expect(new Set(holdOfFile.values()).size, 'every word is in use').toBe(HOLDS.length);
  });

  it('the word is the file\'s: every row of a file says the pack\'s word, and a well\'s mask its track\'s', () => {
    for (const [name, row] of Object.entries(parts)) {
      expect(row.hold, name).toBe(holdOfFile.get(row.file));
      if (row.well_mask) expect(holdOfFile.get(row.well_mask), `${name}: its mask`).toBe(row.hold);
      // Every picture a row names, its rim and the shape under it too, is held as the row is.
      for (const f of picturesOf(row)) if (typeof f === 'string') expect(holdOfFile.get(f), `${name}: ${f}`).toBe(row.hold);
    }
    // And no picture of the pack is without a row.
    const rowed = new Set(Object.values(parts).flatMap((r) => (picturesOf(r) as unknown[]).filter((f) => typeof f === 'string')));
    for (const f of holdOfFile.keys()) expect(rowed.has(f), f).toBe(true);
  });

  /** The screens of the run half a ride shows while it goes or stands still: all but the ones that stand when it is over. */
  const runHalf = (JSON.parse(readFileSync(join(ROOT, HALVES.run), 'utf8')) as { screens: { id: string }[] }).screens.map((s) => s.id);
  const going = runHalf.filter((s) => !ENDED.has(s));

  it('the screens that stand when the ride is over are the lead\'s, and every screen of its list of a going or standing ride is not one', () => {
    expect([...ENDED].sort()).toEqual(THE_LEADS_OVER);
    for (const s of ENDED) expect(runHalf, s).toContain(s);
    for (const s of THE_LEADS) { expect(runHalf, s).toContain(s); expect(ENDED.has(s), s).toBe(false); }
  });

  it('no picture a ride can show while it goes or stands still is let go: it is of a run', () => {
    expect(going.length).toBeGreaterThan(0);
    let seen = 0;
    for (const screen of going) for (const f of filesAsked(screen)) { seen += 1; expect(holdOfFile.get(f), `${screen}: ${f}`).toBe(RUN); }
    expect(seen).toBeGreaterThan(0);
    // And of a screen of the menus half that the plan lets stand over a ride that stands still (`in_a_ride`).
    for (const { screen, moments } of OVER_ROWS.filter((o) => o.in_a_ride !== undefined)) {
      const asked = filesAsked(screen, moments);
      expect(asked.size, screen).toBeGreaterThan(0);
      for (const f of asked) expect(holdOfFile.get(f), `${screen}: ${f}`).toBe(RUN);
    }
  });

  it('a picture never drawn while a ride goes is not held over a run: what only the screens over a ride that is over or behind Pause name is `over`', () => {
    const run = JSON.parse(readFileSync(join(ROOT, HALVES.run), 'utf8')) as { cross_references: { id: string }[] };
    // Every cross reference of the data is stood by, and the list names none the data does not hold.
    expect([...new Set(OVER_ROWS.flatMap((o) => (o.by !== undefined ? [o.by] : [])))].sort()).toEqual(run.cross_references.map((x) => x.id).sort());
    const held = holdsOf(ROOT, parts) as { holds: Map<string, string>; askedBy: Map<string, string[]>; faults: string[] };
    /** What keeps a picture of a run: a going or standing ride's screen names it, or a row that says `in_a_ride` does in the moments it names, or a control is built from it, or such a screen waits for it. */
    const rides = new Set([...going, ...OVER_ROWS.filter((o) => o.in_a_ride !== undefined).map((o) => o.screen)]);
    const kept = new Set<string>();
    for (const screen of going) for (const f of filesAsked(screen)) kept.add(f);
    // (Of a row that says `in_a_ride`, only its named moments: its other moments stand before a ride, at the launch.)
    for (const { screen, moments } of OVER_ROWS.filter((o) => o.in_a_ride !== undefined)) for (const f of filesAsked(screen, moments)) kept.add(f);
    for (const row of Object.values(parts)) if ((row.built_into ?? []).length > 0 || (row.awaited_by ?? []).some((s) => rides.has(s))) for (const f of [row.file, row.well_mask]) if (f) kept.add(f);
    const overScreens: [string, string[] | undefined][] = [...[...ENDED].map((s): [string, undefined] => [s, undefined]), ...OVER_ROWS.filter((o) => o.in_a_ride === undefined).map((o): [string, string[] | undefined] => [o.screen, o.moments])];
    expect(overScreens.length).toBeGreaterThan(ENDED.size);
    let over = 0;
    for (const [screen, moments] of overScreens) {
      const asked = filesAsked(screen, moments);
      expect(asked.size, screen).toBeGreaterThan(0);
      for (const f of asked) {
        const word = holdOfFile.get(f);
        // Never of the menus: the screen stands over a loaded land.
        expect([RUN, OVER], `${screen}: ${f}`).toContain(word);
        const inARide = kept.has(f);
        expect(word, `${screen}: ${f} (${inARide ? 'a ride that goes or stands still shows it' : 'no ride that goes or stands still shows it'})`).toBe(inARide ? RUN : OVER);
        if (word === OVER) over += 1;
      }
    }
    expect(over).toBeGreaterThan(0);
    // And the other way: a picture of the word `over` is named by one of those screens or awaited by one, and by no screen of a going or standing ride.
    const names = new Set(overScreens.map(([s]) => s));
    for (const [file, word] of held.holds) {
      if (word !== OVER) continue;
      const by = held.askedBy.get(file) ?? [];
      for (const s of by) expect(going.includes(s), `${file} is over and ${s} names it`).toBe(false);
      const waited = Object.values(parts).some((r) => (r.file === file || r.well_mask === file) && (r.awaited_by ?? []).some((s) => names.has(s)));
      expect(by.some((s) => names.has(s)) || waited, `${file} is over and no screen over a land names it`).toBe(true);
    }
  });

  it('a picture marked for the menus is named by no screen that stands in a run, and a part built into a control is of a run', () => {
    const held = holdsOf(ROOT, parts) as { holds: Map<string, string>; askedBy: Map<string, string[]>; faults: string[] };
    expect(held.faults).toEqual([]);
    const run = new Set(runHalf);
    const whole = new Set([...ENDED, ...OVER_ROWS.filter((o) => o.moments === undefined && o.in_a_ride === undefined).map((o) => o.screen)]);
    const ride = new Set(going);
    let menus = 0;
    for (const [file, word] of held.holds) {
      expect(holdOfFile.get(file), file).toBe(word);
      if (word !== MENUS) continue;
      menus += 1;
      // (KIT 107: a screen of a run may NAME it where the composer draws every such plate there as its tall kind: then no frame of that screen draws it.
      // KIT 116: and where the screen's binder lays every such element of one moment under another row's name, LAID.)
      for (const s of held.askedBy.get(file) ?? []) expect(run.has(s) && filesAsked(s).has(file), `${file} is of the menus and ${s} draws it`).toBe(false);
    }
    expect(menus).toBeGreaterThan(0);
    for (const [name, row] of Object.entries(parts)) if ((row.built_into ?? []).length > 0) expect(row.hold, name).toBe(RUN);
    // The lead's ruling of 12:03 PM MT: a picture no layout names and no control is built from is kept, of the menus.
    // KIT 21: but a picture a screen waits for before its carried layouts name it (`awaited_by`), held as that screen
    // will hold it: of a run where the screen is of the run half, so the word does not move when the layout lands.
    let awaited = 0;
    for (const [name, row] of Object.entries(parts)) {
      const waits = row.awaited_by ?? [];
      if (waits.length > 0) {
        awaited += 1;
        // (KIT 24: but where the row lays another row's picture, `copy_of`: the one file is that row's too, and a layout may name that one.)
        // KIT 64: a row may be asked by the carried layouts of one screen and laid by a binder's code on others (the
        // elements' marks: the Stable names them, the results' binder lays them): no screen that WAITS for it names it.
        if (row.copy_of === undefined) for (const s of waits) expect((held.askedBy.get(row.file) ?? []).includes(s), `${name}: awaited by ${s}, whose carried layout names it`).toBe(false);
        const byWaiters = waits.some((s) => ride.has(s)) ? RUN : waits.some((s) => whole.has(s)) ? OVER : MENUS;
        // KIT 51 (the chest's lock-in names `well.art.chosen` on its tiles; `well.art.field.chosen` lays that ONE file and is awaited by menus alone):
        // a file has one word. Where a carried layout names the file through the row it is a copy of, the row holds as that row does,
        // and never weaker than its own waiters ask: the word of a file only rises (menus, over, run).
        if (row.copy_of !== undefined && held.askedBy.has(row.file)) {
          expect(row.hold, `${name}: holds as ${row.copy_of}, whose file it lays`).toBe(parts[row.copy_of]!.hold);
          expect(RISING.indexOf(row.hold!), `${name}: no weaker than its waiters ask (${byWaiters})`).toBeGreaterThanOrEqual(RISING.indexOf(byWaiters));
        // KIT 107: but a row whose painter no code of the game holds yet (NOT_DRAWN_YET, the lead's ruling of Dec 7, 2026, 1:33 PM MT) is let go until it is drawn.
        } else expect(row.hold, name).toBe(Object.hasOwn(NOT_DRAWN_YET as Record<string, unknown>, name) ? MENUS : byWaiters);
      } else if (!held.askedBy.has(row.file) && (row.built_into ?? []).length === 0) expect(row.hold, name).toBe(MENUS);
    }
    // Every awaited name of the script has a row that says so, or a carried layout names it by now.
    // (KIT 23: an awaited name may be a row by code, which has no picture and so no hold: it says who waits for it, or nothing once it is named.)
    const byCode = (made.register as { by_code: Record<string, { awaited_by?: string[] } | undefined> }).by_code;
    for (const name of Object.keys(AWAITED)) {
      const row = parts[name];
      if (row === undefined) { expect(byCode[name], `${name}: neither a picture nor a row by code`).toBeDefined(); continue; }
      expect((row.awaited_by ?? []).length > 0 || held.askedBy.has(row.file), name).toBe(true);
      // A track that is awaited holds the mask of its well as it holds its picture.
      if (row.well_mask !== undefined) expect(held.holds.get(row.well_mask), `${name}: its well's mask`).toBe(held.holds.get(row.file));
    }
    // KIT 24: and every name offered ahead of its layouts (OFFERED) says who waits for it, or a carried layout names it by now.
    for (const name of Object.keys(OFFERED)) {
      const row = parts[name];
      expect(row, name).toBeDefined();
      expect((row!.awaited_by ?? []).length > 0 || (row!.asked_by ?? []).length > 0, name).toBe(true);
    }
    // KIT 39: and every name offered by the picture its place lays (PLACED) says who waits for it the same way.
    for (const name of Object.keys(PLACED)) {
      const row = parts[name];
      expect(row, name).toBeDefined();
      expect((row!.awaited_by ?? []).length > 0 || (row!.asked_by ?? []).length > 0, name).toBe(true);
    }
    // (KIT 64: and the names a binder lays by code, LAID_BY_CODE, which say who waits for them the same way.)
    expect(awaited).toBeLessThanOrEqual(Object.keys(AWAITED).length + Object.keys(OFFERED).length + Object.keys(PLACED).length + Object.keys(LAID_BY_CODE).length);
  });
});

describe('the screens that ask the state `over`', { timeout: READS_MS }, () => {
  // The packs' builder's line to the four owners (Dec 4, 2026, 1:16 PM MT, its (2)): "the list of the screens that ask
  // the state `over` (Victory, Defeat and the rows of OVER_A_RUN that are not `run`) is the kit's builder's, as ONE
  // exported function beside OVER_A_RUN (a screen's id in, true or false out); the screens' builder reads it and types no list."
  const ids = (half: string) => (JSON.parse(readFileSync(join(ROOT, half), 'utf8')) as { screens: { id: string }[] }).screens.map((s) => s.id);
  const all = [...ids(HALVES.run), ...ids(HALVES.menus)];

  it('one function, a screen\'s id in, true or false out: Victory, Defeat and the rows of OVER_A_RUN that are not of a ride', () => {
    expect(all.length).toBeGreaterThan(THE_LEADS.length);
    for (const id of all) {
      const want = ENDED.has(id) || OVER_ROWS.some((o) => o.screen === id && o.in_a_ride === undefined);
      expect(asksOver(id), id).toBe(want);
    }
    // The lead's own words (12:57 PM MT): "Defeat, Victory, Mount won, Settings" ask it; what a ride shows does not.
    for (const id of [...THE_LEADS_OVER, 'mount_won', 'settings']) expect(asksOver(id), id).toBe(true);
    for (const id of THE_LEADS) expect(asksOver(id), id).toBe(false);
    // The save notices stand over a ride that stands still: of a run. A screen of the menus alone, and a name that is no screen, ask nothing.
    for (const { screen } of OVER_ROWS.filter((o) => o.in_a_ride !== undefined)) expect(asksOver(screen), screen).toBe(false);
    expect(asksOver('main_menu'), 'main_menu').toBe(false);
    expect(all).toContain('main_menu');
    expect(asksOver('no_such_screen')).toBe(false);
  });

  it('the register carries the same list for the game, which cannot read the script: `over_screens`, sorted', () => {
    const list = (made.register as { over_screens?: string[] }).over_screens;
    expect(list).toEqual(all.filter((id) => asksOver(id)).sort());
    expect(list!.length).toBeGreaterThan(THE_LEADS_OVER.length);
  });

  it('every picture of the word `over` is named or awaited by a screen of that list', () => {
    const held = holdsOf(ROOT, parts) as { holds: Map<string, string>; askedBy: Map<string, string[]> };
    let n = 0;
    for (const [file, word] of held.holds) {
      if (word !== OVER) continue;
      n += 1;
      const waited = Object.values(parts).some((r) => (r.file === file || r.well_mask === file) && (r.awaited_by ?? []).some((s) => asksOver(s)));
      expect((held.askedBy.get(file) ?? []).some((s) => asksOver(s)) || waited, file).toBe(true);
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe('one file for two rows of one original', { timeout: READS_MS }, () => {
  const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
  /** The names of the register by the original the record gives them. */
  const byOriginal = new Map<string, string[]>();
  for (const [name, r] of Object.entries(kit)) if (typeof r.original === 'string' && !r.take && parts[name] && !parts[name]!.states) byOriginal.set(r.original, [...(byOriginal.get(r.original) ?? []), name]);
  // The first of the names owns the file; a name offered ahead of its layouts (OFFERED, KIT 24) goes after every
  // other, so that an offered row never renames a file the kit ships (well.art.field.locked before well.art.locked).
  const offeredLast = (a: string, b: string): number => (Number(Object.hasOwn(OFFERED, a)) - Number(Object.hasOwn(OFFERED, b))) || (a < b ? -1 : a > b ? 1 : 0);
  const shared = [...byOriginal.values()].filter((names) => names.length > 1).map((names) => names.sort(offeredLast));

  it('no picture ships twice', () => {
    // But the two the plan's own list asks as two: the web manifest's `maskable` and `any` entries of one
    // size (game-plan/LEAD-RULINGS.md l.216, LR159: "separate ... entries ... never combined"), which are one
    // picture under two names; only the `any` ones are asked here. Neither is a picture the game holds twice.
    const seen = new Map<string, string>();
    for (const s of pack.sheets.filter((x) => PICTURE.test(x.file) && !/^icon\/icon-maskable-\d+\.png$/.test(x.file))) {
      expect(seen.get(s.sha256), `${s.file} is byte for byte ${seen.get(s.sha256)}`).toBeUndefined();
      seen.set(s.sha256, s.file);
    }
  });

  it('both names still resolve: each row has its own kind and numbers, the one file is there, and the second says whose it is', () => {
    expect(shared.length).toBeGreaterThan(0);
    for (const names of shared) {
      const [first, ...rest] = names as [string, ...string[]];
      const one = parts[first]!;
      expect(one.copy_of, first).toBeUndefined();
      expect(files.has(one.file), one.file).toBe(true);
      // (A picture baked narrower, KIT 27, is not its original byte for byte: tests/world/kit/ui_kit.side.test.ts holds it.)
      // (And one let go at a land's load ships as the lossless WebP of it, KIT 108: the PNG as cut is the original's copy, pipeline/art/ui_kit.mjs `cutOf`.)
      if (one.narrowed === undefined) expect(sha(cutOf(made, one.file)!)).toBe(sha(readFileSync(join(ROOT, SRC, kit[first]!.original!))));
      for (const name of rest) {
        const row = parts[name]!;
        expect(row.file, name).toBe(one.file);
        expect(row.copy_of, name).toBe(first);
        expect(row.size, name).toEqual(one.size);
        // Its own kind as the record gives it (frame, plate or piece), with what that kind is laid by.
        if (row.kind === 'frame') expect(row.slice !== undefined && (row.slice_pt ?? 0) > 0, name).toBe(true);
        if (row.kind === 'plate') expect(Array.isArray(row.caps), name).toBe(true);
        expect(files.has(`kit/${name}${one.file.slice(one.file.lastIndexOf('.'))}`), `${name} ships no file of its own`).toBe(false);
      }
    }
  });
});

describe('the working out of the hold, on a made tree', { timeout: READS_MS }, () => {
  const layout = (shape: string, elements: El[]) => JSON.stringify({ shape, elements });
  const over = OVER_ROWS;
  const CROSSES = [...new Set(over.flatMap((o) => (o.by !== undefined ? [o.by] : [])))];
  function tree(cross: string[] = CROSSES) {
    const root = mkdtempSync(join(tmpdir(), 'kit-hold-'));
    const menus = [{ id: 'a_menu', moments: [{ id: 'm' }] }, ...over.map((o) => ({ id: o.screen, moments: [...(o.moments ?? []).map((id) => ({ id })), { id: 'another' }] }))];
    mkdirSync(join(root, 'src/data/ui'), { recursive: true });
    writeFileSync(join(root, HALVES.run), JSON.stringify({ screens: [{ id: 'a_run' }, ...[...ENDED].map((id) => ({ id }))], cross_references: cross.map((id) => ({ id })) }));
    writeFileSync(join(root, HALVES.menus), JSON.stringify({ screens: menus }));
    const put = (screen: string, file: string, text: string) => { mkdirSync(join(root, LAYOUTS, screen), { recursive: true }); writeFileSync(join(root, LAYOUTS, screen, file), text); };
    put('a_run', 'm_wide.json', layout('wide', [{ part: 'track' }, { part: 'pips', state: 'full', children: [{ icon: 'icon.run' }] }]));
    put('a_menu', 'm_wide.json', layout('wide', [{ part: 'plaque' }, { part: 'pips', state: 'empty' }, { part: 'both' }]));
    // A moment of a menus screen the plan lets stand over a ride that stands still, and another moment of it.
    const withMoments = over.find((o) => (o.moments ?? []).length > 0 && o.in_a_ride !== undefined)!;
    put(withMoments.screen, `${withMoments.moments![0]}_wide_t125.json`, layout('wide', [{ part: 'banner' }, { part: 'both' }]));
    put(withMoments.screen, 'another_wide.json', layout('wide', [{ part: 'notice' }]));
    // A screen of the run half that stands when the ride is over, and a menus screen that stands over a land behind Pause or after the ride.
    put([...ENDED][0]!, 'm_wide.json', layout('wide', [{ part: 'pennant' }, { part: 'track' }, { part: 'shared' }]));
    const behind = over.find((o) => o.moments === undefined && o.in_a_ride === undefined)!;
    put(behind.screen, 'm_wide.json', layout('wide', [{ part: 'cog' }, { part: 'plaque2' }, { part: 'shared' }]));
    put('a_menu', 'n_wide.json', layout('wide', [{ part: 'plaque2' }]));
    return { root, done: () => rmSync(root, { recursive: true, force: true }) };
  }
  const row = (file: string, more: Partial<Part> = {}): Part => ({ file, kind: 'piece', size: [1, 1], ...more });
  const made = (): Record<string, Part> => ({
    track: row('kit/track.png', { well_mask: 'kit/track.well.png' }),
    pips: row('kit/pips.empty.png', { states: { empty: 'pips.empty', full: 'pips.full' } }),
    'pips.empty': row('kit/pips.empty.png'),
    'pips.full': row('kit/pips.full.png'),
    'icon.run': row('kit/icon.run.png'),
    plaque: row('kit/plaque.png'),
    both: row('kit/both.png'),
    banner: row('kit/banner.png'),
    notice: row('kit/notice.png'),
    knob: row('kit/knob.png', { built_into: ['Slider'] }),
    unasked: row('kit/unasked.png'),
    pennant: row('kit/pennant.png'),
    cog: row('kit/cog.png'),
    plaque2: row('kit/plaque2.png'),
    shared: row('kit/shared.png'),
    waited: row('kit/waited.png', { awaited_by: [[...ENDED][0]!] }),
  });

  it('gives each picture its word', () => {
    const t = tree();
    try {
      const held = holdsOf(t.root, made()) as { holds: Map<string, string>; faults: string[] };
      expect(held.faults).toEqual([]);
      expect(Object.fromEntries(held.holds)).toEqual({
        'kit/track.png': RUN, 'kit/track.well.png': RUN, // a run screen names the track; the mask goes with it
        'kit/pips.full.png': RUN, // the state a run screen names
        'kit/pips.empty.png': MENUS, // the state a menu alone names
        'kit/icon.run.png': RUN, // an icon, in a child
        'kit/plaque.png': MENUS,
        'kit/both.png': RUN, // a menu names it, and a moment that stands over a ride that stands still
        'kit/banner.png': RUN, // a moment of a menus screen that stands over a ride that stands still
        'kit/notice.png': MENUS, // another moment of the same screen
        'kit/knob.png': RUN, // built into a control
        'kit/unasked.png': MENUS,
        'kit/pennant.png': OVER, // a screen of a ride that is over alone names it
        'kit/cog.png': OVER, // a menus screen behind Pause alone names it
        'kit/plaque2.png': OVER, // that screen and a menu: the stronger word
        'kit/shared.png': OVER, // two screens over a land, none of a going ride
        'kit/waited.png': OVER, // awaited by a screen of a ride that is over
      });
    } finally { t.done(); }
  });

  it('a frame\'s floor goes with its frame: a ride\'s screen that draws the frame draws the floor behind it, the row\'s or the element\'s own; not behind a hollow frame, nor a frame of a fixed size', () => {
    const t = tree();
    try {
      const put = (screen: string, file: string, els: El[]) => writeFileSync(join(t.root, LAYOUTS, screen, file), layout('wide', els));
      // A going ride draws four frames: one with its row's floor, one hollow, one of a fixed size, one whose element names a floor of its own.
      put('a_run', 'f_wide.json', [{ part: 'frame' }, { part: 'hollow', floor: false }, { part: 'fixed' }, { part: 'frame2', floor: 'tiles' }, { part: 'card', state: 'gold' }]);
      // The screen of a ride that is over names two of the floors by themselves, and draws a frame of its own.
      put([...ENDED][0]!, 'f_wide.json', [{ part: 'flagstone' }, { part: 'boards' }, { part: 'late' }]);
      const frame = (file: string, more: Partial<Part> = {}): Part => row(file, { kind: 'frame', ...more });
      const held = holdsOf(t.root, {
        ...made(),
        frame: frame('kit/frame.png', { floor: 'flagstone' }),
        hollow: frame('kit/hollow.png', { floor: 'boards' }),
        fixed: frame('kit/fixed.png', { floor: 'slate', fixed: true }),
        frame2: frame('kit/frame2.png', { floor: 'slate' }),
        card: frame('kit/card.png', { states: { gold: 'card.gold' } }),
        'card.gold': frame('kit/card.gold.png', { floor: 'gilt' }),
        late: frame('kit/late.png', { floor: 'ash' }),
        flagstone: row('kit/flagstone.png'),
        boards: row('kit/boards.png'),
        slate: row('kit/slate.png'),
        tiles: row('kit/tiles.png'),
        gilt: row('kit/gilt.png'),
        ash: row('kit/ash.png'),
      }) as { holds: Map<string, string>; faults: string[] };
      expect(held.faults).toEqual([]);
      const word = (f: string) => held.holds.get(f);
      expect(word('kit/flagstone.png'), 'the floor of a frame a going ride draws').toBe(RUN);
      expect(word('kit/boards.png'), 'the floor of a frame the ride draws hollow: only the ended screen names it').toBe(OVER);
      expect(word('kit/slate.png'), 'the floor of a frame of a fixed size, and of a frame whose element names another').toBe(MENUS);
      expect(word('kit/tiles.png'), 'the floor an element names for itself').toBe(RUN);
      expect(word('kit/gilt.png'), 'the floor of the state\'s row').toBe(RUN);
      expect(word('kit/ash.png'), 'the floor of a frame of a screen of a ride that is over').toBe(OVER);
    } finally { t.done(); }
  });

  it('is refused where the data names a cross reference the list does not hold, or lacks one it holds', () => {
    const more = tree([...CROSSES, 'a_new_way_into_a_menu']);
    const less = tree(CROSSES.slice(1));
    try {
      expect((holdsOf(more.root, made()) as { faults: string[] }).faults.some((f) => f.includes('a_new_way_into_a_menu'))).toBe(true);
      expect((holdsOf(less.root, made()) as { faults: string[] }).faults.some((f) => f.includes(CROSSES[0]!))).toBe(true);
    } finally { more.done(); less.done(); }
  });
});

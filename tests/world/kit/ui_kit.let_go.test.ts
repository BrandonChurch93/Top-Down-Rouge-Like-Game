// KIT 107: THE PICTURES A RIDE HELD AND NO RIDE DRAWS ARE LET GO AT A LAND'S LOAD (the lead's ruling of Dec 7, 2026,
// 1:33 PM MT on the kit builder's read of 1:28 PM: "A: YES, by the hold menus, your pick: rows and files stay, nothing
// outside your folders"; its two mendings of 1:38 and 1:39 PM MT and his word of 1:38 PM: "the hand-in says for EACH
// ... by what it is proven undrawn (the register row, the .ts of src, tallKinds), not by the column of the base table").
// Five pictures, of two kinds:
//   (1) NOT DRAWN YET (pipeline/art/ui_kit.mjs NOT_DRAWN_YET, `letGoFaults`): a row a ride's screen waits for (`awaited_by`) whose
//       painter no code of the game holds: no carried layout names it, no other row of the register names it (as
//       banner.danger names banner.danger.tall by `words.taller`, which the composer follows: that one stays of a
//       run), and no file of code under src names it.
//   (2) LAID AS ITS TALL KIND (src/ui/tail-plates.json `tall`, the third screens helper's table, read by
//       src/ui/strip-words.ts `tallKinds`): the kept chest ribbon section.strip iron, which the carried layouts of two
//       screens of a ride lay and the composer draws as section.strip.iron.tall on both.
// WHAT THIS FILE CANNOT SEE, said plainly: a name a painter builds from pieces at a ride's own moment. The built
// page drawn by the game's composer on every carried layout is read by pipeline/art/ui_kit.base_table.mjs --check.
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit or carried files: a named limit of its own in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const READS_MS = 60_000;

type Part = { file: string; kind: string; size: [number, number]; hold?: string; states?: Record<string, string>; awaited_by?: string[]; asked_by?: string[]; built_into?: string[]; words?: { taller?: string }; [key: string]: unknown };
type El = { part?: string; state?: string; icon?: string; box?: number[]; children?: El[] };
type Held = { holds: Map<string, string>; askedBy: Map<string, string[]>; faults: string[] };
const { HALVES, HOLDS, LAYOUTS, RIDE_OVER, ROOT, build, holdsOf } = kitScript;
/** The two new names of the script, read loosely so that this file says what is missing where they are. */
const NOT_DRAWN_YET = (kitScript as unknown as { NOT_DRAWN_YET?: Record<string, { by: string; until: string; proof: string }> }).NOT_DRAWN_YET;
const TALL_TABLE = (kitScript as unknown as { TALL_TABLE?: string }).TALL_TABLE;
const letGoFaults = (kitScript as unknown as { letGoFaults?: (parts: Record<string, Part>, askedBy: Map<string, string[]>) => string[] }).letGoFaults;

const made = build(ROOT);
const parts = (made.register as { parts: Record<string, Part> }).parts;
const pack = JSON.parse(Buffer.from((made.files as Map<string, Uint8Array>).get('pack.json')!).toString('utf8')) as { sheets: { file: string; hold?: string }[] };
const holdOfFile = new Map(pack.sheets.filter((s) => s.hold !== undefined).map((s) => [s.file, s.hold!]));
const [RUN, , MENUS] = HOLDS as [string, string, string];
const runHalf = (JSON.parse(readFileSync(join(ROOT, HALVES.run), 'utf8')) as { screens: { id: string }[] }).screens.map((s) => s.id);
/** The screens of the run half a ride shows while it goes or stands still. */
const going = runHalf.filter((s) => !(RIDE_OVER as string[]).includes(s));

/** The lead's five, by his ruling and the two mendings: the four not drawn yet, and the kept ribbon by its two rows of one file.
 * KIT 120c: THREE of the four stand. The elite's arrow is taken off (THE_ARROW, below).
 * KIT 169: TWO of the four stand. The attack-entry chevrons are taken off (THE_CHEVRONS, below). */
const THE_FOUR = ['light.ray.not_approved', 'plate.boss_name.tall'];
/** KIT 169 takes the attack-entry chevrons off the list BEFORE the painter's piece joins (the scene builder's ask of Dec 11, 2026,
 * 6:56 PM MT, for the keeper's row O1371, lent to him by the app's builder: his cure lays the lane's entry chevron from this row,
 * "the page hands the row to src/ui/lane-entry.ts chevronsInKitLook", so a file of code under src will name it by its whole name;
 * the lead's precedent of KIT 111, 120c, 121 and 127: "YES, the child first"). So the row is held for a ride as its waiters hold
 * it (tests/world/kit/ui_kit.chevrons.test.ts). Named to the lead in the hand-in of KIT 168, 7:33 PM MT. */
const THE_CHEVRONS = 'icon.chevrons.danger';
/** KIT 120c takes the elite's arrow off the list BEFORE the painter's piece joins (the screens app builder's ask of Dec 9, 2026,
 * 3:25 PM MT: his src/ui/edge-marker.ts `guideMarkers` and `withdrawCues` lay the row by the lead's order of 3:17 PM MT, hud.160,
 * "the elites marker is that gold arrow alone, no box", and his chain must hold the arrow in a ride; the lead's precedent of
 * KIT 111, Dec 7, 2026, 8:07 PM MT: "YES, the child first"). So the row is held for a ride as its waiters hold it. */
const THE_ARROW = 'icon.guide_arrow.elite';
/** KIT 110 set the cut of a chosen tile for the chest's locks on the list ("the row well.art.chosen.lock beside it and not drawn
 * yet", the lead, Dec 7, 2026, 6:25 PM MT). KIT 111 takes it off: the binder that will draw it builds its name from pieces, which
 * no watch of this file sees, so the row is held for a ride BEFORE that binder joins (tests/world/kit/ui_kit.lock.test.ts). */
const THE_LOCK = 'well.art.chosen.lock';
/** Every row of the list, and the hour of the ruling each stands by. */
/** KIT 120 set the chest's ribbon with no rivets on the list (the lead's yes of Dec 9, 2026, 2:15 PM MT, (B)). KIT 121 takes it off
 * BEFORE the chest's binder joins (the second screens helper's chest.282; the lead's word of Dec 9, 2026, 4:26 PM MT: "YES, the child
 * first", and the two shas hand in as one landing): the row is held for a ride as its waiter holds it (tests/world/kit/ui_kit.bare.test.ts). */
const THE_BARE = 'section.strip.iron.tall.bare';
/** KIT 121: the pieces of the hands that are rows new to the kit and that a ride's screen waits for, working pictures no code lays yet
 * (the lead's word of Dec 9, 2026, 4:26 PM MT: "each a NEW ROW beside what stands, not approved, on NOT_DRAWN_YET; the swap on a screen is
 * the screens helpers rev"). ONE: `well.lined` waits on screens of the menus alone, so this list has no word on it; the plain rule is taken off ahead (THE_PLAIN); and the panel's frame
 * is no new row (R56, 4:53 PM MT: it stands under the one row panel.frame, which the layouts ask). tests/world/kit/ui_kit.hands.test.ts. */
const THE_HANDS: string[] = [];
/** KIT 127: the card's ribbon, the one row of the hands that KIT 121 set on the list, is taken off BEFORE the binder's piece joins (the
 * screens app builder's ask of Dec 9, 2026, 10:18 PM MT, for level_up.131: his src/ui/binders/level_up.ts will name the row, and the Level
 * up hand opens in a ride; the lead's precedent of KIT 111, 120c and 121: "YES, the child first"). It is held for a run as its waiter
 * holds it (tests/world/kit/ui_kit.hands.test.ts). */
const THE_RIBBON = 'ribbon.card';
/** KIT 121, in the same rev: the plain rule is taken off BEFORE the composer's piece joins (the third screens helper's ask of Dec 9, 2026,
 * 5:14 PM MT, for evolve_fuse_choice.146: "Have `divider.plain` off NOT_DRAWN_YET in KIT 121's own sha"; the lead's word of 4:26 PM MT:
 * "YES, the child first"). It is held for a run as its waiter holds it (tests/world/kit/ui_kit.hands.test.ts). */
const THE_PLAIN = 'divider.plain';
/** KIT 192: the round tools of Level up, the cuts of the two sheets (assets-src/ui-kit/tool_round/cut.json), working pictures no code
 * lays yet (the lead's kt116 of Dec 12, 2026, 11:25 PM MT, (2): "after the red test you cut the pieces into the kit as WORKING pictures";
 * his precedent of Dec 9, 2026, 4:26 PM MT, for the hands: "each a NEW ROW beside what stands, not approved, on NOT_DRAWN_YET; the swap
 * on a screen is the screens helpers rev"). Level up opens in a ride, so each is of the menus until the rev that lays it: no ride holds
 * its px; the kept bytes of its file stand in the ledger's peak, as those of every picture of the menus do (MEASURED Dec 13, 2026, by
 * the ledger's own measure(): 291,137,679 B before the nine, 291,403,981 B with them; these lines said before that no ride's peak moves
 * by a picture no ride draws, which that reading shows false). tests/world/kit/ui_kit.tool_round.test.ts holds the cuts themselves. */
const THE_TOOLS = ['button.round.gold', 'button.round.iron', 'button.round.lit', 'badge.count', 'badge.count.wide', 'icon.tool.reroll', 'icon.tool.hold', 'icon.tool.banish', 'icon.tool.skip'];
const NOT_DRAWN = [...THE_FOUR, ...THE_HANDS, ...THE_TOOLS].sort();
const RULED_AT = (name: string): string => (THE_TOOLS.includes(name) ? '11:25 PM MT' : THE_HANDS.includes(name) ? '4:26 PM MT' : '1:33 PM MT');
const RIBBON = { part: 'section.strip', state: 'iron', row: 'section.strip.iron', tall: 'section.strip.iron.tall' };
/** The four the owners named as drawn in a ride, which stay of a run (the apps' builder's mail of Dec 7, 2026, 1:38 PM MT). */
const STAY = ['banner.danger.tall', 'coin.face.not_approved', 'coin.edge.not_approved', 'chest.front.half.not_approved'];

/** Every element of every carried layout of a screen, at any depth. */
function laid(screen: string): El[] {
  const out: El[] = [];
  const dir = join(ROOT, LAYOUTS, screen);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
    const walk = (e: El) => { out.push(e); for (const c of e.children ?? []) walk(c); };
    for (const e of (JSON.parse(readFileSync(join(dir, f), 'utf8')) as { elements?: El[] }).elements ?? []) walk(e);
  }
  return out;
}
/** Every file of code under src, with its text. */
function code(dir = join(ROOT, 'src')): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [];
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, d.name);
    if (d.isDirectory()) out.push(...code(path));
    else if (/\.(ts|tsx|mjs|js)$/.test(d.name)) out.push({ path: path.slice(ROOT.length + 1), text: readFileSync(path, 'utf8') });
  }
  return out;
}
/** Whether a text names a part by its whole name: the name in quotes of any kind, nothing beside it. */
const names = (text: string, name: string): boolean => [`'${name}'`, `"${name}"`, `\`${name}\``].some((q) => text.includes(q));

describe('the pictures a ride\'s screen waits for and no code draws yet are let go', { timeout: READS_MS }, () => {
  it('the list is two of the lead\'s four and the nine round tools of Level up, and neither the lock\'s cut, the elite\'s arrow, the chest\'s bare ribbon, the plain rule, the card\'s ribbon nor the attack-entry chevrons, each with his ruling, what proves it undrawn and what takes it off the list', () => {
    expect(NOT_DRAWN_YET, 'pipeline/art/ui_kit.mjs exports NOT_DRAWN_YET').toBeDefined();
    expect(Object.keys(NOT_DRAWN_YET!).sort()).toEqual(NOT_DRAWN);
    expect(Object.keys(NOT_DRAWN_YET!)).not.toContain(THE_LOCK);
    expect(Object.keys(NOT_DRAWN_YET!)).not.toContain(THE_ARROW);
    expect(Object.keys(NOT_DRAWN_YET!)).not.toContain(THE_BARE);
    expect(Object.keys(NOT_DRAWN_YET!)).not.toContain(THE_PLAIN);
    expect(Object.keys(NOT_DRAWN_YET!)).not.toContain(THE_RIBBON);
    expect(Object.keys(NOT_DRAWN_YET!)).not.toContain(THE_CHEVRONS);
    for (const [name, row] of Object.entries(NOT_DRAWN_YET!)) {
      expect(row.by, name).toContain(RULED_AT(name));
      expect(row.proof.length, name).toBeGreaterThan(0);
      expect(row.until.length, name).toBeGreaterThan(0);
    }
  });

  it('each is a row a ride\'s screen waits for, named by no carried layout, and it is held for the menus, the pack\'s word too', () => {
    const held = holdsOf(ROOT, parts) as Held;
    expect(held.faults).toEqual([]);
    for (const name of NOT_DRAWN) {
      const row = parts[name];
      expect(row, name).toBeDefined();
      expect((row!.awaited_by ?? []).some((s) => going.includes(s)), `${name}: a screen of a ride waits for it`).toBe(true);
      expect(held.askedBy.get(row!.file), `${name}: no carried layout names it`).toBeUndefined();
      expect((row!.built_into ?? []).length, name).toBe(0);
      expect(row!.hold, name).toBe(MENUS);
      expect(holdOfFile.get(row!.file), name).toBe(MENUS);
      // The file is its own: no other row lays it, so the word is not another row's to raise.
      expect(Object.entries(parts).filter(([other, r]) => other !== name && r.file === row!.file).map(([other]) => other), name).toEqual([]);
    }
  });

  it('no other row of the register names one of them in a field, as banner.danger names its taller plate; and that plate and the three the show draws stay of a run', () => {
    // A name in a row's own words (`bound`, `says`: sentences) is no naming: a field whose whole value is the name is.
    const namedBy = (name: string): string[] => {
      const out: string[] = [];
      const walk = (v: unknown, at: string) => {
        if (typeof v === 'string') { if (v === name) out.push(at); } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
        else if (v !== null && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`);
      };
      for (const [other, row] of Object.entries(parts)) if (other !== name) walk(row, other);
      return out;
    };
    for (const name of NOT_DRAWN) expect(namedBy(name), name).toEqual([]);
    // The proof that the walk sees such a naming: the one that is there.
    expect(namedBy('banner.danger.tall')).toEqual(['banner.danger.words.taller']);
    for (const name of STAY) { expect(parts[name], name).toBeDefined(); expect(parts[name]!.hold, name).toBe(RUN); }
  });

  it('no file of code under src names one of them by its whole name', () => {
    const files = code();
    expect(files.length).toBeGreaterThan(0);
    for (const name of NOT_DRAWN) expect(files.filter((f) => names(f.text, name)).map((f) => f.path), name).toEqual([]);
    // The proof that the reading sees a name: the kept chest of the edge marker, which the code does name.
    expect(files.filter((f) => names(f.text, 'chest.front.closed')).length).toBeGreaterThan(0);
  });

  it('the working out refuses a list that is no longer true: a name with no row, one nothing waits for, one another row names', () => {
    const faults = (change: (p: Record<string, Part>) => void): string[] => {
      const copy = JSON.parse(JSON.stringify(parts)) as Record<string, Part>;
      change(copy);
      return letGoFaults!(copy, (holdsOf(ROOT, copy) as Held).askedBy);
    };
    expect(letGoFaults, 'pipeline/art/ui_kit.mjs exports letGoFaults').toBeDefined();
    const one = THE_FOUR[1]!;
    expect(faults((p) => { delete p[one]; }).some((f) => f.includes(one))).toBe(true);
    expect(faults((p) => { delete p[one]!.awaited_by; }).some((f) => f.includes(one))).toBe(true);
    expect(faults((p) => { p['banner.danger']!.words!.taller = one; }).some((f) => f.includes(one) && f.includes('banner.danger'))).toBe(true);
    expect(faults((p) => { p[one]!.built_into = ['Slider']; }).some((f) => f.includes(one))).toBe(true);
    // A carried layout that names it: the ribbon's own picture stands in for such a naming (the layouts of two screens name it).
    expect(faults((p) => { p[one]!.file = p[RIBBON.row]!.file; }).some((f) => f.includes(one) && f.includes('carried layouts'))).toBe(true);
    expect(faults(() => {})).toEqual([]);
  });
});

describe('the kept chest ribbon, which the composer lays as its tall kind, is let go', { timeout: READS_MS }, () => {
  const table = TALL_TABLE === undefined ? {} : (JSON.parse(readFileSync(join(ROOT, TALL_TABLE), 'utf8')) as { tall: Record<string, Record<string, string>> }).tall;
  const key = `${RIBBON.part} ${RIBBON.state}`;
  /** The screens of a ride whose carried layouts lay the kept ribbon. */
  const laying = going.filter((s) => laid(s).some((e) => e.part === RIBBON.part && e.state === RIBBON.state));

  it('the script reads the composer\'s own table of tall kinds, and the table names the tall ribbon on every screen of a ride that lays the kept one', () => {
    expect(TALL_TABLE, 'pipeline/art/ui_kit.mjs exports TALL_TABLE').toBe('src/ui/tail-plates.json');
    expect(laying.length).toBeGreaterThan(0);
    for (const s of laying) expect(table[s]?.[key], `${s} lays ${key}`).toBe(RIBBON.tall);
  });

  it('every such plate of those screens has a box, so the composer\'s swap takes it (src/ui/strip-words.ts tallKinds leaves a plate with no box as laid)', () => {
    let seen = 0;
    for (const s of laying) for (const e of laid(s)) if (e.part === RIBBON.part && e.state === RIBBON.state) { seen += 1; expect(Array.isArray(e.box) && e.box.length === 4, `${s}: a ${key} with no box`).toBe(true); }
    expect(seen).toBeGreaterThan(0);
  });

  it('the register holds both pictures, the tall one the higher, as the composer asks before it swaps', () => {
    expect(parts[RIBBON.part]!.states?.[RIBBON.state]).toBe(RIBBON.row);
    expect(parts[RIBBON.tall]!.size[1]).toBeGreaterThan(parts[RIBBON.row]!.size[1]);
  });

  it('the kept file is held for the menus by both its rows, the tall one for a run; no screen over a land lays the kept one', () => {
    const held = holdsOf(ROOT, parts) as Held;
    expect(parts[RIBBON.row]!.file).toBe(parts[RIBBON.part]!.file);
    for (const name of [RIBBON.part, RIBBON.row]) expect(parts[name]!.hold, name).toBe(MENUS);
    expect(holdOfFile.get(parts[RIBBON.row]!.file)).toBe(MENUS);
    expect(parts[RIBBON.tall]!.hold).toBe(RUN);
    // The file is asked as the files lay it: by those screens alone.
    expect([...(held.askedBy.get(parts[RIBBON.row]!.file) ?? [])].sort()).toEqual([...laying].sort());
  });

  it('on a made tree: a screen of a ride that lays the kept plate with no tall kind in the table holds it for a run, and with one holds the tall picture', () => {
    const root = mkdtempSync(join(tmpdir(), 'kit-let-go-'));
    try {
      mkdirSync(join(root, 'src/data/ui'), { recursive: true });
      writeFileSync(join(root, HALVES.run), JSON.stringify({ screens: [{ id: 'a_run' }, { id: 'b_run' }, ...(RIDE_OVER as string[]).map((id) => ({ id }))], cross_references: [] }));
      writeFileSync(join(root, HALVES.menus), JSON.stringify({ screens: [] }));
      const put = (screen: string) => { mkdirSync(join(root, LAYOUTS, screen), { recursive: true }); writeFileSync(join(root, LAYOUTS, screen, 'm_wide.json'), JSON.stringify({ shape: 'wide', elements: [{ children: [{ part: 'strip', state: 'iron', box: [0, 0, 1, 1] }] }] })); };
      put('a_run');
      const row = (file: string, more: Partial<Part> = {}): Part => ({ file, kind: 'plate', size: [1, 1], ...more });
      const rows = (): Record<string, Part> => ({ strip: row('kit/strip.iron.png', { states: { iron: 'strip.iron' } }), 'strip.iron': row('kit/strip.iron.png'), 'strip.iron.tall': row('kit/strip.iron.tall.png', { size: [1, 2] }) });
      const hold = (): Map<string, string> => {
        const held = holdsOf(root, rows()) as Held;
        // (The made tree lacks what the cross references and the list of the real one name: only the words are read.)
        return held.holds;
      };
      // No table: the kept plate is the ride's.
      expect(hold().get('kit/strip.iron.png')).toBe(RUN);
      expect(hold().get('kit/strip.iron.tall.png')).toBe(MENUS);
      // The table names the tall kind on that screen: the tall picture is the ride's, the kept one is let go.
      mkdirSync(join(root, 'src/ui'), { recursive: true });
      writeFileSync(join(root, TALL_TABLE ?? 'src/ui/tail-plates.json'), JSON.stringify({ tall: { a_run: { 'strip iron': 'strip.iron.tall' } } }));
      expect(hold().get('kit/strip.iron.png')).toBe(MENUS);
      expect(hold().get('kit/strip.iron.tall.png')).toBe(RUN);
      // Another screen of a ride lays the kept one and the table names no tall kind there: it is the ride's again.
      put('b_run');
      expect(hold().get('kit/strip.iron.png')).toBe(RUN);
      expect(hold().get('kit/strip.iron.tall.png')).toBe(RUN);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});

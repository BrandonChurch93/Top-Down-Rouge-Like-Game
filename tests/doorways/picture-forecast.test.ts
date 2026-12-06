// The forecast of a land whole, held in the ledger of picture memory (the lead's word of Dec 4, 2026, 1:21 PM
// MT: "hold that sum in the ledger as the forecast of land 1 whole from now on, with every part named MEASURED
// or FORECAST"; and of 1:28 PM MT: "the forecast as lines of its own under the sums in
// pipeline/PICTURE-MEMORY.tsv that judge nothing today, each part MEASURED or FORECAST; the level rows that
// judge come with the sheets' builder's packs"). A body the land's pack holds is MEASURED by its frames; a
// body the plan lists and the pack does not hold is FORECAST from the pack's bodies of its kind; a kind the
// pack holds none of is UNKNOWN and stands in no sum. The levers RULED at 1:21 PM MT stand in it: each boss,
// each giant and the lord "a pack of its own, loaded with the level", and "the flash made at the draw".
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEDGER, TRIPWIRE, ledgerText, measure } from '../../src/app/doorways/picture-memory.mjs';
import { FORECAST, KINDS, MEASURED, TOUGHER_LINE, UNKNOWN, forecastLines, forecastOfLand, lookOf, planOfLand } from '../../src/app/doorways/picture-forecast.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default): this file reads a pack and the carried data.
const OWN_MS = 60_000;
const root = resolve(__dirname, '..', '..');
const json = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
// The plan's danger line of picture memory, read by its name from the carried data (the data builder's row of Dec
// 6, 2026, 10:12 AM MT: "a typed figure of the plan is a row: read it by name"), and the tripwire the played row
// is judged against, by its name in the ledger (src/app/doorways/picture-memory.mjs `TRIPWIRE`).
const DANGER_MB = json('src/data/settings.json').picture_memory_danger_MB.value as number;

// A made pack: 10 px a L, one sheet of 100 by 100 (40,000 bytes); the ground 20x20; a regular of 1 L in two
// body frames 10x5 and one flash frame 10x5; its elite form of 2 L in one frame 20x10; a boss of 3 L in two
// frames 30x20, one of them a flash. A pixel is four bytes.
const frame = (w: number, h: number) => ({ sheet: 0, x: 0, y: 0, w, h });
const pack = {
  pxPerL: 10,
  sheets: [{ file: 'zz-0.webp', width: 100, height: 100 }],
  parts: { 'floor-zz': { sizeL: 2 }, 'body-zz-ant': { sizeL: 1 }, 'body-zz-ant-elite': { sizeL: 2 }, 'body-zz-ox': { sizeL: 3 } },
  frames: {
    'floor-zz/a': frame(20, 20),
    'body-zz-ant/move-1': frame(10, 5), 'body-zz-ant/move-2': frame(10, 5), 'body-zz-ant/flash-move-1': frame(10, 5),
    'body-zz-ant-elite/move-1': frame(20, 10),
    'body-zz-ox/move-1': frame(30, 20), 'body-zz-ox/flash-move-1': frame(30, 20),
  },
  looks: [
    { kind: 'enemy', look: 'enemy_zz_ant', form: 'regular', part: 'body-zz-ant' },
    { kind: 'enemy', look: 'enemy_zz_ant', form: 'elite', part: 'body-zz-ant-elite' },
    { kind: 'enemy', look: 'enemy_zz_ox', form: 'boss', part: 'body-zz-ox' },
    { kind: 'prop', look: 'standard', form: '*', part: 'floor-zz' },
  ],
};
const body = (name: string, kind: string, lengthL: number) => ({ name, kind, lengthL, look: lookOf('ZZ', name) });
const plan = {
  code: 'ZZ',
  bodies: [
    body('Ant', 'regular', 1), body('Ant', 'eliteForm', 2),
    body('Bee', 'regular', 2), body('Bee', 'eliteForm', 2),
    body('Ox', 'boss', 3), body('Yak', 'boss', 3),
    body('Giant Ant', 'giant', 3),
    body('Lord Zed', 'lord', 6),
  ],
  levels: [{ level: 1, big: ['Ox', 'Giant Ant'] }, { level: 2, big: ['Ox', 'Yak', 'Lord Zed'] }],
};

describe('the forecast of a land whole in the ledger of picture memory', () => {
  const f = forecastOfLand(pack, plan);
  const of = (name: string, kind: string) => f.bodies.find((b) => b.name === name && b.kind === kind)!;

  it('a body the pack holds is MEASURED: its frames, their pixels at four bytes, and the share of them that is flash', () => {
    expect(of('Ant', 'regular')).toMatchObject({ label: MEASURED, frames: 3, low: 600, high: 600, flashLow: 200, flashHigh: 200 });
    expect(of('Ant', 'eliteForm')).toMatchObject({ label: MEASURED, frames: 1, low: 800, high: 800, flashLow: 0, flashHigh: 0 });
    expect(of('Ox', 'boss')).toMatchObject({ label: MEASURED, frames: 2, low: 4800, high: 4800, flashLow: 2400, flashHigh: 2400 });
    expect(f.ground).toEqual({ parts: ['floor-zz'], frames: 1, bytes: 1600 });
    // The sheets' fill: the frames' pixels of the sheets' pixels.
    expect(f.fill).toBe((1600 + 600 + 800 + 4800) / 40000);
  }, OWN_MS);

  it('a body the plan lists and the pack does not hold is FORECAST from the pack\'s bodies of its kind: their frames, the share of its square a frame fills, at its own drawn length', () => {
    // The Ant's frame fills 10x5 of (1 L x 10 px) squared, a half; the Bee is 2 L: 3 frames x a half x 20x20 x 4.
    expect(of('Bee', 'regular')).toMatchObject({ label: FORECAST, frames: 3, low: 2400, high: 2400, flashLow: 800, flashHigh: 800, like: ['Ant'] });
    expect(of('Bee', 'eliteForm')).toMatchObject({ label: FORECAST, frames: 1, low: 800, high: 800, like: ['Ant'] });
    expect(of('Yak', 'boss')).toMatchObject({ label: FORECAST, frames: 2, low: 4800, high: 4800, flashLow: 2400, flashHigh: 2400, like: ['Ox'] });
    // The lord has no kind of his own in a pack: he is forecast from the bosses, at the lord's drawn length.
    expect(of('Lord Zed', 'lord')).toMatchObject({ label: FORECAST, frames: 2, low: 19200, high: 19200, like: ['Ox'] });
  }, OWN_MS);

  it('a lord the pack holds is found by his look, which carries the form of a boss (as the Siege-Breaker Ogre is found), and is MEASURED', () => {
    // The sheets' builder's mail of Dec 5, 2026, 9:26 AM MT: Castellan Vane's row of the pack reads the form `boss`.
    const lorded = structuredClone(pack) as typeof pack & { parts: Record<string, { sizeL: number }>; frames: Record<string, unknown> };
    lorded.parts['body-zz-lord-zed'] = { sizeL: 6 };
    lorded.frames['body-zz-lord-zed/move-1'] = frame(60, 40);
    lorded.frames['body-zz-lord-zed/flash-move-1'] = frame(60, 40);
    lorded.looks.push({ kind: 'enemy', look: lookOf('ZZ', 'Lord Zed'), form: KINDS.boss, part: 'body-zz-lord-zed' });
    const g = forecastOfLand(lorded, plan);
    expect(KINDS.lord).toBe(KINDS.boss);
    expect(g.bodies.find((b) => b.name === 'Lord Zed' && b.kind === 'lord')).toMatchObject({ label: MEASURED, part: 'body-zz-lord-zed', frames: 2, low: 19200, high: 19200, flashLow: 9600, flashHigh: 9600, packLengthL: 6 });
    // The bosses stay as they were: the lord is no boss of the plan's list, and a boss the pack lacks is still forecast from the bosses alone.
    expect(g.bodies.find((b) => b.name === 'Yak' && b.kind === 'boss')).toMatchObject({ label: FORECAST, like: ['Ox'] });
    expect(g.bodies.filter((b) => b.label === MEASURED)).toHaveLength(lorded.looks.filter((l) => l.kind === 'enemy').length);
  }, OWN_MS);

  it('where the pack holds two of a kind, the forecast is a span: from the least share of its square to the most, at the mean of the frames', () => {
    const two = structuredClone(pack) as typeof pack & { parts: Record<string, { sizeL: number }>; frames: Record<string, unknown> };
    two.parts['body-zz-cat'] = { sizeL: 1 };
    two.frames['body-zz-cat/move-1'] = frame(10, 10);
    two.looks.push({ kind: 'enemy', look: 'enemy_zz_cat', form: 'regular', part: 'body-zz-cat' });
    const g = forecastOfLand(two, { ...plan, bodies: [...plan.bodies, body('Cat', 'regular', 1)] });
    // The Ant: 3 frames, a half; the Cat: 1 frame, the whole. The Bee: 2 frames, at 2 L, from a half to the whole.
    expect(g.bodies.find((b) => b.name === 'Bee' && b.kind === 'regular')).toMatchObject({ label: FORECAST, frames: 2, low: 1600, high: 3200, like: ['Ant', 'Cat'] });
  }, OWN_MS);

  it('a kind the pack holds none of is UNKNOWN and stands in no sum', () => {
    expect(of('Giant Ant', 'giant')).toMatchObject({ label: UNKNOWN, frames: null, low: null, high: null });
    expect(f.unknown).toEqual(['Giant Ant']);
    const counted = f.bodies.filter((b) => b.label !== UNKNOWN).reduce((n, b) => n + (b.low ?? 0), 0);
    expect(f.whole.frames.low).toBe(1600 + counted);
    expect(f.whole.measured).toBe(1600 + 600 + 800 + 4800);
  }, OWN_MS);

  it('the land whole is its ground and every counted body, as sheets at the pack\'s fill', () => {
    const frames = 1600 + 600 + 800 + 2400 + 800 + 4800 + 4800 + 19200;
    expect(f.whole.frames).toEqual({ low: frames, high: frames });
    expect(f.whole.sheets).toEqual({ low: Math.round(frames / f.fill), high: Math.round(frames / f.fill) });
  }, OWN_MS);

  it('a regular\'s tougher form is a body of the plan\'s list of a kind of its own: found in a pack by the regular\'s look and form and a picture further than the plain row\'s, forecast from the regulars where no pack holds one', () => {
    // RULED (the lead's mail of Dec 5, 2026, 3:31 PM MT: "the two tougher parts say the REGULARS form in the
    // tougher tiers picture"; the knight's painter's yes of 3:39 PM MT to the word: "a kind of its own, found by
    // look, form `regular` and a `picture` further than the plain row's"). The made rows' pictures are this
    // file's own numbers: the plain row carries no word, the further one a number over any first.
    const further = 7;
    const tough = (name: string, lengthL: number) => body(name, 'tougherForm', lengthL);
    const listed = { ...plan, bodies: [...plan.bodies, tough('Ant', 1), tough('Bee', 2)] };
    const at = (g: ReturnType<typeof forecastOfLand>, name: string, kind: string) => g.bodies.find((b) => b.name === name && b.kind === kind)!;
    // No pack holds one: both are forecast from the regulars (the Ant: 3 frames, a half of its square), each at its own drawn length.
    const none = forecastOfLand(pack, listed);
    expect(at(none, 'Ant', 'tougherForm')).toMatchObject({ label: FORECAST, frames: 3, low: 600, high: 600, like: ['Ant'] });
    expect(at(none, 'Bee', 'tougherForm')).toMatchObject({ label: FORECAST, frames: 3, low: 2400, high: 2400, like: ['Ant'] });
    // They stand in the land's own pack, beside the plain forms (pipeline/art/PACK.md l.150; the lead's yes of 3:27 PM MT: "both in the land whole").
    expect(none.land.frames).toEqual({ low: f.land.frames.low + 3000, high: f.land.frames.high + 3000 });
    // A pack that holds the Ant's, its row laid BEFORE the plain one's: the tougher form is MEASURED by its own
    // part, the plain form by its own, and the Bee's is forecast from the Ant's tougher form (one frame, its whole square).
    const row = { kind: 'enemy', look: 'enemy_zz_ant', form: 'regular', part: 'body-zz-ant-tougher', picture: further };
    const held = { ...pack, parts: { ...pack.parts, 'body-zz-ant-tougher': { sizeL: 1 } }, frames: { ...pack.frames, 'body-zz-ant-tougher/move-1': frame(10, 10) }, looks: [row, ...pack.looks] };
    const one = forecastOfLand(held, listed);
    expect(at(one, 'Ant', 'tougherForm')).toMatchObject({ label: MEASURED, frames: 1, low: 400, high: 400, part: 'body-zz-ant-tougher' });
    expect(at(one, 'Ant', 'regular')).toMatchObject({ label: MEASURED, frames: 3, low: 600, high: 600, part: 'body-zz-ant' });
    expect(at(one, 'Bee', 'tougherForm')).toMatchObject({ label: FORECAST, frames: 1, low: 1600, high: 1600, like: ['Ant'] });
    expect(at(one, 'Bee', 'regular')).toMatchObject({ label: FORECAST, frames: 3, low: 2400, high: 2400, like: ['Ant'] });
    expect(one.unlisted.parts).toEqual([]);
    // THE OTHER END: a plan's list without the kind leaves that part among the unlisted, and the plain form is still its own part's.
    const short = forecastOfLand(held, plan);
    expect(short.unlisted.parts).toEqual(['body-zz-ant-tougher']);
    expect(at(short, 'Ant', 'regular')).toMatchObject({ label: MEASURED, part: 'body-zz-ant' });
    // A pack whose only row of the look and form carries a picture holds the plain form by it, and no tougher one.
    const lone = { ...pack, looks: pack.looks.map((l) => (l.part === 'body-zz-ant' ? { ...l, picture: further } : l)) };
    expect(at(forecastOfLand(lone, listed), 'Ant', 'regular')).toMatchObject({ label: MEASURED, part: 'body-zz-ant' });
    expect(at(forecastOfLand(lone, listed), 'Ant', 'tougherForm')).toMatchObject({ label: FORECAST });
  }, OWN_MS);

  it('by level: the land\'s own pack keeps the ground, the regulars and the elite forms; each boss, giant and the lord is loaded with the levels that name it', () => {
    const land = 1600 + 600 + 800 + 2400 + 800;
    expect(f.land.frames).toEqual({ low: land, high: land });
    expect(f.levels).toEqual([
      { level: 1, big: ['Ox', 'Giant Ant'], unknown: ['Giant Ant'], frames: { low: land + 4800, high: land + 4800 }, sheets: { low: Math.round((land + 4800) / f.fill), high: Math.round((land + 4800) / f.fill) }, noFlash: expect.anything() },
      { level: 2, big: ['Ox', 'Yak', 'Lord Zed'], unknown: [], frames: { low: land + 28800, high: land + 28800 }, sheets: { low: Math.round((land + 28800) / f.fill), high: Math.round((land + 28800) / f.fill) }, noFlash: expect.anything() },
    ]);
    expect(f.heaviest.level).toBe(2);
  }, OWN_MS);

  it('the flash made at the draw: a level without the frames named flash, MEASURED where the pack holds the body and by its kind\'s share where it does not', () => {
    // Without flash: the ground 1600; Ant 400, its elite 800; Bee 1600, its elite 800; Ox 2400, Yak 2400, the lord 9600.
    const land = 1600 + 400 + 800 + 1600 + 800;
    expect(f.levels[1]!.noFlash).toEqual({ low: Math.round((land + 2400 + 2400 + 9600) / f.fill), high: Math.round((land + 2400 + 2400 + 9600) / f.fill) });
    expect(f.heaviest.noFlash).toEqual(f.levels[1]!.noFlash);
  }, OWN_MS);

  it('every line of it is a comment of the ledger that names MEASURED, FORECAST or UNKNOWN, and says it judges nothing', () => {
    const lines = forecastLines(f, { besideBytes: 1000, dangerMb: DANGER_MB });
    expect(lines.length).toBeGreaterThan(plan.bodies.length);
    for (const line of lines) expect(line.startsWith('# forecast\t'), line).toBe(true);
    expect(lines[0]).toContain('judges nothing');
    for (const b of plan.bodies) expect(lines.some((l) => l.includes(`\t${b.name}\t`) && l.includes(`\t${b.kind}\t`) && [MEASURED, FORECAST, UNKNOWN].some((w) => l.includes(`\t${w}\t`))), `${b.name} ${b.kind}`).toBe(true);
    expect(lines.some((l) => l.includes(`\t${UNKNOWN}\t`) && l.includes('Giant Ant'))).toBe(true);
    // Beside a land the ledger counts what its peak holds less the land: the heaviest level stands beside it.
    expect(lines.some((l) => l.includes('beside') && l.includes(`of ${DANGER_MB} MB`))).toBe(true);
  }, OWN_MS);

  // RULED (the lead's mail of Dec 4, 2026, 8:33 PM MT): the played check "writes what stands BESIDE THE LAND
  // at its highest count into the ledger as a measured row ... judged against 290 MB on the iPad". The forecast
  // says where the heaviest level would stand beside that measured number; it judges nothing, as every line of it.
  it('with the played row, one line more: the heaviest level beside what the played ride held beside its land, of the tripwire; without the row, the lines as they were', () => {
    const bare = forecastLines(f, { besideBytes: 1000, dangerMb: DANGER_MB });
    const held = 2_000_000;
    const lines = forecastLines(f, { besideBytes: 1000, dangerMb: DANGER_MB, played: { bytes: held, window: 'slate', tripwireMb: TRIPWIRE.mb } });
    expect(lines.slice(0, bare.length)).toEqual(bare);
    expect(lines.length).toBe(bare.length + 1);
    const last = lines.at(-1)!;
    const tenths = (bytes: number) => (bytes / 1_000_000).toFixed(1);
    expect(last.startsWith(`# forecast\t${f.code}\t${FORECAST}\t`), last).toBe(true);
    expect(last).toContain(`the heaviest level, ${f.heaviest.level}, beside the ${tenths(held)} MB the played ride held beside its land (slate)`);
    expect(last).toContain(`${tenths(f.heaviest.sheets.high + held)} MB of the tripwire of ${TRIPWIRE.mb} MB\twith the flash made at the draw `);
    expect(last.endsWith(`${tenths(f.heaviest.noFlash.high + held)} MB of the tripwire of ${TRIPWIRE.mb} MB`), last).toBe(true);
  }, OWN_MS);

  it('the plan\'s list of a land is read from the carried data: every body of its roster, an elite form of the regulars the plan\'s elite slots name and of no other, every giant and boss its levels name, and its lord', () => {
    const rosters = json('src/data/rosters.json'), levels = json('src/data/levels.json'), table = json('src/data/plan-tables/BALANCE-feel.json'), slots = json('src/data/plan-tables/ENEMIES-behaviours.json');
    const code = rosters.lands[0].code as string;
    const p = planOfLand(code, { rosters, levels, table, slots });
    const names = (kind: string) => p.bodies.filter((b) => b.kind === kind).map((b) => b.name);
    const roster = rosters.lands[0].bodies.map((b: { name: string }) => b.name) as string[];
    expect([...names('regular'), ...names('namedElite')].sort()).toEqual([...roster].sort());
    // The elite forms (the lead's ruling of Dec 4, 2026, 4:23 PM MT: "mend the forecast to the plan's table";
    // game-plan/ENEMIES-behaviours.md, "Boss boundaries and elite cadence": the slots' letters by level, and the
    // bodies of the letters by land; the letters that begin with E are the named elites, the others regulars
    // in their elite form). The same two tables the director reads (src/sim/director/plan.ts, eliteSlotBodies).
    type Table = { header: string[]; rows: string[][] };
    const letters = (slots.tables as Table[]).find((t) => t.header[0] === 'Level' && t.header.some((h) => h.startsWith('Slot ')))!;
    const byLand = (slots.tables as Table[]).find((t) => t.header[0] === 'Land' && t.header.some((h) => h.startsWith('E1')))!;
    const row = byLand.rows.find((r) => r[0] === code)!;
    const asked = [...new Set(letters.rows.flatMap((r) => r.slice(1)))].filter((letter) => !letter.startsWith('E'));
    const formed = asked.map((letter) => row[byLand.header.findIndex((h) => h.split(',')[0]!.trim() === letter)]!);
    expect(formed.length).toBeGreaterThan(0);
    expect([...names('eliteForm')].sort()).toEqual([...new Set(formed)].sort());
    for (const name of names('eliteForm')) expect(names('regular'), name).toContain(name);
    // A regular no slot names has no elite form in the plan: it stands in no pack and in no sum.
    const unnamed = names('regular').filter((name) => !formed.includes(name));
    for (const name of unnamed) expect(p.bodies.some((b) => b.name === name && b.kind === 'eliteForm'), name).toBe(false);
    // The tougher forms (game-plan/GAME-PLAN-systems.md l.453: "the tougher tier from level 6. The roster file owns
    // which"): every regular whose row of the roster holds a line that begins with the roster's word, drawn as
    // long as its regular, and no other body; a roster without the line gives none.
    type Row = { name: string; lines?: Record<string, unknown> };
    const tiered = (rosters.lands[0].bodies as Row[]).filter((b) => Object.keys(b.lines ?? {}).some((line) => line.startsWith(TOUGHER_LINE))).map((b) => b.name);
    expect(names('tougherForm').length).toBeGreaterThan(0);
    expect([...names('tougherForm')].sort()).toEqual(tiered.filter((name) => names('regular').includes(name)).sort());
    for (const b of p.bodies.filter((x) => x.kind === 'tougherForm')) expect(b.lengthL, b.name).toBe(p.bodies.find((x) => x.kind === 'regular' && x.name === b.name)!.lengthL);
    const bare = { lands: rosters.lands.map((l: { bodies: Row[] }) => ({ ...l, bodies: l.bodies.map((b) => ({ ...b, lines: Object.fromEntries(Object.entries(b.lines ?? {}).filter(([line]) => !line.startsWith(TOUGHER_LINE))) })) })) };
    expect(planOfLand(code, { rosters: bare, levels, table, slots }).bodies.some((b) => b.kind === 'tougherForm')).toBe(false);
    // The red control: slots that name one letter give one form; a letter whose body is no regular of the roster is refused aloud.
    const one = { tables: [{ header: letters.header, rows: [[letters.rows[0]![0]!, ...letters.rows[0]!.slice(1).map(() => asked[0]!)]] }, byLand] };
    expect(planOfLand(code, { rosters, levels, table, slots: one }).bodies.filter((b) => b.kind === 'eliteForm').map((b) => b.name)).toEqual([formed[0]]);
    const wrong = { tables: [letters, { header: byLand.header, rows: [row.map((cell, i) => (i === 0 ? cell : 'No Such Body'))] }] };
    expect(() => planOfLand(code, { rosters, levels, table, slots: wrong })).toThrow('No Such Body');
    expect(() => planOfLand(code, { rosters, levels, table, slots: { tables: [] } })).toThrow('elite slots');
    const land = levels.lands.find((l: { code: string }) => l.code === code);
    const fights = land.levels.flatMap((l: { fights: { cardName?: string; giantOf?: unknown }[] }) => l.fights);
    const named = (giant: boolean) => [...new Set(fights.filter((x: { cardName?: string; giantOf?: unknown }) => x.cardName && (x.giantOf !== undefined) === giant).map((x: { cardName: string }) => x.cardName))].sort();
    expect(names('giant').sort()).toEqual(named(true));
    expect(names('boss').sort()).toEqual(named(false));
    expect(names('lord')).toEqual([land.lord.name]);
    expect(p.levels.map((l) => l.level)).toEqual(land.levels.map((l: { level: number }) => l.level));
    // Every body has a drawn length of the plan's table, and the bodies the land's pack holds are found by their looks.
    for (const b of p.bodies) expect(b.lengthL, b.name).toBeGreaterThan(0);
    // MENDED Dec 5, 2026 (the sheets' builder's mail of 2:08 PM MT: on the T49 pack a boss's standard is a part of
    // its own, a look of kind enemy whose form is the director's form of a boss's part; this clause counted
    // every look of kind enemy as a body of the plan's list, one too many). A look of kind enemy is a body of
    // the plan's list, MEASURED, or, where its form is one no kind of the plan's list carries, its part is one
    // the forecast names among "bodies of the pack the plan's list does not name": each look once, none lost,
    // none both.
    type Look = { kind: string; look: string; form: string; part: string };
    const accounted = (pack: { looks: Look[] }) => {
      const f = forecastOfLand(pack, p);
      const looks = pack.looks.filter((l) => l.kind === 'enemy');
      const measured = f.bodies.filter((b) => b.label === MEASURED);
      const unlisted = looks.filter((l) => f.unlisted.parts.includes(l.part));
      // Each look once: a look whose part is a measured body's and is named unlisted too, or is neither, is a fault of the forecast.
      for (const l of looks) expect(Number(measured.some((b) => b.part === l.part)) + Number(unlisted.includes(l)), `${l.look} ${l.form} ${l.part}`).toBe(1);
      // NOTHING IS LOOSENED: a look of a form a kind of the plan's list carries is a body of the list, MEASURED, as before
      // the mend; only a look of a form no kind carries (a boss's part of its own) may stand among the unlisted.
      for (const l of unlisted) expect(Object.values(KINDS), `${l.look} ${l.form} ${l.part}: a look of a form of the plan's list that the plan's list does not name`).not.toContain(l.form);
      return { f, looks, measured, unlisted };
    };
    const tree = json(`public/assets/${code.toLowerCase()}/pack.json`);
    const { f: real, looks: held, measured, unlisted } = accounted(tree);
    expect(measured).toHaveLength(held.length - unlisted.length);
    // A made pack: the tree's own, with one more look of a body it holds, of a form no kind of the plan's list
    // carries, on a part of its own (one frame, the size of a frame the pack holds).
    const [frameId, frame] = Object.entries(tree.frames as Record<string, object>)[0]!;
    const own = `${frameId.slice(0, frameId.indexOf('/'))}-made-part`;
    const made = { ...tree, frames: { ...tree.frames, [`${own}/made_0`]: frame }, parts: { ...tree.parts, [own]: tree.parts[held[0]!.part] }, looks: [...tree.looks, { ...held[0]!, form: 'a made form', part: own }] };
    const more = accounted(made);
    expect(more.looks).toHaveLength(held.length + 1);
    expect(more.f.unlisted.parts).toContain(own);
    // The made look is no body of the plan's list and is named unlisted: the measured bodies are those of the tree's pack, no one more.
    expect(more.unlisted.map((l) => l.part)).toEqual([...unlisted.map((l) => l.part), own]);
    expect(more.measured).toHaveLength(measured.length);
    expect(more.measured).toHaveLength(more.looks.length - more.unlisted.length);
    // THE OTHER END: the same look under a form of the plan's list (a second body of a kind, which the list does not name) is refused, as before the mend.
    expect(() => accounted({ ...made, looks: [...tree.looks, { ...held[0]!, form: Object.values(KINDS)[0]!, look: `${held[0]!.look}_made`, part: own }] })).toThrow('a look of a form of the plan\'s list that the plan\'s list does not name');
    // A measured body's drawn length in the plan is its part's in the pack: the plan's list and the painters' parts agree.
    for (const b of real.bodies.filter((x) => x.label === MEASURED)) expect(b.lengthL, `${b.name} ${b.kind}`).toBe(b.packLengthL);
  }, OWN_MS);

  it('the ledger holds the forecast of every land that has a pack, under its sums, and it moves no sum, no peak and no fault of the ledger', () => {
    const m = measure();
    const text = ledgerText(m);
    const lines = text.split('\n');
    const first = lines.findIndex((l) => l.startsWith('# forecast\t'));
    expect(first).toBeGreaterThan(lines.findIndex((l) => l.startsWith('# peak\t')));
    expect(readFileSync(resolve(root, LEDGER), 'utf8')).toBe(text);
    const bare = measure({ forecasts: [] });
    expect(bare.peakBytes).toBe(m.peakBytes);
    expect(bare.faults).toEqual(m.faults);
    expect(ledgerText(bare).split('\n').some((l) => l.startsWith('# forecast'))).toBe(false);
    expect(text.replace(/^# forecast\t.*\n/gm, '')).toBe(ledgerText(bare));
  }, OWN_MS);
});

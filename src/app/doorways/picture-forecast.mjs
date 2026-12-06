// The forecast of a land whole, a part of the ledger of picture memory (src/app/doorways/picture-memory.mjs).
// RULED (the lead's mails of Dec 4, 2026, 1:21 PM and 1:28 PM MT): "hold that sum in the ledger as the forecast
// of land 1 whole from now on, with every part named MEASURED or FORECAST"; "the forecast as lines of its own
// under the sums in pipeline/PICTURE-MEMORY.tsv that judge nothing today, each part MEASURED or FORECAST; the
// level rows that judge come with the sheets' builder's packs."
//
// What it reads: the land's pack (its scale, its sheets, its parts' drawn lengths, its frames and its looks)
// and the plan's list of the land in the carried data (the roster's bodies, the levels' fights, the lord, and
// the table of drawn lengths). No number of the game is typed here.
//
// What it says:
// - A body the pack holds is MEASURED: the pixels of its frames, at a byte a channel.
// - A body the plan lists and the pack does not hold is FORECAST from the pack's bodies of its kind: the mean
//   of their frames, and the share of its square (the drawn length at the pack's scale, squared) a frame of
//   theirs fills, from the least of them to the most, at this body's own drawn length. A model, not a measure.
// - A kind the pack holds none of is UNKNOWN and stands in no sum.
// - As sheets: the frames' bytes over the pack's fill (its frames' pixels of its sheets' pixels) today.
// - The levers RULED at 1:21 PM MT: (2) "every boss, every giant and the lord is a pack of its own, loaded
//   with the level by the data's own list before the ride begins ...; the land's pack keeps the floor, the
//   props, the walls, the regulars and the elite forms"; (3) "the flash made at the draw from the body's own
//   key": a level is told with and without the frames named flash.
//
// PICKS of mine, each a reading where the plan's data names no rule:
// - A named elite stays in the land's own pack (the ruling's list names neither side for it; it comes by the
//   level's clock as the elite forms do).
// - (MENDED Dec 4, 2026, the lead's ruling of 4:23 PM MT: "the plan names an elite form for four regulars, not
//   ten ... mend the forecast to the plan's table". This list held an elite form of every regular, a pick of
//   mine that the plan's table does not bear.) A regular has an elite form where the plan's elite slots name it
//   and nowhere else: game-plan/ENEMIES-behaviours.md, "Boss boundaries and elite cadence", the slots' letters
//   by level and the bodies of the letters by land, read from the carried plan-tables as the director reads
//   them (src/sim/director/plan.ts, eliteSlotBodies). The letters that begin with E are the named elites. The
//   same ruling: the forms "stay in the land's own pack, the six unnamed stand in no pack, no form by level".
// - A regular's class in the table of drawn lengths (game-plan/BALANCE-feel.md, read from the carried
//   plan-tables) is its health class; where its size tier names one class alone and that class is drawn
//   longer, the longer stands (a forecast errs to the heavier).
// - The lord, of whose kind no pack holds a body, is forecast from the bosses at the lord's drawn length.
// - (Dec 5, 2026; the lead's mail of 3:31 PM MT, and the knight's painter's yes of 3:39 PM MT to the word.) A
//   regular's tougher form is a body of a kind of its own: every regular whose row of the roster holds the line
//   of the tougher tier (game-plan/GAME-PLAN-systems.md l.453: "the tougher tier from level 6. The roster file
//   owns which"); a named elite's line of that name is "paint only" and gives none. It is drawn as long as its
//   regular. A pack holds it as the regular's look and form in a picture further than the plain row's
//   (pipeline/art/PACK.md l.150: "the pack carries the word"); where no pack holds one it is forecast from the
//   regulars. It stands in the land's own pack beside the plain form (PACK.md l.150: both "in the land whole";
//   a level shows one of the two, so the land's sum errs to the heavier).
// - A frame is of the flash when its name in its part begins with "flash".
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHANNELS, PACK_FILE, SHIPS, landCodes, mb } from './picture-memory.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const MEASURED = 'MEASURED';
export const FORECAST = 'FORECAST';
export const UNKNOWN = 'UNKNOWN';
/**
 * The kinds of a land's bodies, each with the form its look carries in a pack. The lord's look carries the form
 * of a boss (the sheets' builder's mail of Dec 5, 2026, 9:26 AM MT: Castellan Vane's row reads `boss`; "the lord
 * is then found by his look, as the Siege-Breaker Ogre is"): his look's name is his own, so no boss is taken for him.
 */
export const KINDS = { regular: 'regular', eliteForm: 'elite', tougherForm: 'regular', namedElite: 'namedElite', giant: 'giant', boss: 'boss', lord: 'boss' };
/** The kinds whose row in a pack is the look and form of another kind in a picture further than that kind's own row. */
const FURTHER = ['tougherForm'];
/** How the roster's line of a regular's tougher tier begins (src/data/rosters.json, a body's `lines`). */
export const TOUGHER_LINE = 'Tougher tier';
/** The kinds that are a pack of their own, loaded with a level. */
export const BY_LEVEL = ['giant', 'boss', 'lord'];
/** The kind a kind is forecast from where a pack holds none of its own. */
const LIKE = { lord: 'boss', tougherForm: 'regular' };
const FLASH = 'flash';
// The plan's own names: the classes of game-plan/BALANCE-feel.md's table and its columns.
const CLASS = { eliteForm: 'Elite', namedElite: 'Elite', giant: 'Giant', boss: 'Boss', lord: 'Lord' };
const COLUMNS = { name: 'Enemy class', tier: 'Size tier', drawn: 'Drawn length (L)' };

/** The look a body of a land carries in a pack: `enemy_<land>_<its name in small letters, a line for every gap>`. */
export function lookOf(code, name) {
  return `enemy_${code.toLowerCase()}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')}`;
}

/**
 * The regulars of a land that the plan's elite slots name, in the slots' order, each once: the two tables of
 * game-plan/ENEMIES-behaviours.md ("Boss boundaries and elite cadence"), the letters of the slots by level and
 * the bodies of the letters by land. The letters that begin with E are the named elites and are left out.
 */
export function eliteFormNames(code, slots) {
  const tables = slots?.tables ?? [];
  const letters = tables.find((t) => t.header[0] === 'Level' && t.header.some((h) => h.startsWith('Slot ')));
  const bodies = tables.find((t) => t.header[0] === 'Land' && t.header.some((h) => h.startsWith('E1')));
  const land = bodies?.rows.find((r) => r[0] === code);
  if (!letters || !bodies || !land) throw new Error(`The carried plan tables hold no elite slots for ${code}.`);
  const names = [];
  for (const row of letters.rows) {
    for (const letter of row.slice(1)) {
      if (letter.startsWith('E')) continue;
      const name = land[bodies.header.findIndex((h) => h.split(',')[0].trim() === letter)];
      if (!name) throw new Error(`The carried plan tables hold no body for the elite slot letter ${letter} of ${code}.`);
      if (!names.includes(name)) names.push(name);
    }
  }
  return names;
}

/** The plan's list of a land: its bodies (name, kind, drawn length, look) and its levels' big bodies. */
export function planOfLand(code, { rosters, levels, table, slots }) {
  const rows = table.tables.find((t) => t.header.includes(COLUMNS.drawn));
  if (!rows) throw new Error(`The carried plan tables hold no table with the column "${COLUMNS.drawn}".`);
  const at = (column) => rows.header.indexOf(column);
  const classes = rows.rows.map((r) => ({ name: r[at(COLUMNS.name)], tier: Number.parseFloat(r[at(COLUMNS.tier)]), drawn: Number(r[at(COLUMNS.drawn)]) }));
  const drawn = (name) => {
    const row = classes.find((c) => c.name === name);
    if (!row || !(row.drawn > 0)) throw new Error(`The table of drawn lengths holds no class "${name}".`);
    return row.drawn;
  };
  const roster = rosters.lands.find((l) => l.code === code);
  const land = levels.lands.find((l) => l.code === code);
  if (!roster || !land) throw new Error(`The carried data holds no land ${code}.`);
  const body = (name, kind, lengthL) => ({ name, kind, lengthL, look: lookOf(code, name) });
  const bodies = [], forms = [], tougher = [];
  const formed = eliteFormNames(code, slots);
  for (const b of roster.bodies) {
    const health = b.fields?.Stats?.classes?.health?.class;
    if (health === CLASS.namedElite) { bodies.push(body(b.name, 'namedElite', drawn(CLASS.namedElite))); continue; }
    const ofTier = classes.filter((c) => c.tier === b.fields?.Size?.times);
    const lengthL = Math.max(drawn(health), ofTier.length === 1 ? ofTier[0].drawn : 0);
    bodies.push(body(b.name, 'regular', lengthL));
    if (Object.keys(b.lines ?? {}).some((line) => line.startsWith(TOUGHER_LINE))) tougher.push(body(b.name, 'tougherForm', lengthL));
    if (formed.includes(b.name)) forms.push(body(b.name, 'eliteForm', drawn(CLASS.eliteForm)));
  }
  for (const name of formed) if (!forms.some((f) => f.name === name)) throw new Error(`The plan's elite slots of ${code} name "${name}", and its roster holds no regular of that name.`);
  const regulars = bodies.filter((b) => b.kind === 'regular'), named = bodies.filter((b) => b.kind === 'namedElite');
  const big = new Map();
  const byLevel = land.levels.map((l) => {
    const names = [];
    for (const fight of l.fights) {
      const kind = fight.lord === true ? 'lord' : fight.giantOf !== undefined ? 'giant' : 'boss';
      const name = kind === 'lord' ? land.lord?.name : fight.cardName;
      if (typeof name !== 'string' || name === '') throw new Error(`Level ${l.level} of ${code} holds a fight without a name: ${JSON.stringify(fight).slice(0, 200)}`);
      if (!big.has(name)) big.set(name, body(name, kind, drawn(CLASS[kind])));
      if (!names.includes(name)) names.push(name);
    }
    return { level: l.level, big: names };
  });
  const bigOf = (kind) => [...big.values()].filter((b) => b.kind === kind);
  return { code, bodies: [...regulars, ...forms, ...tougher, ...named, ...BY_LEVEL.flatMap(bigOf)], levels: byLevel };
}

const span = (low, high) => ({ low, high });
const add = (a, b) => span(a.low + b.low, a.high + b.high);

/** The forecast of one land: `pack` is its pack's json, `plan` the plan's list of it (planOfLand). */
export function forecastOfLand(pack, plan) {
  const pixel = CHANNELS.length;
  const parts = new Map();
  for (const [id, f] of Object.entries(pack.frames)) {
    const cut = id.indexOf('/');
    const name = id.slice(0, cut);
    const part = parts.get(name) ?? { name, frames: 0, bytes: 0, flash: 0 };
    part.frames += 1;
    part.bytes += f.w * f.h * pixel;
    if (id.slice(cut + 1).startsWith(FLASH)) part.flash += f.w * f.h * pixel;
    parts.set(name, part);
  }
  const sheets = pack.sheets.reduce((n, s) => n + s.width * s.height * pixel, 0);
  const all = [...parts.values()].reduce((n, p) => n + p.bytes, 0);
  const fill = all / sheets;
  const looks = pack.looks.filter((l) => l.kind === 'enemy');
  const square = (lengthL, name) => (lengthL * (pack.parts[name]?.pxPerL ?? pack.pxPerL)) ** 2 * pixel;

  // The bodies the pack holds, each by its look and form. Where a look and form has more rows than one, they
  // are told apart by the word `picture`: the plain row is the one without the word, or with the least; a kind
  // of a further picture is the first row after it that carries a picture further than the plain row's.
  const wordless = (l) => l.picture === undefined || l.picture === null;
  const byPicture = (a, b) => (wordless(a) ? (wordless(b) ? 0 : -1) : wordless(b) ? 1 : a.picture - b.picture);
  const rowOf = (b) => {
    const rows = looks.filter((l) => l.look === b.look && l.form === KINDS[b.kind]).sort(byPicture);
    if (!FURTHER.includes(b.kind)) return rows[0];
    return rows.find((l, i) => i > 0 && !wordless(l) && (wordless(rows[0]) || l.picture > rows[0].picture));
  };
  const taken = new Set();
  const bodies = plan.bodies.map((b) => {
    const look = rowOf(b);
    const part = look ? parts.get(look.part) : undefined;
    if (!part) return { ...b };
    taken.add(part.name);
    const packLengthL = pack.parts[part.name].sizeL;
    return { ...b, label: MEASURED, part: part.name, frames: part.frames, low: part.bytes, high: part.bytes, flashLow: part.flash, flashHigh: part.flash, packLengthL, share: part.bytes / part.frames / square(packLengthL, part.name) };
  });
  // The others, from the pack's bodies of their kind.
  for (const b of bodies) {
    if (b.label === MEASURED) continue;
    const of = (kind) => bodies.filter((x) => x.label === MEASURED && x.kind === kind);
    const like = of(b.kind).length > 0 ? of(b.kind) : of(LIKE[b.kind]);
    if (like.length === 0) { Object.assign(b, { label: UNKNOWN, frames: null, low: null, high: null, flashLow: null, flashHigh: null, like: [] }); continue; }
    const frames = Math.round(like.reduce((n, x) => n + x.frames, 0) / like.length);
    const shares = like.map((x) => x.share);
    const flash = like.reduce((n, x) => n + x.flashLow, 0) / like.reduce((n, x) => n + x.low, 0);
    const at = (share) => Math.round(frames * share * square(b.lengthL));
    const low = at(Math.min(...shares)), high = at(Math.max(...shares));
    Object.assign(b, { label: FORECAST, frames, low, high, flashLow: Math.round(low * flash), flashHigh: Math.round(high * flash), like: like.map((x) => x.name) });
  }
  for (const b of bodies) delete b.share;

  // The ground (the parts of no enemy's look) and the enemies' parts the plan's list does not name.
  const enemyParts = new Set(looks.map((l) => l.part));
  const rest = [...parts.values()].filter((p) => !taken.has(p.name));
  const sumOf = (list) => ({ parts: list.map((p) => p.name), frames: list.reduce((n, p) => n + p.frames, 0), bytes: list.reduce((n, p) => n + p.bytes, 0) });
  const ground = sumOf(rest.filter((p) => !enemyParts.has(p.name)));
  const unlisted = sumOf(rest.filter((p) => enemyParts.has(p.name)));
  const unlistedFlash = rest.filter((p) => enemyParts.has(p.name)).reduce((n, p) => n + p.flash, 0);

  const counted = bodies.filter((b) => b.label !== UNKNOWN);
  const framesOf = (list) => list.reduce((n, b) => add(n, span(b.low, b.high)), span(0, 0));
  const flashOf = (list) => list.reduce((n, b) => add(n, span(b.flashLow, b.flashHigh)), span(0, 0));
  const asSheets = (s) => span(Math.round(s.low / fill), Math.round(s.high / fill));
  const less = (a, b) => span(a.low - b.low, a.high - b.high);
  const fixed = span(ground.bytes + unlisted.bytes, ground.bytes + unlisted.bytes);
  const whole = add(fixed, framesOf(counted));
  const mine = counted.filter((b) => !BY_LEVEL.includes(b.kind));
  const landFrames = add(fixed, framesOf(mine));
  const landFlash = add(span(unlistedFlash, unlistedFlash), flashOf(mine));
  const levels = plan.levels.map((l) => {
    const big = l.big.map((name) => bodies.find((b) => b.name === name && BY_LEVEL.includes(b.kind)));
    const known = big.filter((b) => b && b.label !== UNKNOWN);
    const frames = add(landFrames, framesOf(known));
    return { level: l.level, big: l.big, unknown: l.big.filter((name, i) => !big[i] || big[i].label === UNKNOWN), frames, sheets: asSheets(frames), noFlash: asSheets(less(frames, add(landFlash, flashOf(known)))) };
  });
  const heaviest = levels.reduce((a, b) => (a === null || b.sheets.high > a.sheets.high ? b : a), null);
  return {
    code: plan.code, pxPerL: pack.pxPerL, fill, ground, unlisted, bodies,
    unknown: bodies.filter((b) => b.label === UNKNOWN).map((b) => b.name),
    whole: { measured: fixed.low + framesOf(bodies.filter((b) => b.label === MEASURED)).low, frames: whole, sheets: asSheets(whole) },
    land: { frames: landFrames, sheets: asSheets(landFrames) },
    levels, heaviest,
  };
}

const words = (s, plus = 0) => (s.low === s.high ? mb(s.low + plus) : `${mb(s.low + plus)} to ${mb(s.high + plus)}`);

/**
 * The forecast's lines of the ledger, each a comment that begins `# forecast`. `besideBytes` is what the
 * ledger counts beside a land (its peak less the heavier of the menus and a land), `dangerMb` the plan's line.
 */
export function forecastLines(f, { besideBytes, dangerMb, played = null }) {
  const head = `# forecast\t${f.code}`;
  const out = [`${head}\tevery body the plan lists for the land, at the pack's scale (${f.pxPerL} px a L) and, as sheets, at its fill today (${f.fill.toFixed(3)} of the sheets' pixels are frames); judges nothing: no line of it moves a sum, the peak or a fault of this ledger`];
  out.push(`${head}\t${MEASURED}\tground\t${f.ground.parts.join(', ')}\t${f.ground.frames} frames\t${mb(f.ground.bytes)} MB`);
  if (f.unlisted.parts.length > 0) out.push(`${head}\t${MEASURED}\tbodies of the pack the plan's list does not name\t${f.unlisted.parts.join(', ')}\t${f.unlisted.frames} frames\t${mb(f.unlisted.bytes)} MB`);
  for (const b of f.bodies) {
    if (b.label === UNKNOWN) out.push(`${head}\t${UNKNOWN}\t${b.kind}\t${b.name}\tno frames known\tin no sum\tthe pack holds no body of its kind`);
    else out.push(`${head}\t${b.label}\t${b.kind}\t${b.name}\t${b.frames} frames\t${words(span(b.low, b.high))} MB\t${b.label === MEASURED ? b.part : `as ${b.like.join(', ')}, at ${b.lengthL} L`}`);
  }
  const lacking = f.unknown.length > 0 ? `\t${UNKNOWN} and in no sum: ${f.unknown.join(', ')}` : '';
  out.push(`${head}\t${FORECAST}\twhole\tthe frames ${words(f.whole.frames)} MB, ${mb(f.whole.measured)} MB of them ${MEASURED}\tas sheets ${words(f.whole.sheets)} MB${lacking}`);
  out.push(`${head}\t${FORECAST}\tthe land's own pack\tthe ground, the regulars, their elite forms and tougher forms, and the named elites\tas sheets ${words(f.land.sheets)} MB`);
  for (const l of f.levels) out.push(`${head}\t${FORECAST}\tlevel ${l.level}\tthe land's own pack and ${l.big.join(', ')}\tas sheets ${words(l.sheets)} MB\twith the flash made at the draw ${words(l.noFlash)} MB${l.unknown.length > 0 ? `\t${UNKNOWN} and in no sum: ${l.unknown.join(', ')}` : ''}`);
  if (f.heaviest) out.push(`${head}\t${FORECAST}\tthe heaviest level, ${f.heaviest.level}, beside the ${mb(besideBytes)} MB this ledger counts beside a land\t${words(f.heaviest.sheets, besideBytes)} MB of ${dangerMb} MB\twith the flash made at the draw ${words(f.heaviest.noFlash, besideBytes)} MB of ${dangerMb} MB`);
  // Beside what a ride was MEASURED to hold beside its land (the played row of the ledger), of that row's tripwire.
  if (f.heaviest && played) out.push(`${head}\t${FORECAST}\tthe heaviest level, ${f.heaviest.level}, beside the ${mb(played.bytes)} MB the played ride held beside its land (${played.window})\t${words(f.heaviest.sheets, played.bytes)} MB of the tripwire of ${played.tripwireMb} MB\twith the flash made at the draw ${words(f.heaviest.noFlash, played.bytes)} MB of the tripwire of ${played.tripwireMb} MB`);
  return out;
}

/** The forecast of every land that has a pack under the shipped folder. */
export function forecastsOf(root = ROOT, codes = landCodes()) {
  const json = (...path) => JSON.parse(readFileSync(join(root, ...path), 'utf8'));
  const data = { rosters: json('src', 'data', 'rosters.json'), levels: json('src', 'data', 'levels.json'), table: json('src', 'data', 'plan-tables', 'BALANCE-feel.json'), slots: json('src', 'data', 'plan-tables', 'ENEMIES-behaviours.json') };
  const out = [];
  for (const code of codes) {
    const file = join(root, SHIPS, 'assets', code.toLowerCase(), PACK_FILE);
    if (!existsSync(file)) continue;
    out.push(forecastOfLand(JSON.parse(readFileSync(file, 'utf8')), planOfLand(code, data)));
  }
  return out;
}

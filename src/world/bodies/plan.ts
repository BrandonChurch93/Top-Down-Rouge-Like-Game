// What the painted bodies read of the plan, every number by its name in src/data/ (or, for the few that
// src/data/ does not name, in plan-lines.json, made from game-plan/ by plan-lines.mjs). Nothing is typed.
import {
  catalogue, enemyAttackNumber, planTable, proseNumber, rosters, settingNumber, settingWord, settings, views,
} from '../../data/index';
import type { EnemyAttackCard, PlanFileTable, SettingName } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import type { CapRowName } from '../../sim/contract/types';
import planLinesJson from './plan-lines.json';

type LineName = keyof typeof planLinesJson.values;
/**
 * The lines the data names since DV16 (d79eb59, on main with T26): the code reads these from src/data by the
 * same names. plan-lines.json keeps them for the scripts that make the outline pair and the head's layer
 * (assets-src/<part>/derive.py, crest.py, which read no TypeScript); tests/world/bodies/painter.test.ts fails
 * where the two part.
 */
export const LINES_IN_DATA = [
  'tell_keys_min', 'tell_key_every_s', 'tell_last_key_share', 'hold_still_max_s', 'hold_shift_min_px',
  'edge_dark_rgb', 'edge_dark_L', 'edge_dark_inside_L', 'edge_dark_outside_max_L', 'edge_contour_alpha_pct',
  'edge_ivory_rgb', 'edge_ivory_L', 'contact_shadow_rgb', 'contact_shadow_w_L', 'contact_shadow_h_L',
  'contact_shadow_alpha_pct', 'contact_shadow_feather_L', 'enemy_contact_shadow_w_L',
] as const satisfies readonly (LineName & SettingName)[];
/**
 * Whether src/data holds a line under its own name (O173): then the code reads it there, with no edit of this
 * file on the day the data names another (the rim's, the ring's and the ice's lines are asked of the data's
 * painter under these names); tests/world/bodies/plan-names.test.ts holds the two to one value.
 */
export const lineInData = (name: LineName): name is LineName & SettingName => Object.hasOwn(settings, name);
/**
 * The data's name of a line, or nothing where the data does not name it. The readers below ask this and never
 * narrow the line's own name by `lineInData`: on the day src/data names every line, the type of "a line the data
 * does not name" is empty, and a prose arm that read a name so narrowed did not compile (TS2339 on `never`;
 * FOUND by the scene's agent on the union with the data's DV32, Dec 3, 2026, 11:37 PM MT). So the prose arm
 * reads by `LineName` whole and compiles with any count of the lines in the data, from none to all.
 */
const dataNameOf = (name: LineName): SettingName | undefined => (lineInData(name) ? name : undefined);

/** A number of the plan: by its name in src/data where the data names it, else from its line of prose (plan-lines.json: its file and line stand beside it). */
export function lineNumber(name: LineName): number {
  const inData = dataNameOf(name);
  if (inData !== undefined) return settingNumber(inData);
  const v: unknown = planLinesJson.values[name].value;
  if (typeof v !== 'number') throw new Error(`plan-lines.json: ${name} is no number`);
  return v;
}
/** A colour of the plan, as 0xRRGGBB: by its name in src/data (a setting of the kind `colour`) where the data names it, else from its line of prose. */
export function lineColour(name: LineName): number {
  const inData = dataNameOf(name);
  const v: unknown = inData !== undefined ? settingWord(inData) : planLinesJson.values[name].value;
  if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`${inData !== undefined ? 'src/data/settings.json' : 'plan-lines.json'}: ${name} is no colour`);
  return parseInt(v.slice(1), 16);
}

/** Whole hundredths in one: a unit of share, not a number of the game. */
const PER_CENT = 100;
/** Degrees in half a turn: a unit of angle, not a number of the game. */
const HALF_TURN_DEG = 180;

function table(file: 'ENEMIES-behaviours' | 'ENEMIES-animation' | 'BALANCE-feel', has: readonly string[]): PlanFileTable {
  const found = planTable(file).tables.filter((t) => has.every((h) => t.header.includes(h)));
  if (found.length !== 1) throw new Error(`The plan's file ${file} holds ${found.length} tables with the columns ${has.join(', ')}; one is read`);
  return found[0]!;
}
function cell(t: PlanFileTable, row: string, column: string): string {
  const at = t.header.indexOf(column);
  const rows = t.rows.filter((r) => r[0]?.startsWith(row));
  const text = rows[0]?.[at];
  if (at < 0 || rows.length !== 1 || text === undefined) throw new Error(`The plan's table ${t.id} holds no one cell "${row}" by "${column}"`);
  return text;
}
function numbers(text: string, re: RegExp, what: string): number[] {
  const m = re.exec(text);
  if (!m) throw new Error(`The plan's words "${text}" do not give ${what}`);
  return m.slice(1).map(Number);
}

/** The gaits from the slowest, in the order the Move row writes their pose rates (BALANCE.md, the speed classes). */
export const GAITS = ['Slow', 'Walk', 'Run', 'Sprint'] as const;
export type Gait = (typeof GAITS)[number];

/** The clip table of a regular (ENEMIES-behaviours.md, The animation set): counts of keys, rates and lengths. */
export interface RegularClips {
  moveKeys: number;
  /** Poses a second of the walk by the body's gait: regular_move_pose_rate_per_s. */
  movePoseRate: Record<Gait, number>;
  idleKeys: number;
  idlePoseRate: number;
  arrivalKeys: number;
  /** arrival_grace_s. */
  arrivalS: number;
  tellKeys: number;
  strikeKeys: number;
  recoveryKeys: number;
  hitKeys: number;
  hitS: number;
  deathKeys: number;
  deathS: number;
}

let regularClips: RegularClips | null = null;
export function regularClipTable(): RegularClips {
  if (regularClips) return regularClips;
  const t = table('ENEMIES-behaviours', ['Clip', 'Regular', 'Elite', 'Flier']);
  const of = (row: string) => cell(t, row, 'Regular');
  const [moveKeys] = numbers(of('Move'), /^(\d+) frames:/, 'the count of walk keys');
  const rates = numbers(of('Move'), /`regular_move_pose_rate_per_s` (\d+) frames\/s Slow, (\d+) Walk, (\d+) Run, (\d+) Sprint/, 'the pose rates of the gaits');
  const [idleKeys, idlePoseRate] = numbers(of('Idle'), /^(\d+) poses at (\d+) frames\/s/, 'the idle poses and their rate');
  const [arrivalKeys] = numbers(of('Arrival'), /^(\d+) frames over `arrival_grace_s`/, 'the count of arrival keys');
  const [tellKeys, strikeKeys, recoveryKeys] = numbers(of('Wind-up'), /^(\d+) \/ (\d+) \/ (\d+),/, 'the keys of wind-up, strike and recovery');
  const [hitKeys, hitS] = numbers(of('Hit'), /^(\d+) frames over ([\d.]+) s/, 'the hit keys and their time');
  const [deathKeys, deathS] = numbers(of('Death'), /^(\d+) over ([\d.]+) s/, 'the death keys and their time');
  regularClips = {
    moveKeys: moveKeys!,
    movePoseRate: { Slow: rates[0]!, Walk: rates[1]!, Run: rates[2]!, Sprint: rates[3]! },
    idleKeys: idleKeys!, idlePoseRate: idlePoseRate!,
    arrivalKeys: arrivalKeys!, arrivalS: settingNumber('arrival_grace_s'),
    tellKeys: tellKeys!, strikeKeys: strikeKeys!, recoveryKeys: recoveryKeys!,
    hitKeys: hitKeys!, hitS: hitS!, deathKeys: deathKeys!, deathS: deathS!,
  };
  return regularClips;
}

/**
 * The clip table of an elite (game-plan/ENEMIES-behaviours.md l.622 to l.629, the column Elite), read from the
 * table whole: `6 frames, 10 frames/s at Walk, 12 Run, 14 Sprint, 8 Slow` of the walk, `3 at 3 frames/s` of
 * the idle, `4 over arrival_grace_s`, `4 / 4 / 3` of wind-up, strike and recovery, `3 over 0.18 s` of the hit
 * and `4 over 0.44 s: impact, crest/shape breaks stance, weight goes down, slow rim goes dark` of the death.
 * The keys are the elite's own (assets-src/<part>-elite/own.json); the recovery's count is the regular's, and
 * its keys are the regular's still.
 * PICK (game-plan/ENEMIES-behaviours.md l.627, `4 / 4 / 3`: the recovery's count is the same in both columns):
 * an elite's recovery is played on the regular's three keys, no take of its own.
 */
let eliteClips: RegularClips | null = null;
export function eliteClipTable(): RegularClips {
  if (eliteClips) return eliteClips;
  const t = table('ENEMIES-behaviours', ['Clip', 'Regular', 'Elite', 'Flier']);
  const of = (row: string) => cell(t, row, ELITE_CLASS);
  // the Elite's cell writes the gaits in its own order: Walk, Run, Sprint, Slow
  const [moveKeys, walk, run, sprint, slow] = numbers(of('Move'), /^(\d+) frames, (\d+) frames\/s at Walk, (\d+) Run, (\d+) Sprint, (\d+) Slow/, 'the walk keys of an elite and the pose rates of the gaits');
  const [idleKeys, idlePoseRate] = numbers(of('Idle'), /^(\d+) at (\d+) frames\/s/, 'the idle poses of an elite and their rate');
  const [arrivalKeys] = numbers(of('Arrival'), /^(\d+) over `arrival_grace_s`/, 'the count of arrival keys of an elite');
  const [tellKeys, strikeKeys, recoveryKeys] = numbers(of('Wind-up'), /^(\d+) \/ (\d+) \/ (\d+),/, 'the keys of wind-up, strike and recovery of an elite');
  const [hitKeys, hitS] = numbers(of('Hit'), /^(\d+) over ([\d.]+) s/, 'the hit keys of an elite and their time');
  const [deathKeys, deathS] = numbers(of('Death'), /^(\d+) over ([\d.]+) s/, 'the death keys of an elite and their time');
  eliteClips = {
    moveKeys: moveKeys!,
    movePoseRate: { Slow: slow!, Walk: walk!, Run: run!, Sprint: sprint! },
    idleKeys: idleKeys!, idlePoseRate: idlePoseRate!,
    arrivalKeys: arrivalKeys!, arrivalS: settingNumber('arrival_grace_s'),
    tellKeys: tellKeys!, strikeKeys: strikeKeys!, recoveryKeys: recoveryKeys!,
    hitKeys: hitKeys!, hitS: hitS!, deathKeys: deathKeys!, deathS: deathS!,
  };
  return eliteClips;
}

/** What code drives on a regular (ENEMIES-animation.md, section 3, the row Regular; sections 4 and 5; BALANCE-feel.md). */
export interface CodeMotion {
  /** enemy_squash_height_share, as a share of the height. */
  squashShare: number;
  /** enemy_facing_tilt_deg, in radians. */
  tiltRad: number;
  /** HitFlash, in ticks. */
  flashTicks: number;
  /** A tell's last key is reached at this share of the tell and held to its end. */
  tellLastKeyShare: number;
  tellKeysMin: number;
  tellKeyEveryS: number;
  /** No painted picture stands still longer than this, in ticks; the least shift, in device pixels. */
  holdTicks: number;
  holdShiftPx: number;
}
let codeMotion: CodeMotion | null = null;
export function codeMotionOfRegular(): CodeMotion {
  if (codeMotion) return codeMotion;
  const t = table('ENEMIES-animation', ['Class', 'Painted on its own layer', 'Driven by code']);
  const words = cell(t, 'Regular', 'Driven by code');
  const [squashPct] = numbers(words, /`enemy_squash_height_share` (\d+)%/, 'enemy_squash_height_share');
  const [tiltDeg] = numbers(words, /`enemy_facing_tilt_deg` (\d+) degrees/, 'enemy_facing_tilt_deg');
  codeMotion = {
    squashShare: squashPct! / PER_CENT,
    tiltRad: (tiltDeg! * Math.PI) / HALF_TURN_DEG,
    flashTicks: ticksOf(proseNumber('HitFlash_s')),
    tellLastKeyShare: lineNumber('tell_last_key_share'),
    tellKeysMin: lineNumber('tell_keys_min'),
    tellKeyEveryS: lineNumber('tell_key_every_s'),
    holdTicks: ticksOf(lineNumber('hold_still_max_s')),
    holdShiftPx: lineNumber('hold_shift_min_px'),
  };
  return codeMotion;
}

/** The outline pair and the contact shadow every body wears (BALANCE-feel.md l.214 to l.216, l.222; LR323). */
export interface EdgeAndShadow {
  darkRgb: number; darkInsideL: number; darkOutsideL: number;
  ivoryRgb: number; ivoryL: number;
  contourAlpha: number;
  shadowRgb: number; shadowWL: number; shadowHL: number; shadowAlpha: number; shadowFeatherL: number;
}
export function edgeAndShadow(): EdgeAndShadow {
  return {
    darkRgb: lineColour('edge_dark_rgb'),
    darkInsideL: lineNumber('edge_dark_inside_L'),
    darkOutsideL: lineNumber('edge_dark_L') - lineNumber('edge_dark_inside_L'),
    ivoryRgb: lineColour('edge_ivory_rgb'), ivoryL: lineNumber('edge_ivory_L'),
    contourAlpha: lineNumber('edge_contour_alpha_pct') / PER_CENT,
    shadowRgb: lineColour('contact_shadow_rgb'),
    shadowWL: lineNumber('enemy_contact_shadow_w_L'), shadowHL: lineNumber('contact_shadow_h_L'),
    shadowAlpha: lineNumber('contact_shadow_alpha_pct') / PER_CENT, shadowFeatherL: lineNumber('contact_shadow_feather_L'),
  };
}

/**
 * The words of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36), as `WorldSink.flashing` hands
 * them. The words of a setting, not numbers of the game.
 */
export const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';

/**
 * What a hit lays on a body under the word of `flashing` that the sink handed (absent: the setting's start,
 * on): 'white' the white shape (`HitFlash_s`); 'tint' under `reduced` (GAME-PLAN-settings.md l.97, `enemy
 * HitFlash becomes a gentle 0.05 s opacity tint with no bright pulse`; l.36, `reduced caps luminance pulses`);
 * 'none' under `off` (l.36, `off removes all flashes`), whatever flag came with the item.
 */
export function hitLookOf(flashing: string | undefined): 'white' | 'tint' | 'none' {
  return flashing === FLASHING_OFF ? 'none' : flashing === FLASHING_REDUCED ? 'tint' : 'white';
}

/**
 * The tint of a hit under `reduced`: the body's own shape (its `flash-` frame) laid over it, not added, in
 * `rgb` at `alpha`, for `ticks` from the hit (`reduce_motion_HitFlash_tint_s`, read here alone; the scene's
 * flag stands `HitFlash_s` from the hit and times nothing of the tint). The plan gives the tint its time and
 * no colour and no strength.
 * PICK (GAME-PLAN-settings.md l.97, `a gentle ... opacity tint with no bright pulse`; BALANCE-feel.md l.214
 * and l.216): the colour is the body's own dark edge (`edge_dark_rgb`), so that nothing on the body grows
 * brighter, and the opacity is the one the plan gives the dark it lays under every body, the contact shadow's
 * (`contact_shadow_alpha_pct`). One place for all painted bodies: the giants' painter reads this too.
 */
export function reducedHitTint(): { rgb: number; alpha: number; ticks: number } {
  return {
    rgb: lineColour('edge_dark_rgb'), alpha: lineNumber('contact_shadow_alpha_pct') / PER_CENT,
    ticks: ticksOf(proseNumber('reduce_motion_HitFlash_tint_s')),
  };
}

/** The class of an elite in the plan's table of classes (BALANCE-feel.md, the row Elite). */
export const ELITE_CLASS = 'Elite';

/**
 * The elite rim (LR70; LR175 words it as LR202 draws it by code): a gold line round the body and a dark line
 * outside it, each as a length in L.
 * PICK (game-plan/LEAD-RULINGS.md l.232, LR175: the two lines are given in px on two proofs, `108 desktop and
 * 130 upright phone px` of a body of the Elite's length; l.259, LR202: `never under 2 px light and 1 px
 * dark`): a line's px stand for the length they are on the proof with the fewer px a L (the desktop's), so
 * that the rim is its stated px there and no thinner on a screen with more px a L. That is the width where
 * the sink gives no length of a device pixel. Where it does (`sink.pixelL`, R11), each line is its stated
 * count of whole device px (`goldPx`, `darkPx`): LR175 gives the same two counts on both its proofs.
 */
export interface EliteRim { goldRgb: number; goldL: number; goldPx: number; darkRgb: number; darkL: number; darkPx: number }
export function eliteRim(): EliteRim {
  const pxPerL = Math.min(lineNumber('elite_rim_proof_desktop_px'), lineNumber('elite_rim_proof_phone_px')) / drawnLengthL(ELITE_CLASS);
  return {
    goldRgb: lineColour('elite_rim_gold_rgb'), goldL: lineNumber('elite_rim_gold_px') / pxPerL, goldPx: lineNumber('elite_rim_gold_px'),
    darkRgb: lineColour('elite_rim_dark_rgb'), darkL: lineNumber('elite_rim_dark_px') / pxPerL, darkPx: lineNumber('elite_rim_dark_px'),
  };
}

/**
 * The veteran ring (LR202, game-plan/LEAD-RULINGS.md l.259): outside the elite rim, a light line and a dark
 * line outside it, each as a length in L; `fromLevel`: the level of a land from which an elite is a veteran
 * (game-plan/ENEMIES-animation.md l.32).
 * PICK (LR202 gives the two lines `in device px on the upright phone`, on other screens times the screen's
 * width over that phone's, rounded up to whole device px; LR175, l.232, measures a body of the Elite's length
 * at 130 px on that phone): where the sink gives no length of a device pixel, a line's px stand for the
 * length they are on that phone, as the elite rim's do on its proof. Where it does (`sink.pixelL`, R11), each
 * line is its stated count of whole device px (`lightPx`, `darkPx`), which is the plan's count on the upright
 * phone and its least on every screen (`never under 2 px light and 1 px dark`); where the sink gives the
 * window's width in device px too (`sink.widthPx`, R47), each line is the plan's more px of a wider screen
 * (`ringPxAt`).
 */
export interface VeteranRing { lightRgb: number; lightL: number; lightPx: number; darkRgb: number; darkL: number; darkPx: number; phoneWidthPx: number; fromLevel: number }
export function veteranRing(): VeteranRing {
  const pxPerL = lineNumber('elite_rim_proof_phone_px') / drawnLengthL(ELITE_CLASS);
  return {
    lightRgb: lineColour('veteran_ring_light_rgb'), lightL: lineNumber('veteran_ring_light_px') / pxPerL, lightPx: lineNumber('veteran_ring_light_px'),
    darkRgb: lineColour('veteran_ring_dark_rgb'), darkL: lineNumber('veteran_ring_dark_px') / pxPerL, darkPx: lineNumber('veteran_ring_dark_px'),
    phoneWidthPx: lineNumber('veteran_ring_phone_width_px'),
    // the data's own name (settings, `elite_veteran_from_level`; ENEMIES-animation.md l.32 is its line): O173
    fromLevel: settingNumber('elite_veteran_from_level'),
  };
}

/**
 * A line of the veteran ring in whole device px in a window `widthPx` device px wide (LR202, l.259: `on other
 * screens multiply by screen width over 1179 and round up to a whole device px, never under 2 px light and 1
 * px dark`): the line's px on the upright phone times the window's width over that phone's, rounded up, and
 * never under its px on that phone. `widthPx` 0 (a sink that gives no width, R47): the phone's own count.
 */
export function ringPxAt(phonePx: number, widthPx: number, phoneWidthPx: number): number {
  return widthPx > 0 ? Math.max(phonePx, Math.ceil((phonePx * widthPx) / phoneWidthPx)) : phonePx;
}

/** The cap row of a phone, as the rules name it (src/sim/contract/types.ts l.42; src/core/window.ts l.30). A word, not a number. */
export const PHONE_ROW: CapRowName = 'phone';

/**
 * The width of the screen by which the veteran ring's lines scale (`ringPxAt`), from the window drawn:
 * its width, but on a phone held sideways its shorter side, which is that phone's width held upright.
 * The manager's ruling of Dec 3, 2026 (BUILD-31, item 8 (a)), on LR202 (game-plan/LEAD-RULINGS.md l.259: the
 * ring is given `in device px on the upright phone` and scaled `on other screens`): `a turned phone is the
 * same screen`, so it wears the upright phone's two lines; the computer and the iPad keep the letter's.
 * `capRow` is the window's row of LR515 (src/core/window.ts l.30); where no height or no row is handed (a sink
 * that gives the width alone), the width stands, as before the ruling.
 */
export function ringScreenWidthPx(widthPx: number, heightPx = 0, capRow?: string): number {
  return capRow === PHONE_ROW && heightPx > 0 && heightPx < widthPx ? heightPx : widthPx;
}

/** The drawn length in L of a class (BALANCE-feel.md, Enemy body and hurt circles per class). */
export function drawnLengthL(className: string): number {
  const t = table('BALANCE-feel', ['Enemy class', 'Drawn length (L)']);
  const v = Number(cell(t, className, 'Drawn length (L)'));
  if (!(v > 0)) throw new Error(`The plan gives no drawn length for the class ${className}`);
  return v;
}

/**
 * A body of the data as its painter needs it: its class, its gait and the cards of its role. `elite`: the
 * cards of its role's elite first (`<card>, elite <role>`: its own tell, strike and recovery, as
 * ENEMIES-behaviours.md l.88 and l.137 say, `use their own cards`), then the regular's.
 * PICK (game-plan/ENEMIES-behaviours.md l.88, l.137): the elite's card stands first, so it is the one a body
 * plays where the rules name no card; the regular's stay, found by their names.
 */
export interface BodyOfPlan { id: string; name: string; role: string; className: string; gait: Gait; cards: EnemyAttackCard[] }
export function bodyOfPlan(id: string, elite = false): BodyOfPlan {
  for (const group of Object.values(catalogue)) {
    const item = group.items[id];
    if (!item) continue;
    const name = item['Shown name']?.raw;
    const body = rosters.find((l) => l.code === item['Land']?.raw)?.bodies.find((b) => b.name === name);
    const role = body?.fields['Behaviour']?.raw;
    const classes = body?.fields['Stats']?.classes;
    const className = classes?.['health']?.class;
    const gait = GAITS.find((g) => g === classes?.['speed']?.class);
    if (!body || !role || !className || !gait) break;
    const own = views.enemyAttacks.order.filter((h) => h.endsWith(`, ${role}`) && !h.endsWith(`, elite ${role}`));
    const cards = elite ? [...views.enemyAttacks.order.filter((h) => h.endsWith(`, elite ${role}`)), ...own] : own;
    return { id, name: body.name, role, className, gait, cards };
  }
  throw new Error(`The data holds no roster body with a role, a class and a gait for the id "${id}"`);
}

/** The three times of a card in whole ticks, as the rules count them (LR86: ticksOf). */
export interface CardTicks { card: EnemyAttackCard; tellS: number; strikeS: number; recoveryS: number; tell: number; strike: number; recovery: number }
export function cardTicks(card: EnemyAttackCard): CardTicks {
  const tellS = enemyAttackNumber(card, 'tell_s'), strikeS = enemyAttackNumber(card, 'strike_s'), recoveryS = enemyAttackNumber(card, 'recovery_s');
  return { card, tellS, strikeS, recoveryS, tell: ticksOf(tellS), strike: ticksOf(strikeS), recovery: ticksOf(recoveryS) };
}

/** The step rate of the rules, ticks a second. */
export function stepHz(): number {
  return settingNumber('sim_step_hz');
}

/**
 * The ice block over a frozen body (game-plan/GAME-PLAN-systems.md l.175, the status's own column: `an ice
 * block over the body for Freeze`), drawn by code: its colours and the two lines' widths in L.
 * PICK (the plan names the block and gives it no colour): the ice is the one colour the plan itself says sits
 * on ice bodies (game-plan/GAME-PLAN-settings.md l.121, `their bright motion colours ... sit on ice and sand
 * bodies by design`; read from that line, plan-lines.json `ice_rgb`); the block wears the outline pair every
 * body wears, the dark edge outside and the ivory companion inside (game-plan/BALANCE-feel.md l.214, l.215;
 * LR323), each at its own width, so that it reads on every land's floor as a body does.
 */
export interface IceBlock { rgb: number; lightRgb: number; darkRgb: number; darkL: number; lightL: number }
export function iceBlock(): IceBlock {
  return {
    rgb: lineColour('ice_rgb'), lightRgb: lineColour('edge_ivory_rgb'), darkRgb: lineColour('edge_dark_rgb'),
    darkL: lineNumber('edge_dark_L'), lightL: lineNumber('edge_ivory_L'),
  };
}

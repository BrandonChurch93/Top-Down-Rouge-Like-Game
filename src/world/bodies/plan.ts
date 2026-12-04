// What the painted bodies read of the plan, every number by its name in src/data/ (or, for the few that
// src/data/ does not name, in plan-lines.json, made from game-plan/ by plan-lines.mjs). Nothing is typed.
import {
  catalogue, enemyAttackNumber, planTable, proseNumber, rosters, settingNumber, settingWord, settings, views,
} from '../../data/index';
import type { EnemyAttackCard, PlanFileTable, SettingName } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import planLinesJson from './plan-lines.json';

type LineName = keyof typeof planLinesJson.values;
/**
 * The lines the data names: the first eighteen since DV16 (d79eb59, on main with T26), the rim's six, the
 * ring's five and the ice's colour since DV31 (on main with T38; O173): every line of plan-lines.json, so the
 * code reads each from src/data by the same name. plan-lines.json keeps them for the scripts that make the
 * outline pair and the head's layer (assets-src/<part>/derive.py, crest.py, which read no TypeScript);
 * tests/world/bodies/painter.test.ts fails where the two part, and where a line stands in one alone.
 */
export const LINES_IN_DATA = [
  'tell_keys_min', 'tell_key_every_s', 'tell_last_key_share', 'hold_still_max_s', 'hold_shift_min_px',
  'edge_dark_rgb', 'edge_dark_L', 'edge_dark_inside_L', 'edge_dark_outside_max_L', 'edge_contour_alpha_pct',
  'edge_ivory_rgb', 'edge_ivory_L', 'contact_shadow_rgb', 'contact_shadow_w_L', 'contact_shadow_h_L',
  'contact_shadow_alpha_pct', 'contact_shadow_feather_L', 'enemy_contact_shadow_w_L',
  'elite_rim_gold_px', 'elite_rim_gold_rgb', 'elite_rim_dark_px', 'elite_rim_dark_rgb',
  'elite_rim_proof_desktop_px', 'elite_rim_proof_phone_px',
  'veteran_ring_light_px', 'veteran_ring_light_rgb', 'veteran_ring_dark_px', 'veteran_ring_dark_rgb',
  'veteran_ring_phone_width_px', 'ice_rgb',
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

/** The white of the hit's shape as `on` lays it: the shape's own picture, no tint (regular.ts, WHITE). Not a number of the game. */
const HIT_SHAPE_RGB = 0xffffff;

/**
 * PICKS of the hit's look: shares, none a number of the plan (as the ice's look values, ice.ts, ICE).
 * A name of its own for each (the manager's BUILD-49, 35, 4 (b)): no look value of the hit reads a line of the
 * plan that stands for another thing, so the contact shadow never moves with the hit's tint, nor the tint
 * with the shadow (tests/world/bodies/hit-look.test.ts holds the two apart).
 */
export const HIT_LOOK = {
  /**
   * The opacity of the body's white shape under Flashing `reduced`, as a share of on's (on lays it whole).
   * RULED (BUILD-47, BUILD-49; the lead's mails of Dec 4, 2026, 6:12 to 6:26 AM MT; GAME-PLAN-settings.md
   * l.36): about a third of on's, never above half, told from no hit at the game's size with no pair beside
   * it. PICK of the number, taken by the lead: a little over a third; at 100 percent the pale wash is told
   * from no hit and the body's drawing stays readable through it (the measures: reduced-hit.test.ts).
   */
  reducedAlpha: 0.35,
};

/**
 * The hit under `reduced`: a CAPPED PULSE. The body's own shape (its `flash-` frame) laid over it, not added,
 * in `rgb` at `alpha`, for `ticks` from the hit (`reduce_motion_HitFlash_tint_s`, read here alone; the scene's
 * flag stands `HitFlash_s` from the hit and times nothing of this).
 * RULED (the manager's BUILD-47 and BUILD-49; GAME-PLAN-settings.md l.36, `reduced caps luminance pulses and
 * drops bright strike flares`): under reduced the pulse is capped, not gone: on's own colour at a capped
 * opacity, never a white-out, no rim flare. Under Reduce Motion (l.97, `a gentle 0.05 s opacity tint with
 * no bright pulse`) the same capped shape stands for its time: a tint in a pale colour lightens what it lies
 * on, and at a third of on's it is gentle. The dark tint that stood here before moved a body by 13 to 16 of
 * 255 toward the dark and was told from no hit only with the two side by side.
 * The strength is the hit's own look value (HIT_LOOK.reducedAlpha) and nothing else's.
 * One place for all painted bodies: the giants' painters read this too.
 */
export function reducedHitTint(): { rgb: number; alpha: number; ticks: number } {
  return { rgb: HIT_SHAPE_RGB, alpha: HIT_LOOK.reducedAlpha, ticks: ticksOf(proseNumber('reduce_motion_HitFlash_tint_s')) };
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
 * THE WIDTHS (the manager's ruling of Dec 4, 2026, work/manager/BUILD-46.md, 12 (b), on LR202, l.259): `The
 * veteran's ring takes the rim's own widths, band for band: 2 px light and 1 px dark in device px in all four
 * windows at zoom 1.00, and as the rim's at every other zoom.` So the ring's two lines are the plan's own px
 * (`veteran_ring_light_px`, `veteran_ring_dark_px`: the count on the upright phone, which is the line's floor,
 * `never under 2 px light and 1 px dark`) in every window: where the sink gives the length of a device pixel
 * (`sink.pixelL`, R11) each line is that count of whole device px, as the rim's are. The letter's sum (`on
 * other screens multiply by screen width over 1179 and round up`) is built nowhere since that ruling; the
 * plan's line of the phone's width (`veteran_ring_phone_width_px`) is read by the proofs alone, which draw
 * the letter's ring beside the built one by the proof page's hand.
 * PICK (LR175, l.232, measures a body of the Elite's length at 130 px on that phone): where the sink gives no
 * length of a device pixel, a line's px stand for the length they are on that phone, as the elite rim's do on
 * its proof.
 */
export interface VeteranRing { lightRgb: number; lightL: number; lightPx: number; darkRgb: number; darkL: number; darkPx: number; fromLevel: number }
export function veteranRing(): VeteranRing {
  const pxPerL = lineNumber('elite_rim_proof_phone_px') / drawnLengthL(ELITE_CLASS);
  return {
    lightRgb: lineColour('veteran_ring_light_rgb'), lightL: lineNumber('veteran_ring_light_px') / pxPerL, lightPx: lineNumber('veteran_ring_light_px'),
    darkRgb: lineColour('veteran_ring_dark_rgb'), darkL: lineNumber('veteran_ring_dark_px') / pxPerL, darkPx: lineNumber('veteran_ring_dark_px'),
    // the data's own name (settings, `elite_veteran_from_level`; ENEMIES-animation.md l.32 is its line): O173
    fromLevel: settingNumber('elite_veteran_from_level'),
  };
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

// What the player's settings say to the effects, the sizes the shared pieces were painted for, and the bodies of
// stone. Moved here word for word from index.ts (Dec 10, 2026), which gives them on as before: this file reads
// the data and the floors' look alone and does not come back to the bodies' list (src/world/bodies/index.ts), so
// that big.ts, which a body's painter reads, may read it (tests/world/effects/big-offer.test.ts holds why).
import type { WorldSink } from '../../contracts/world';
import { settingFlag, settingNumber } from '../../data/index';
import { settingWord } from '../../data/settings';
import { KEEP } from '../floors/look';
import type { EffectSettings } from './steel';

/** Whole hundredths in one: a unit of share, not a number of the game. */
export const PER_CENT = 100;

/** The radius the pieces were painted for: the setting part.json names as the part's size. */
export function paintedForL(): number {
  return settingNumber('enemy_fodder_body_radius_L');
}

/** The largest radius the pack keeps the pieces' pixels for: the setting part.json names as `upTo`. */
export function packedUpToL(): number {
  return settingNumber('enemy_elite_body_radius_L');
}

/** The two settings at their start, as the plan gives them (src/data/settings.json). */
export function settingsAtStart(): EffectSettings {
  return { blood: settingFlag('blood_effects'), brightness: settingNumber('vfx_brightness_pct') / PER_CENT, dust: dustKept(settingWord('graphics_quality')) };
}

let current: EffectSettings = settingsAtStart();
const shareOfPct = (pct: number): number => { const share = pct / PER_CENT; return share < 0 ? 0 : share > 1 ? 1 : share; };
/**
 * The player's choice of `blood_effects` and `vfx_brightness_pct` (in hundredths, as the setting is written),
 * said here by whoever holds the player's settings while the seam's sink does not carry them. Since
 * kit/REQUESTS.md R14 the sink does (`sink.blood`, `sink.brightnessPct`, src/contracts/world.ts l.179 to
 * l.184): what the sink says is read first, and this is what stands where the sink says nothing.
 */
export function setEffects(blood: boolean, brightnessPct: number, quality?: string): void {
  // The setting's own range (GAME-PLAN-settings.md l.34) is kept where the player sets it; here only a share.
  // The word of `graphics_quality` is the sink's (`sink.quality`); said here it stands where the sink has none.
  current = { blood, brightness: shareOfPct(brightnessPct), dust: quality !== undefined ? dustKept(quality) : current.dust };
}
/**
 * The settings a painter reads for the picture it lays into `sink`: the sink's own word of each (R14), each
 * for itself; where the sink has none, what `setEffects` said last; where nobody said anything, the plan's
 * start (src/data/settings.json).
 */
export function effects(sink?: Pick<WorldSink, 'blood' | 'brightnessPct' | 'quality'>): EffectSettings {
  if (!sink || (sink.blood === undefined && sink.brightnessPct === undefined && sink.quality === undefined)) return current;
  return {
    blood: sink.blood ?? current.blood,
    brightness: sink.brightnessPct !== undefined ? shareOfPct(sink.brightnessPct) : current.brightness,
    dust: sink.quality !== undefined ? dustKept(sink.quality) : current.dust,
  };
}

/**
 * The share of the cosmetic dust and the loose embers a word of `graphics_quality` keeps
 * (game-plan/GAME-PLAN-settings.md l.41; the plan names no share). PICK: the shares the floors' painter
 * picked for the ground's decals (`KEEP`, src/world/floors/look.ts l.50), read from there and typed nowhere
 * else, so that one word thins the ground and the dust alike; a word nobody knows keeps all.
 */
export function dustKept(quality: string): number {
  return KEEP[quality] ?? 1;
}

/**
 * The bodies of stone: they throw grit, never blood, whatever the setting (kit/REQUESTS.md R16 gives a burst
 * its body's id of the data).
 * PICK (game-plan/ENEMIES-rosters.md l.52 "grey carved-stone hound", l.38 the Giant Gargoyle Hound's "mossy
 * stone body", l.100 the Rookery Gargoyle's "grey stone winged beast"; game-plan/ENEMIES-bosses.md l.695 the
 * Battlement Gargoyle, "a winged moss-stone gargoyle"; the plan names no field for what a body
 * is made of, and the bodies' painter asked grit for the hound, Dec 3, 2026, 3:08 AM MT): the gargoyles of the
 * land of the look sample, by their ids of the data.
 */
export const STONE: ReadonlySet<string> = new Set([
  'enemy_la1_gargoyle_hound', 'enemy_la1_giant_gargoyle_hound', 'enemy_la1_rookery_gargoyle', 'enemy_la1_battlement_gargoyle',
]);

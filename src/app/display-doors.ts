// THE FIVE DISPLAY DOORS: the player's Damage numbers, Screen shake, Effect brightness, Blood and Health bar
// under mount, handed to the level's scene as the Settings store them (the lead's order of Dec 5, 2026,
// 11:56 PM MT, the first row of T51: "a player who turns Screen shake, Blood, Brightness, Damage numbers or the
// Health bar under the mount in Settings sees no change on the field. WANTED: the app's call of the five").
// The doors are the contract's five optional members (src/contracts/level-scene.ts: "Called once before the
// first picture and again at each change [...] Its caller is the screens' app (src/app/), with the stored
// setting. Absent on a scene that reads no such word"); the settings are the plan's rows
// (game-plan/GAME-PLAN-settings.md l.32 to l.38). No rule is worked out here: what Reduce Motion does to the
// shake is the scene's own (the contract: "under Reduce motion the plan's own share stands whatever is handed").
//
// THE TWO OF THE DANGER MARKS (the lead's row of Dec 7, 2026, 12:28 AM MT, a fault of the first ten minutes
// named by the effects painter: "the players danger_mark_palette and highlight_enemy_attacks reach no door to
// the scene. setMarkPalette and setHighlightAttacks (src/scenes/level/view.ts l.529, l.534) have NO caller under
// src/ [...] RULED: you hand the two to the scene as you hand the five"). They are told with the five, by the
// same teller, in a list of their own (MARK_DOORS): the list of the five stays the five.
import type { LevelScene } from '../contracts/level-scene';
import { choiceValue, flagWords, settingRow } from '../ui/settings-rows';

/** The part of a scene that takes the five (the level's view; each absent on a scene that has none). */
export type TakesDisplay = Pick<LevelScene, 'setDamageNumbers' | 'setScreenShake' | 'setBrightness' | 'setBlood' | 'setMountHealthBar'>;
/**
 * The part of a scene that takes the two of the danger marks.
 * A STAND-IN: the two members are not in the contract yet (src/contracts/level-scene.ts is the scene builder's;
 * his YES by mail, Dec 7, 2026, 12:29 AM MT, to these two forms: he writes them in a sha of his own, and this
 * type is then the contract's `Pick<LevelScene, 'setHighlightAttacks' | 'setMarkPalette'>`). The forms are the
 * level's own view's (src/scenes/level/view.ts): null takes a word back, and is never handed here.
 */
export interface TakesMarks {
  setHighlightAttacks?(on: boolean | null): void;
  setMarkPalette?(word: string | null): void;
}
/** A scene as the teller takes it: the five and the two, each absent on a scene that has none. */
export type TakesDoors = TakesDisplay & TakesMarks;
/** A setting as its door takes it: a word, a number as the setting writes it, or a flag as on or off. */
export type Told = string | number | boolean;

interface Door<Scene = TakesDisplay> {
  /** The plan's name of the setting (game-plan/GAME-PLAN-settings.md, the master table). */
  setting: string;
  /** The contract's member that takes it. */
  member: keyof Scene;
  /** The stored value in the form the member takes. */
  form(stored: string | number): Told;
  /** Hands the value to the scene's member; false where the scene has no such part. */
  hand(scene: Scene, value: Told): boolean;
}

const word = (stored: string | number): Told => String(stored);
const number = (stored: string | number): Told => Number(stored);
/** A flag is on where its stored word is the plan's first word of a flag (src/ui/settings-rows.ts, flagWords). */
const flag = (stored: string | number): Told => stored === flagWords()[0];

/** The five, in the order they are told: each setting of the plan with the member of the contract that takes it. */
export const DISPLAY_DOORS: readonly Door[] = [
  { setting: 'damage_numbers', member: 'setDamageNumbers', form: word, hand: (scene, value) => { if (scene.setDamageNumbers === undefined) return false; scene.setDamageNumbers(value as string); return true; } },
  { setting: 'screen_shake_pct', member: 'setScreenShake', form: number, hand: (scene, value) => { if (scene.setScreenShake === undefined) return false; scene.setScreenShake(value as number); return true; } },
  { setting: 'vfx_brightness_pct', member: 'setBrightness', form: number, hand: (scene, value) => { if (scene.setBrightness === undefined) return false; scene.setBrightness(value as number); return true; } },
  { setting: 'blood_effects', member: 'setBlood', form: flag, hand: (scene, value) => { if (scene.setBlood === undefined) return false; scene.setBlood(value as boolean); return true; } },
  { setting: 'show_mount_health_bar', member: 'setMountHealthBar', form: flag, hand: (scene, value) => { if (scene.setMountHealthBar === undefined) return false; scene.setMountHealthBar(value as boolean); return true; } },
];

/**
 * The two of the danger marks, told after the five: the palette as the word the Settings store (the scene
 * builder's word, Dec 7, 2026, 12:29 AM MT: "the stored choice's own value"), the highlight as on or off
 * (game-plan/GAME-PLAN-settings.md, the rows `danger_mark_palette` and `highlight_enemy_attacks`).
 */
export const MARK_DOORS: readonly Door<TakesMarks>[] = [
  { setting: 'danger_mark_palette', member: 'setMarkPalette', form: word, hand: (scene, value) => { if (scene.setMarkPalette === undefined) return false; scene.setMarkPalette(value as string); return true; } },
  { setting: 'highlight_enemy_attacks', member: 'setHighlightAttacks', form: flag, hand: (scene, value) => { if (scene.setHighlightAttacks === undefined) return false; scene.setHighlightAttacks(value as boolean); return true; } },
];

/** Every door the teller tells, in the order told: the five, then the two. */
const DOORS: readonly Door<TakesDoors>[] = [...DISPLAY_DOORS, ...MARK_DOORS] as readonly Door<TakesDoors>[];

/** One door as a check reads it: what the scene took last (null: nothing, or it has no such part) and what the Settings hold now, in the door's form. */
export interface DoorTold { setting: string; member: keyof TakesDoors; told: Told | null; stored: Told }

/**
 * The values the row of a setting can take, as the Settings store them: every choice of a stepper or a toggle,
 * the two ends of a slider. For a check that turns each and reads the field (tests/app/display-doors.test.ts,
 * tests/app/page-check.mjs).
 */
export function valuesOf(setting: string): (string | number)[] {
  const row = settingRow(setting);
  if (row === null || row.kind === 'other') return [];
  return row.kind === 'range' ? [row.least, row.most] : row.choices.map(choiceValue);
}

/**
 * The teller of the five and of the two: each is handed to the scene at the first telling and at each change of its setting,
 * and not between (as the quality, the flashing and the Guide arrows are: src/app/world.ts). What the scene took
 * is kept: a part the scene does not have is told nothing and tried again at the next telling (a scene made
 * anew may have it), and a word the scene refuses is not kept as told.
 */
export class DisplayDoors {
  private readonly took = new Map<string, Told>();

  tell(scene: TakesDoors, read: (setting: string) => string | number): void {
    for (const door of DOORS) {
      const value = door.form(read(door.setting));
      if (this.took.get(door.setting) === value) continue;
      if (door.hand(scene, value)) this.took.set(door.setting, value);
    }
  }

  report(read: (setting: string) => string | number): DoorTold[] {
    return DOORS.map((door) => ({ setting: door.setting, member: door.member, told: this.took.get(door.setting) ?? null, stored: door.form(read(door.setting)) }));
  }
}

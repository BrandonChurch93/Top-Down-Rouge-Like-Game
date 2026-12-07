// THE FIVE DISPLAY DOORS (the lead's order of Dec 5, 2026, 11:56 PM MT, the first row of T51: "no line of
// src/app calls the scene's five doors [...] so a player who turns Screen shake, Blood, Brightness, Damage
// numbers or the Health bar under the mount in Settings sees no change on the field. WANTED: the app's call
// of the five"). The doors are the contract's (src/contracts/level-scene.ts: setDamageNumbers, setScreenShake,
// setBrightness, setBlood, setMountHealthBar: "Called once before the first picture and again at each change
// [...] Its caller is the screens' app (src/app/), with the stored setting"); the settings are the plan's rows
// (game-plan/GAME-PLAN-settings.md l.32 to l.38). The level's own scene needs a browser: the page's check
// (tests/app/page-check.mjs, the case `doors`) holds what the built page's scene was told.
// THE TWO OF THE DANGER MARKS are told by the same teller after the five (the lead's row of Dec 7, 2026,
// 12:28 AM MT; MARK_DOORS): what the level's own scene then holds is tests/app/mark-doors.test.ts; here they
// are counted where the teller is counted, by their own list.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DISPLAY_DOORS, DisplayDoors, MARK_DOORS, valuesOf } from '../../src/app/display-doors';
import type { TakesDisplay, TakesDoors, Told } from '../../src/app/display-doors';
import type { LevelScene } from '../../src/contracts/level-scene';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import { makeCore, WINDOW_NAMES } from './helpers';

type Member = keyof TakesDoors;
const CONTRACT = readFileSync('src/contracts/level-scene.ts', 'utf8');
const GAME = readFileSync('src/app/game.ts', 'utf8');
const [ON] = flagWords();

/** A scene that keeps every word it is handed, by the door's name, in the order handed. */
function listening(): { scene: Required<TakesDoors>; heard: [Member, Told | null][] } {
  const heard: [Member, Told | null][] = [];
  const scene: Required<TakesDoors> = {
    setDamageNumbers: (word) => { heard.push(['setDamageNumbers', word]); },
    setScreenShake: (pct) => { heard.push(['setScreenShake', pct]); },
    setBrightness: (pct) => { heard.push(['setBrightness', pct]); },
    setBlood: (on) => { heard.push(['setBlood', on]); },
    setMountHealthBar: (on) => { heard.push(['setMountHealthBar', on]); },
    setMarkPalette: (word) => { heard.push(['setMarkPalette', word]); },
    setHighlightAttacks: (on) => { heard.push(['setHighlightAttacks', on]); },
  };
  return { scene, heard };
}

/** A stored value as its door takes it: a flag as true or false, a word and a number as they are stored. */
const handed = (setting: string, value: string | number): Told => {
  const row = settingRow(setting);
  return row !== null && row.kind === 'choice' && row.flag ? value === ON : value;
};

describe('THE FIVE DISPLAY DOORS: the scene is told the player\'s Damage numbers, Screen shake, Effect brightness, Blood and Health bar under mount', () => {
  it('the five are the contract\'s five optional members, each with a row of the plan\'s settings', () => {
    const members: Member[] = ['setDamageNumbers', 'setScreenShake', 'setBrightness', 'setBlood', 'setMountHealthBar'];
    expect(DISPLAY_DOORS.map((door) => door.member).sort()).toEqual([...members].sort());
    for (const door of DISPLAY_DOORS) {
      expect(CONTRACT, `${door.member} in the contract of the scene`).toMatch(new RegExp(`^  ${door.member}\\?\\(`, 'm'));
      const row = settingRow(door.setting);
      expect(row, `the plan's row ${door.setting}`).not.toBeNull();
      expect(row!.kind, door.setting).not.toBe('other');
      expect(valuesOf(door.setting).length, `${door.setting}: more values than one`).toBeGreaterThan(1);
    }
    expect(new Set(DISPLAY_DOORS.map((door) => door.setting)).size).toBe(members.length);
  });

  it('told at boot with the stored settings, each once, and not again while none changes', () => {
    const { scene, heard } = listening();
    const core = makeCore(WINDOW_NAMES[0]!);
    const doors = new DisplayDoors();
    for (const told of doors.report((name) => core.store.setting(name))) expect(told.told, `${told.setting} before the first telling`).toBeNull();
    const tell = (): void => doors.tell(scene, (name) => core.store.setting(name));
    tell();
    tell();
    expect(heard.length).toBe(DISPLAY_DOORS.length + MARK_DOORS.length);
    // The five first, in their order.
    expect(heard.slice(0, DISPLAY_DOORS.length).map(([member]) => member)).toEqual(DISPLAY_DOORS.map((door) => door.member));
    for (const door of DISPLAY_DOORS) {
      const want = handed(door.setting, core.store.setting(door.setting));
      expect(heard.filter(([member]) => member === door.member), door.member).toEqual([[door.member, want]]);
      expect(typeof want, `${door.member} takes the form the contract writes`).toBe(door.member === 'setDamageNumbers' ? 'string' : door.member === 'setBlood' || door.member === 'setMountHealthBar' ? 'boolean' : 'number');
    }
    for (const told of doors.report((name) => core.store.setting(name))) expect(told.told, told.setting).toBe(told.stored);
  });

  it('every value a row of the Settings can take reaches its own door, at the telling after the change, and the first again', () => {
    for (const door of DISPLAY_DOORS) {
      const { scene, heard } = listening();
      const core = makeCore(WINDOW_NAMES[0]!);
      const doors = new DisplayDoors();
      const tell = (): void => doors.tell(scene, (name) => core.store.setting(name));
      tell();
      heard.length = 0;
      const first = core.store.setting(door.setting);
      const others = valuesOf(door.setting).filter((value) => value !== first);
      expect(others.length, `${door.setting}: a value other than its start`).toBeGreaterThan(0);
      for (const value of [...others, first]) {
        core.store.setSetting(door.setting, value);
        tell();
        tell();
        expect(heard.at(-1), `${door.setting} set to ${value}`).toEqual([door.member, handed(door.setting, value)]);
        expect(doors.report((name) => core.store.setting(name)).find((told) => told.setting === door.setting)!.told).toBe(handed(door.setting, value));
      }
      // Only its own door spoke, once a change.
      expect(heard.map(([member]) => member)).toEqual([...others, first].map(() => door.member));
    }
  });

  it('a row of the Settings pressed by a player is heard on the field: the core\'s own way of setting', () => {
    const { scene, heard } = listening();
    const core = makeCore(WINDOW_NAMES[0]!);
    const doors = new DisplayDoors();
    const tell = (): void => doors.tell(scene, (name) => core.store.setting(name));
    tell();
    for (const door of DISPLAY_DOORS) {
      const next = valuesOf(door.setting).find((value) => value !== core.store.setting(door.setting))!;
      core.store.setSetting(door.setting, next);
      tell();
      expect(heard.at(-1)).toEqual([door.member, handed(door.setting, next)]);
    }
  });

  it('a scene with none of the parts is left alone and the report says it took nothing; a part that comes later is told then', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    const doors = new DisplayDoors();
    const read = (name: string): string | number => core.store.setting(name);
    expect(() => doors.tell({}, read)).not.toThrow();
    for (const told of doors.report(read)) expect(told.told, told.setting).toBeNull();
    // The scene of main today has two of the five (setBlood, setBrightness): those two are told, the three are not.
    const some: [Member, Told | null][] = [];
    const two: Pick<LevelScene, 'setBlood' | 'setBrightness'> = { setBlood: (on) => { some.push(['setBlood', on]); }, setBrightness: (pct) => { some.push(['setBrightness', pct]); } };
    doors.tell(two, read);
    expect(some.map(([member]) => member).sort()).toEqual(['setBlood', 'setBrightness']);
    expect(doors.report(read).filter((told) => told.told !== null).map((told) => told.member).sort()).toEqual(['setBlood', 'setBrightness']);
    // The whole scene comes (one made anew): the three are told then, the two not again; and with them the doors of the danger marks, which neither scene before had.
    const { scene, heard } = listening();
    doors.tell(scene, read);
    const three: Member[] = ['setDamageNumbers', 'setMountHealthBar', 'setScreenShake'];
    expect(heard.map(([member]) => member).sort()).toEqual([...three, ...MARK_DOORS.map((door) => door.member)].sort());
  });

  it('a door that refuses a word is not marked as told: the fault is the caller\'s to see and the next telling tries again', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    const doors = new DisplayDoors();
    const read = (name: string): string | number => core.store.setting(name);
    let refuses = true;
    const picky: TakesDisplay = { setDamageNumbers: () => { if (refuses) throw new Error('no such word'); } };
    expect(() => doors.tell(picky, read)).toThrow('no such word');
    expect(doors.report(read).find((told) => told.member === 'setDamageNumbers')!.told).toBeNull();
    refuses = false;
    doors.tell(picky, read);
    expect(doors.report(read).find((told) => told.member === 'setDamageNumbers')!.told).toBe(core.store.setting('damage_numbers'));
  });

  it('the page tells the five where it tells the scene its other words: at boot before the first drawing and at every drawing', () => {
    // The page's own file cannot be made here (it needs a browser's stage): its text is read for the two places.
    const boot = GAME.indexOf('tellArrows();');
    const drawn = GAME.indexOf('tellArrows();', boot + 1);
    expect(boot).toBeGreaterThan(-1);
    expect(drawn).toBeGreaterThan(boot);
    for (const at of [boot, drawn]) expect(GAME.slice(at, at + 'tellArrows();'.length + 40), 'tellDisplay() after tellArrows()').toMatch(/^tellArrows\(\);\s*tellDisplay\(\);/);
    expect(GAME).toMatch(/const tellDisplay = \(\): void => display\.tell\(scene as TakesDoors, \(name\) => core\.store\.setting\(name\)\);/);
  });
});

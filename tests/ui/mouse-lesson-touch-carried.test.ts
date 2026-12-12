// Row O3191 (the lead's ruling sa104 (2): the mouse form of the ride's lesson shows where a pointer is attached
// and Mouse control is Steer, not by the device's shape). The planning composed the mouse's two lessons for the
// computer alone (research/round7/compose/screens/teach_captions.py, `'shapes': ['computer']`), so an iPad or a
// phone with a pointer attached had no file of them, and the binder's rideMoment (src/ui/binders/
// teach_captions.ts), which takes the build's own moment of a device where the window holds one, found none.
// The build lays them (pipeline/compose/moments/teach_captions.py) and the carry holds them, each NOT APPROVED:
// this file holds that the two moments stand in the carried list for the three touch families at every Text
// size, that each copy shows the mouse's own icon and the lesson's own words, that the binder's name of the
// build's moment is the list's, and that the computer keeps the planning's files.
// No number of the game is typed here: the families and the Text sizes are the carry's own list.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { RIDE, RIDE_MOMENTS, RIDE_POINT, builtRide, rideMoment } from '../../src/ui/binders/teach_captions';
import type { RideDevice } from '../../src/ui/binders/teach_captions';
import listed from '../../src/ui/carry/teach_captions.json';
import carry from '../../src/ui/layouts/CARRY.json';

const SCREEN = 'teach_captions';
const root = fileURLToPath(new URL('../../', import.meta.url));
const shared = carry as unknown as { families: string[]; textSizes: number[] };
const list = listed as unknown as { build?: { source: string; moments: string[] }; moments: string[]; files: Record<string, { sha256: string; bytes: number; notApproved?: boolean }> };

/** The family the planning laid the mouse's lessons for, by its own list: the one that holds the planning's file. */
const HELD = shared.families.filter((family) => list.files[`${RIDE_MOMENTS.mouse_hold}_${family}.json`] !== undefined);
const TOUCH = shared.families.filter((family) => !HELD.includes(family));
/** The mouse's two devices, each with its icon in the kit and the text key its lesson is named by. */
const MICE: { device: RideDevice; icon: string; key: string }[] = [
  { device: 'mouse_hold', icon: 'icon.lesson.mouse_hold', key: RIDE },
  { device: 'mouse_point', icon: 'icon.lesson.mouse', key: RIDE_POINT },
];
/** A file's name, as the carry names it: the first Text size has no tag. */
const [FIRST] = shared.textSizes;
const fileOf = (moment: string, family: string, size: number): string => `${moment}_${family}${size === FIRST ? '' : `_t${size}`}.json`;

interface El { name?: string; icon?: string; children?: El[] }
const flat = (els: El[]): El[] => els.flatMap((e) => [e, ...flat(e.children ?? [])]);
const read = (file: string): { screen_id: string; shape: string; elements: El[] } => JSON.parse(readFileSync(`${root}src/ui/layouts/${SCREEN}/${file}`, 'utf8'));

describe('the mouse\'s two lessons of the ride on the touch families (row O3191)', () => {
  it('the planning laid them for one family, and three are left', () => {
    expect(HELD.length).toBeGreaterThan(0);
    expect(TOUCH.length).toBeGreaterThan(HELD.length);
  });

  it.each(MICE)('$device: the build\'s moment is named in the list as the binder names it, beside the planning\'s', ({ device }) => {
    expect(list.build?.moments ?? []).toContain(builtRide(device));
    expect(list.moments).toContain(RIDE_MOMENTS[device]);
    expect(list.moments).not.toContain(builtRide(device));
  });

  it.each(MICE)('$device: a copy stands for each touch family at each Text size, named not approved, and none for the planning\'s family', ({ device }) => {
    for (const size of shared.textSizes) {
      for (const family of TOUCH) {
        const file = fileOf(builtRide(device), family, size);
        expect(list.files[file], file).toBeDefined();
        expect(list.files[file]?.notApproved, file).toBe(true);
        expect(existsSync(`${root}src/ui/layouts/${SCREEN}/${file}`), file).toBe(true);
      }
      for (const family of HELD) expect(list.files[fileOf(builtRide(device), family, size)], `${family}, ${size}`).toBeUndefined();
    }
  });

  it.each(MICE)('$device: each copy is the lessons\' screen in its own family, with the mouse\'s icon once, no other lesson icon, and the lesson named by its own words', ({ device, icon, key }) => {
    const others = MICE.filter((m) => m.device !== device).map((m) => m.icon);
    for (const size of shared.textSizes) {
      for (const family of TOUCH) {
        const file = fileOf(builtRide(device), family, size);
        if (!existsSync(`${root}src/ui/layouts/${SCREEN}/${file}`)) throw new Error(`${file}: no copy`);
        const lay = read(file);
        expect([lay.screen_id, lay.shape], file).toEqual([SCREEN, family]);
        const els = flat(lay.elements);
        expect(els.filter((e) => e.icon === icon).length, file).toBe(1);
        expect(els.filter((e) => e.icon !== undefined && others.includes(e.icon)), file).toEqual([]);
        expect(els.filter((e) => e.name === `lesson ${key}`).length, file).toBe(1);
      }
    }
  });

  it.each(MICE)('$device: the binder stands the lesson on the build\'s moment in a touch window and on the planning\'s in the planning\'s family', ({ device }) => {
    for (const size of shared.textSizes) {
      const holdsIn = (family: string) => (moment: string): boolean => list.files[fileOf(moment, family, size)] !== undefined;
      for (const family of TOUCH) expect(rideMoment(device, holdsIn(family)), `${family}, ${size}`).toBe(builtRide(device));
      for (const family of HELD) expect(rideMoment(device, holdsIn(family)), `${family}, ${size}`).toBe(RIDE_MOMENTS[device]);
    }
  });
});

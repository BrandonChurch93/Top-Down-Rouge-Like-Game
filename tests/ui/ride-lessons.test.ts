// The ride's lesson shows "the icon of the device last used" (game-plan/SCREENS-run.md l.889), and on the computer,
// while Mouse control is Steer, the mouse stands in the caps' place: lit with `Hold to ride` where Hold click to
// steer is on, unlit with `Point to ride` where it is off (the composed files' own proposal, P2C-131 (e)). The two
// mouse moments were held back for their icons (KIT 21 carries them, packed with WORLD 21); they are carried here
// as the other devices' are. The mouse does not steer yet (`mouse_control_mode`, off by the data): the lessons are
// laid by the binder when the app names the device, and no line of the app names it today.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { RIDE, RIDE_MOMENTS, RIDE_POINT, holdsLesson, lessonNow, show } from '../../src/ui/binders/teach_captions';
import type { RideDevice } from '../../src/ui/binders/teach_captions';
import { newAccountLessons } from '../../src/ui/binders/fixtures/account';
import { FAMILIES, TEXT_SIZES, layout, runState } from './binders/boss_helpers';
import { everyElement, layoutsOf } from './fit/walk';
import { READS_FILES_MS } from './fit/patience';

const SCREEN = 'teach_captions';
const COMPUTER = FAMILIES[0];
const DEVICES = Object.keys(RIDE_MOMENTS) as RideDevice[];
/** The devices of the mouse, by their own names in the binder's list. */
const MOUSE = DEVICES.filter((d) => d.startsWith('mouse'));
const ICON = 'icon.lesson.mouse';
const carried = layoutsOf(SCREEN).map((held) => held.name);
const fileOf = (moment: string, size: string): string => `${moment}_${COMPUTER}${size}.json`;

describe('the ride\'s lesson of every device', () => {
  it('has a carried file on the computer at every Text size, the mouse\'s two among them', () => {
    expect(MOUSE.length).toBeGreaterThan(1);
    for (const device of DEVICES) if (device !== 'touch') {
      for (const size of TEXT_SIZES) expect(carried, `${device}, ${size}`).toContain(fileOf(RIDE_MOMENTS[device], size));
    }
  }, READS_FILES_MS);

  it('of the mouse draws the mouse\'s icon beside its words: Hold to ride where the click is held, Point to ride where it is not', () => {
    for (const device of MOUSE) for (const size of TEXT_SIZES) {
      const file = layout(SCREEN, RIDE_MOMENTS[device], COMPUTER, size);
      const key = device === 'mouse_point' ? RIDE_POINT : RIDE;
      expect(holdsLesson(file.elements, key), `${device}${size}: ${key}`).toBe(true);
      const icons = everyElement(file).map(({ el }) => el.icon).filter((icon): icon is string => icon !== undefined && icon.startsWith(ICON));
      expect(icons.length, `${device}${size}: one icon of the mouse`).toBe(1);
      // The two moments draw two icons: the lit button is the held click's alone.
      expect(icons[0] === ICON, `${device}${size}: ${icons[0]}`).toBe(device === 'mouse_point');
    }
  }, READS_FILES_MS);

  it('of the mouse is the moment a fresh ride stands on when the app names that device, and its lesson is shown', () => {
    // A run just begun, the rider not yet steered.
    const fresh = runState();
    fresh.rider.steer = { x: 0, y: 0 };
    fresh.rider.vel = { x: 0, y: 0 };
    fresh.rider.prev = { ...fresh.rider.pos };
    fresh.run.overlay = null;
    fresh.boss = null;
    for (const device of MOUSE) {
      const due = lessonNow(fresh, { seen: newAccountLessons(), device, paletteDefault: true, firstHandHoldsTools: true });
      expect(due?.moment, device).toBe(RIDE_MOMENTS[device]);
      const file = layout(SCREEN, due!.moment, COMPUTER);
      show(file.elements, due);
      const key = device === 'mouse_point' ? RIDE_POINT : RIDE;
      const words = everyElement(file).filter(({ el }) => el.text_key === key);
      expect(words.length, device).toBeGreaterThan(0);
      for (const { el } of words) expect(el.hidden === true, `${device}: its words stand`).toBe(false);
    }
  }, READS_FILES_MS);
});

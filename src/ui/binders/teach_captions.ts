// The four lessons (the first-run teaching captions): which lesson is due on a state of the rules, on which
// moment of teach_captions it stands, and the binder that shows the plates due and no other
// (game-plan/SCREENS-run.md, Screen 15, l.883 to l.912; GAME-PLAN-exact-rules.md I2; GAME-PLAN-text.md l.114 to
// l.121; LR497). When a lesson is due is read from the state (the enemies' and the cards' own fields); that it
// was seen is the save's; showing it is this file's. See src/ui/bind.ts for a binder's shape.
import { bindHud, each, kids } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import type { LayoutElement } from '../layouts';
import { settingNumber } from '../../data/index';
import type { State } from '../../sim/contract/types';
import { ticksOf } from '../../sim/contract/ticks';
import { bind as bindWarning, hudKeys } from './boss_warning';
import { newAccountLessons } from './fixtures/account';
import { layPointedRules } from '../pointed-rule';

export const screens = ['teach_captions'] as const;

/** The lessons, by their text keys: the save keeps the keys of the ones shown. */
export const RIDE = 'run.teach.ride';
export const RIDE_POINT = 'run.teach.ride_point';
export const FIRST_CARD = 'run.teach.first_card';
export const CARD_TOOLS = 'run.teach.first_card_tools';
export const FIRST_CHEST = 'run.teach.first_chest';
export const CHEST_COLLECT = 'run.teach.first_chest_collect';
export const FIRST_BOSS = 'run.teach.first_boss';
export const FIRST_BOSS_ALT = 'run.teach.first_boss_alt';

/** The device that last steered, as the ride's lesson draws it (Screen 15 (1)). */
export type RideDevice = 'touch' | 'keys' | 'controller' | 'mouse_hold' | 'mouse_point';
/** The moment of the ride's lesson for each device. */
export const RIDE_MOMENTS: Readonly<Record<RideDevice, string>> = {
  touch: 'teach_ride', keys: 'teach_ride', controller: 'teach_ride_controller', mouse_hold: 'teach_ride_mouse_hold', mouse_point: 'teach_ride_mouse_point',
};
/** What the name of a build's own moment ends with (pipeline/compose/lay.py, MARK: a file the build composed, not approved). */
export const BUILT = '_not_approved';
/** The build's moment of the ride's lesson with a device's icon: the lesson's own moment, the device, the end. */
export const builtRide = (device: RideDevice): string => `${RIDE_MOMENTS.touch}_${device}${BUILT}`;
/**
 * The moment the ride's lesson stands on for a device, in a window that `holds` the files it says it holds.
 * The planning composed each device's icon on the families it is most used with; the build lays the pairs left
 * out, each as a file of its own (O83). PICK (game-plan/SCREENS-run.md l.889, "the icon of the device last
 * used"; "it changes at once when the player changes device"): where the window holds the build's file of the
 * device, the lesson stands on it; where it holds none, on the device's own moment, as before.
 */
export function rideMoment(device: RideDevice, holds: (moment: string) => boolean): string {
  const built = builtRide(device);
  return holds(built) ? built : RIDE_MOMENTS[device];
}
export const HAND_MOMENTS = { first: 'teach_first_hand', second: 'teach_second_hand' } as const;
export const CHEST_MOMENTS = { reveal: 'teach_first_chest_reveal', summary: 'teach_first_chest_summary' } as const;
export const BOSS_MOMENTS = { marks: 'teach_first_boss', alt: 'teach_first_boss_alt' } as const;

/** What the rules do not hold and a lesson needs: the app's and the save's. */
export interface LessonFacts {
  /** The keys of the lessons the account has seen (the save's): a lesson is marked when its showing is over (lessonsOver), not while it stands. */
  seen: readonly string[];
  /** The device that last steered (the app's). */
  device: RideDevice;
  secondThumb?: boolean;
  mouseAim?: boolean;
  stickAim?: boolean;
  /** Live aim changes only the ride plate, not the steering device or card controls. */
  activeAim?: 'stick' | 'mouse' | 'thumb' | 'rideThumb' | null;
  /** Whether the danger marks wear the default palette (the setting `danger_mark_palette`): the first boss's lesson names red only then. */
  paletteDefault: boolean;
  /** Whether the first hand's layout of this window and Text size holds the tools' lesson beside the first card's (holdsLesson of its file). */
  firstHandHoldsTools: boolean;
  /** Whether the window's family and Text size hold a file of a moment of teach_captions (the app's: hasLayout). Left out, the window holds no file of the build's. */
  holds?: (moment: string) => boolean;
  /** Whether the rider has steered this run. Left out, it is read from the state (hasSteered) until the contract holds the tick of the first steer. */
  steered?: boolean;
}
/**
 * The lessons to mark as seen in the save: those that stood a step ago, on a plate the layout held, and stand
 * no longer. A lesson due with no plate in the window's file was not shown and is not marked (l.907, LR497).
 */
export function lessonsOver(before: LessonNow | null, now: LessonNow | null, held: (key: string) => boolean): string[] {
  if (before === null) return [];
  return before.keys.filter((key) => held(key) && (now === null || !now.keys.includes(key)));
}
/** The number of a run's first hand and of its first chest: both are counted from one (src/sim/contract/types.ts, HandOverlay.handNo; Stats.chests). */
export const FIRST = 1;
/** The lesson that stands now: the moment of teach_captions and the keys of its plates. */
export interface LessonNow { moment: string; keys: string[] }

/**
 * Whether the rider has steered. PICK (game-plan/SCREENS-run.md l.907, "fades as soon as the player steers"):
 * until the contract holds the tick of the first steer (asked of CONTRACT 3), a rider that steers, moves or
 * has moved this step has steered; the app may say it outright (LessonFacts.steered).
 */
export function hasSteered(state: State): boolean {
  const { steer, vel, pos, prev } = state.rider;
  return steer.x !== 0 || steer.y !== 0 || vel.x !== 0 || vel.y !== 0 || pos.x !== prev.x || pos.y !== prev.y;
}

/**
 * The lesson due on a state, or null. Each lesson is shown once, the first time its moment is reached, on any
 * run (Screen 15): a lesson the account had seen is never due.
 * - The ride's: from the Ride until the rider steers or `teach_ride_caption_s` has run.
 * - The first card's: on the run's first hand, until the hand closes. The tools' stands beside it where the
 *   layout holds both; else on the next hand, alone (the moment of the second hand).
 * - The first chest's: on the run's first chest, the reveal's while the show plays, the summary's before Collect.
 * - The first boss's: through the warning of the run's first boss, in the words the marks' palette calls for.
 */
export function lessonNow(state: State, facts: LessonFacts): LessonNow | null {
  const seen = (key: string): boolean => facts.seen.includes(key);
  const { run, stats, clock, boss } = state;
  if (run.end !== null || run.pause !== null) return null;
  const overlay = run.overlay;
  if (overlay !== null) {
    if (overlay.kind === 'hand') {
      // The hands of a run are numbered from the first (the contract's HandOverlay.handNo).
      // The first card's stands on the run's first hand. The tools' stands beside it where that layout holds
      // both, and else on the next hand (l.907, LR497): the app draws it there only where that hand's file
      // holds its plate, and marks it seen only when it was drawn (lessonsOver).
      const card = overlay.handNo === FIRST && !seen(FIRST_CARD);
      const tools = !seen(CARD_TOOLS) && (!card || facts.firstHandHoldsTools);
      if (card) return { moment: HAND_MOMENTS.first, keys: tools ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD] };
      return tools ? { moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] } : null;
    }
    // The chest that stands open is counted at its opening (src/sim/chests/index.ts): the first is the count of one.
    if (overlay.kind === 'chest' && stats.chests <= FIRST) {
      if (overlay.stage === 'reveal' && !seen(FIRST_CHEST)) return { moment: CHEST_MOMENTS.reveal, keys: [FIRST_CHEST] };
      if (overlay.stage === 'summary' && !seen(CHEST_COLLECT)) return { moment: CHEST_MOMENTS.summary, keys: [CHEST_COLLECT] };
    }
    return null;
  }
  if (boss !== null && boss.stage === 'warning') {
    const key = facts.paletteDefault ? FIRST_BOSS : FIRST_BOSS_ALT;
    // One lesson in two wordings: either wording seen is the lesson seen.
    const due = stats.bossStartTicks.length === 0 && !seen(FIRST_BOSS) && !seen(FIRST_BOSS_ALT);
    return due ? { moment: facts.paletteDefault ? BOSS_MOMENTS.marks : BOSS_MOMENTS.alt, keys: [key] } : null;
  }
  const steered = facts.steered ?? hasSteered(state);
  if (!seen(RIDE) && !seen(RIDE_POINT) && !steered && clock.tick < ticksOf(rideCaptionSeconds())) {
    const device = rideDevice(facts);
    return { moment: rideMoment(device, facts.holds ?? (() => false)), keys: [device === 'mouse_point' ? RIDE_POINT : RIDE] };
  }
  return null;
}

/** How long the ride's lesson stays unsteered, in seconds: the setting teach_ride_caption_s (game-plan/SCREENS-run.md l.69). */
export const RIDE_CAPTION = 'teach_ride_caption_s';
export const rideCaptionSeconds = (): number => settingNumber(RIDE_CAPTION);

const PLATE = 'plate.lesson';
const TEACH = 'run.teach.';
/** A lesson plate of a file and the words it holds (one lesson a plate, or the first hand's two on one plate). */
export interface LessonPlate { plate: LayoutElement; lines: LayoutElement[] }
export function platesOf(elements: LayoutElement[]): LessonPlate[] {
  const out: LessonPlate[] = [];
  for (const plate of each(elements)) {
    if (plate.part !== PLATE) continue;
    const lines = [...each(kids(plate))].filter((k) => k.text_key?.startsWith(TEACH) === true);
    if (lines.length > 0) out.push({ plate, lines });
  }
  return out;
}
/** The keys of the lessons a file holds. */
export const lessonsOf = (elements: LayoutElement[]): string[] => platesOf(elements).flatMap((p) => p.lines.map((l) => l.text_key!));
/** Whether a file holds the words of a lesson. */
export const holdsLesson = (elements: LayoutElement[], key: string): boolean => lessonsOf(elements).includes(key);

/** Show the words of the lessons due, on their plates, and hide every other lesson of the file. */
export function show(elements: LayoutElement[], due: LessonNow | null): void {
  for (const { plate, lines } of platesOf(elements)) {
    let any = false;
    for (const line of lines) {
      const on = due !== null && due.keys.includes(line.text_key!);
      if (on) delete line.hidden; else line.hidden = true;
      any ||= on;
    }
    if (any) delete plate.hidden; else plate.hidden = true;
  }
}

/**
 * The facts shown until the save and the app's settings reach a binder. PICK (game-plan/SCREENS-run.md l.889,
 * each caption once; l.898, the run's start): a new account that has seen no lesson, the touch
 * device, the default palette of the marks; whether the tools' lesson stands beside the first card's is the file's.
 */
export const shownFacts = (elements: LayoutElement[]): LessonFacts => ({
  seen: newAccountLessons(), device: 'touch', paletteDefault: true, firstHandHoldsTools: holdsLesson(elements, CARD_TOOLS),
});

/**
 * What the run's ui gives of the lessons (the app's, laid as `RunFacts` of src/ui/run-moments.ts; G's mail of
 * Dec 4, 2026, 2:31 AM MT, TEACH FLOW): `lesson`, the facts but the seen ones (the device that last steered,
 * the marks' palette, what the window holds), and `lessonsSeen`, the save's. Each field is taken by itself.
 */
export interface GivenFacts { lesson?: Partial<Omit<LessonFacts, 'seen'>>; lessonsSeen?: readonly string[] }
/** The facts a file is shown by: the app's where the run's ui gives them, the shown facts where it gives none. */
export function factsOf(elements: LayoutElement[], ui: RunUi): LessonFacts {
  const given = ui as RunUi & GivenFacts;
  const shown = shownFacts(elements);
  return { ...shown, ...given.lesson, seen: given.lessonsSeen ?? shown.seen };
}

function rideDevice(facts: LessonFacts): RideDevice {
  if (facts.activeAim === 'stick' && facts.stickAim) return 'controller';
  if (facts.activeAim === 'mouse' && facts.mouseAim) return 'keys';
  if (facts.activeAim === 'rideThumb') return 'touch';
  if (facts.activeAim === 'thumb' && facts.secondThumb) return 'touch';
  return facts.device;
}

/** Use the flourish's space for the mouse cue, keeping the movement keys and plate. */
function showMouseAim(elements: LayoutElement[]): void {
  for (const { plate, lines } of platesOf(elements)) {
    const ride = lines.find(line => line.text_key === RIDE);
    const trail = kids(plate).find(el => el.part === 'timer.flourish');
    if (!ride?.box || !ride.size || !trail?.box) continue;
    trail.hidden = true;
    ride.box[2] = trail.box[0] + trail.box[2] - ride.box[0];
    ride.size *= 0.6;
    ride.text = 'Ride · Move mouse to aim';
  }
}

function showSticks(elements: LayoutElement[]): void {
  for (const { plate, lines } of platesOf(elements)) {
    const ride = lines.find(line => line.text_key === RIDE);
    const stick = kids(plate).find(el => el.part === 'cap.stick');
    const trail = kids(plate).find(el => el.part === 'timer.flourish');
    if (!plate.box || !plate.children || !ride?.box || !stick?.box || !trail) continue;
    const half = plate.box[2] / 2;
    const [x, y, w, h] = stick.box;
    const start = ride.box[0]!;
    trail.hidden = true;
    ride.text = 'Ride';
    ride.box = [start, 0, half - start, plate.box[3]];
    plate.children.push({ ...stick, name: 'controller icon: right stick', text: 'R', box: [half, y, w, h] },
      { ...ride, name: 'aim words', text_key: undefined, text: 'Aim', box: [half + start - x, 0, half - start, plate.box[3]] });
  }
}

/** Keep the lesson's key and bounds. Pair its floating stick with a second one pointing the other way. */
function showThumbs(elements: LayoutElement[], aiming: boolean, secondThumb: boolean): void {
  for (const { plate, lines } of platesOf(elements)) {
    const ride = lines.find(line => line.text_key === RIDE);
    const stick = kids(plate).filter(el => el.name.startsWith('touch icon:'));
    const trail = kids(plate).find(el => el.part === 'timer.flourish');
    if (!plate.box || !plate.children || !ride?.box || !ride.size || !trail) continue;
    // A touchscreen PC has keycaps instead of stick art. Use their space for the same cue.
    if (!stick[0]?.box) {
      const keys = kids(plate).filter(el => el.name.startsWith('key cap '));
      if (!keys[0]?.box) continue;
      const inset = keys[0].box[0];
      for (const key of keys) key.hidden = true;
      trail.hidden = true;
      ride.box = [inset, 0, plate.box[2] - 2 * inset, plate.box[3]];
      ride.align = 'center';
      if (secondThumb) {
        ride.size *= 0.75;
        ride.text = aiming ? 'Left: ride · Drag to aim' : 'Left: ride · Right: aim';
      }
      continue;
    }
    if (!secondThumb) continue;
    const half = plate.box[2] / 2;
    const [start,, diameter] = stick[0].box;
    const inset = start * 0.8;
    const offset = inset + diameter + (ride.box[0] - start - diameter);
    trail.hidden = true;
    for (const part of stick) {
      if (!part.box) continue;
      const [x, y, w, h] = part.box;
      part.box = [inset + x - start, y, w, h];
      plate.children.push({ ...part, name: 'aim ' + part.name,
        box: [half + diameter - (x - start) - w, y, w, h] });
    }
    ride.text = 'Left: ride';
    ride.size *= 0.75;
    ride.box = [offset, 0, half - offset, plate.box[3]];
    plate.children.push({ ...ride, name: 'aim words', text_key: undefined, text: aiming ? 'Drag to aim' : 'Right: aim',
      box: [half + offset - inset, 0, half - offset, plate.box[3]] });
  }
}

/**
 * Over a run: the run's own readings, the warning's own words while a boss's warning stands (the ground's
 * binder, src/ui/binders/boss_warning.ts), and the lessons due by the facts of the run's ui (factsOf). With no run (a moment opened by itself) the
 * file stands as composed. The hand and the chest a moment is composed over stay as the file has them: on a
 * run they are the screens level_up and chest, and the plate is laid over them by the app (lessonNow, show).
 */
export const bind: Binder = (elements, ctx) => {
  const { state } = ctx;
  // Every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts: arm, star, arm
  // mirrored in the rule's own box), before all else, so that a file shown with no
  // run on hand wears it too.
  layPointedRules(elements);
  if (state === null) return;
  if (state.boss !== null && state.boss.stage === 'warning') bindWarning(elements, ctx);
  else { hudKeys(elements); bindHud(elements, state); }
  const facts = factsOf(elements, ctx.ui);
  const due = lessonNow(state, facts);
  show(elements, due);
  // The bridge ring pulls the lower rail into the bottom caption as it widens.
  // Keep the lesson under the HUD until there is room to aim below the horse.
  const rail = state.field.bounds;
  if (ctx.file.shape === 'computer' && state.boss?.stage === 'warning' &&
      rail?.x0 === null && rail.x1 === null && rail.y1 !== null &&
      rail.y1 - state.rider.pos.y < settingNumber('facing_blade_near_L') + settingNumber('facing_blade_length_L')) {
    const lesson = elements.find(el => el.part === PLATE && !el.hidden && el.pin === 'bottom');
    if (lesson?.box) {
      const bottom = Math.max(...elements.flatMap(el =>
        !el.hidden && el.pin?.startsWith('top') && el.box ? [el.box[1] + el.box[3]] : []));
      if (Number.isFinite(bottom)) {
        lesson.pin = 'top';
        lesson.box[1] = bottom + lesson.box[3] / 4;
      }
    }
  }
  if (!due?.keys.includes(RIDE)) return;
  const device = rideDevice(facts);
  if (device === 'touch') showThumbs(elements, facts.activeAim === 'thumb', !!facts.secondThumb);
  if (device === 'keys' && facts.mouseAim) showMouseAim(elements);
  if (device === 'controller' && facts.stickAim) showSticks(elements);
};

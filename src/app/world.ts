// The app's one door to the painted world (kit/REQUESTS.md R8, WORLD BOOT). At boot the app calls the ONE
// install function of src/world/index.ts; at a level's start the land's enter, before the scene is shown; at its
// end the land's leave. The app edits nothing of src/world/. With no pack on disk (and under Node) every answer
// is false and the scene draws its stand-ins, as before there was a door.
//
// The shape is the one the owner of src/world/index.ts mailed (Q1, Dec 3, 2026): `install(base?)` gives a door
// with `ready`, `enter(level)`, `leave(level)` and `faults()`; enter never rejects; twice is one load.
import type { Texture } from 'pixi.js';
import { settingNumber } from '../data/index';
import { asksOver } from '../ui/kit-register';
import type { Hold, KitRegister } from '../ui/kit-register';
import { levelLooks } from '../scenes/level/level-looks';
import type { RideArt, State } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { lostOverLive } from '../ui/flow';
import type { RunUi } from '../ui/flow';
import type { LayoutElement } from '../ui/layouts';
import type { BarFrame, ListedBar, Shown } from '../ui/small-bar-part';
import { pinnedRect } from '../ui/window-rule';
import type { Family, Pin, WindowLayout } from '../ui/window-rule';
import * as world from '../world/index';
import { QUIET_MS } from '../world/sheets/load';
import { onLoopback } from '../loopback';
import { FIELD_UNIT_SETTING, HEALTH_FRAMES } from '../world/marks/field';

/**
 * A body a level can show, as the scene will say it on a body's item: the look, the form and the picture
 * (absent: the first). The door's own shape (src/world/sheets/levels.ts `Shown`), said here so that a door made
 * up by a test needs nothing of src/world/.
 */
export interface ShownBody { readonly look: string; readonly form: string; readonly picture?: number | undefined }
/** The bodies a level can show; nothing where the rules do not know the level. */
export type LooksOf = (level: string) => readonly ShownBody[] | undefined;
/**
 * The scene's own list of a level (src/scenes/level/level-looks.ts `levelLooks`: every body the level can
 * bear, an event's and a helper's with them). A level the rules do not know (a made-up one of a test) has
 * none: the door then loads the level's own groups, as it did before the list.
 */
export const sceneLooks: LooksOf = (level) => {
  try { return levelLooks(level); } catch { return undefined; }
};

export interface WorldDoor {
  readonly ready: Promise<boolean>;
  /** true: the land's pictures stand. false: no pack for that land, a failed load, or Node. */
  /**
   * `shown` (the door's word, src/world/index.ts: "the bodies the level can show [...] Their groups are joined
   * to the level's own, so that a body of an event, a helper or a body a rule births stands at the level's
   * start. The list takes nothing away"): the scene's list of the level, handed by `WorldBoot.begin`.
   */
  /**
   * `ride` (THE STAGES OF A LEVEL, src/world/index.ts `WorldDoor.enter`: "handed by THE PLAYED GAME ALONE, at
   * every beginning of a ride (a new level, and the same level again: Retry, Restart): the ride's own state,
   * and `null` at the press, where no state stands yet; the answer is waited for before the ride's first step,
   * AND THE PAGE'S CLOCK BEGINS ANEW AT THE ANSWER ... THE DRIVEN DRIVE HANDS NOTHING"): `WorldBoot.begin` and
   * `ask` hand it where the page is the played game (`card`), and no third word at all where it is not.
   */
  enter(level: string, shown?: readonly ShownBody[], ride?: State | null, opening?: boolean, start?: RideArt): Promise<boolean>;
  /**
   * ONCE A PICTURE (THE STAGES OF A LEVEL, src/world/index.ts `WorldDoor.tend`: "Called by the one who holds
   * the renderer, in the played game alone, for EVERY picture of a ride whose land has entered and whose card
   * is there ... AFTER the picture's steps and BEFORE the scene is drawn ... GIVEN BACK: the sheets that stand
   * newly and are due on the card NOW ... the caller sends each in that same picture, in this order, and tells
   * `carded` for each one sent"). `atRest`: the page's word that the standing screen rests
   * (src/app/rest-word.ts). Absent on a door without stages: nothing is called then.
   */
  tend?(level: string, state: State, atRest?: boolean): readonly Texture[];
  cancelPending?(level: string): void;
  leave(level: string): void;
  /** One line a failed load; empty where all stands. */
  faults(): readonly string[];
  /**
   * The packs the level draws from (the common pack and the land's) that EXIST and do not stand, read after
   * `enter` has answered: a load that failed. Empty where all stands, and where a pack does not stand because
   * there is none (its pictures are owed: the plan's stand-ins). Absent on a door that names none.
   */
  missing?(level: string): readonly string[];
  /**
   * The sheets of a level that stand, the shared pack's first (src/world/index.ts, the sheets builder's word of
   * Dec 4, 2026, 7:34 PM MT: "for the one who holds the renderer to send to the card after `enter(level)` and
   * before the land's first step, so that no sheet goes there in mid play"). The door sends nothing itself.
   * Absent on a door that names none (the door before that word): nothing is sent then, as before.
   */
  sheets?(level: string): readonly Texture[];
  /**
   * THE SHEET IS ON THE CARD (src/world/index.ts `carded`; the lead's ruling of Dec 6, 2026, 9:00 PM MT: "each
   * sheet closed once it is on the card and at part"): told for a sheet `sheets(level)` named, after it was
   * sent, by the played game alone. The door lets the sheet's unpacked picture go. Absent on a door that keeps
   * every picture: nothing is told then.
   */
  carded?(sheet: Texture): void;
  /**
   * THE CARD WAS LOST AND IS BACK (src/world/index.ts `again`): every sheet that was told `carded` is loaded
   * again from its file; the answer comes when each holds its picture again (false where a file did not come).
   * Never rejects. Absent on a door that keeps every picture: nothing is waited for then.
   */
  again?(retryMissing?: (sheet: Texture) => void): Promise<boolean>;
  /**
   * The level that follows the one BEING PLAYED is fetched ahead (the sheets builder's word of Dec 5, 2026,
   * 3:57 AM MT: "the door itself names what follows it (the same land's next level; nothing after a land's
   * last) and asks the net for the sheet files of that level's groups that do not stand: a plain fetch into
   * the browser's own cache, NOT decoded, no texture made, nothing for the card. It returns nothing, never
   * throws, never rejects, writes no fault"). Absent on a door that fetches nothing ahead.
   */
  ahead?(level: string): void;
  /**
   * THE SHARED PACK IS ASKED WHEN THE TITLE STANDS (the lead's ruling of Dec 6, 2026, 12:48 AM MT: "the shared
   * pack asked after the Title stands: your boot line calls his word door.common() when the Title stands";
   * agreed with the sheets builder the same hour): the door asks for the shared pack at the first of this
   * word, `enter`, `warm` or a READ of `ready`, all one asking; `install()` alone asks nothing. True when the
   * pack stands, false when it did not load; it never throws. Absent on a door that asks at its install, as
   * before the word: nothing is called then.
   */
  common?(starter?: boolean, start?: RideArt): Promise<boolean>;
  /**
   * The files a level's `enter` asks of the net and how many of them have answered (asked of the sheets builder
   * Dec 5, 2026, 9:08 PM MT, for the mark of a press that starts a level, src/ui/press-taken.ts: "each
   * pack.json and each sheet of the groups it loads, the shared pack's too where it is still coming; whole
   * numbers, come never above asked"). Absent on a door that counts none: `WorldBoot.landParts` then counts the
   * land as one part.
   */
  coming?(level: string): { asked: number; come: number; askedBytes?: number | null; comeBytes?: number | null };
  /**
   * THE WARMING (src/world/index.ts, the lead's YES of Dec 5, 2026, 9:10 PM MT: "for the one who knows a level
   * before it is entered (the Title, before RIDE is pressed)"): the land's list and the sheets
   * `enter(level, shown)` would load are asked of the net and left to the browser; nothing is decoded, no
   * texture is made, nothing is for the card, and the level's own `enter` asks for the same files. It answers
   * nothing and never throws. Absent on a door that warms nothing.
   */
  warm?(level: string, shown?: readonly ShownBody[]): void;
}
/**
 * The renderer's own call that lays a picture on the card now (PixiJS 8: `renderer.texture.initSource` of the
 * picture's source), given by the page that holds the renderer (`WorldBoot.card`).
 */
export type ToCard = (sheet: Texture) => void;
export type Install = (base?: string) => WorldDoor;

/** No painted world: every answer is false, nothing is loaded and the scene draws its stand-ins. */
export const noWorld: Install = () => ({ ready: Promise.resolve(false), enter: () => Promise.resolve(false), leave: () => {}, faults: () => [] });

/** The install of src/world/index.ts where it exports one; none until then, with no edit here when it comes. */
const installed = (): Install => (world as { install?: Install }).install ?? noWorld;
/**
 * The same door with `missing` (R119 (a)), read off what src/world/index.ts gives today: a pack is one that
 * exists and does not stand where it is not entered and the door has a fault line of it (`<pack>: <why>`; a
 * pack on no list is never asked for and has none). A door that names its own `missing` keeps it.
 * PICK (the ruling of Dec 4, 2026, 2:58 PM MT names the rule and no door word): read here from the door's own
 * exports, with no edit of src/world/; a word `missing` of the door's own replaces this with no edit here.
 */
export const installOfWorld = (): Install => (base) => {
  const door = installed()(base);
  if (door.missing !== undefined) return door;
  const { SHARED, packOf, entered } = world as Partial<Pick<typeof world, 'SHARED' | 'packOf' | 'entered'>>;
  if (SHARED === undefined || packOf === undefined || entered === undefined) return door;
  const missing = (level: string): readonly string[] =>
    [...new Set([SHARED, packOf(level)])].filter((pack) => !entered(pack) && door.faults().some((line) => line.startsWith(`${pack}: `)));
  // `ready` is read when it is asked for, never here: a read of it asks the door for the shared pack (`WorldDoor.common`).
  return { get ready() { return door.ready; }, enter: (level, shown, ...ride) => door.enter(level, shown, ...ride), ...(door.tend === undefined ? {} : { tend: (level: string, state: State, atRest?: boolean) => door.tend!(level, state, atRest) }), leave: (level) => door.leave(level), faults: () => door.faults(), missing, ...(door.common === undefined ? {} : { common: () => door.common!() }), ...(door.warm === undefined ? {} : { warm: (level: string, shown?: readonly ShownBody[]) => door.warm!(level, shown) }) };
};

/** The part of a scene that takes the player's graphics quality (the level's view; absent on a scene that has none). */
export interface TakesQuality { setQuality?(word: string | null): void }
/**
 * The part of a scene that takes the word of the player's `flashing` for its painters (the level's view,
 * src/scenes/level/view.ts `setFlashing`; the scene agent's mail of Dec 3, 2026, 12:14 PM MT: "through the
 * optional member as you call setQuality, once at boot before the first drawing and at each change; after setQuality").
 */
export interface TakesFlashing { setFlashing?(word: string | null): void }
/**
 * The part of a scene that takes the steps since the run's end (the level's view, src/scenes/level/view.ts
 * `setSinceEnd`; the scene builder's mail of Dec 6, 2026, 7:40 AM MT: "0 on the picture of the ending step
 * itself ... 1 after the first call of core.step that took no step of the rules, and so on ... `null` = not
 * told: the scene then reads the gate as today ... call it through an optional member (a TakesSinceEnd of
 * src/app/world.ts, as TakesFlashing)"). Absent on a scene that has none.
 */
export interface TakesSinceEnd { setSinceEnd?(steps: number | null): void }
/**
 * The steps since the run's end, told to the scene before each drawing (src/app/game.ts `paint`; the lead's
 * ruling of Dec 6, 2026, 7:39 AM MT: the knight's fall did not play on the page, for the rules take no step
 * after the end and the fall's age was read from the gate). The scene keeps the last word; a scene without
 * the door is told nothing. The count is the loop's (src/app/core.ts `sinceEnd`).
 */
export function tellSinceEnd(scene: TakesSinceEnd, steps: number | null): void {
  scene.setSinceEnd?.(steps);
}
/**
 * The part of a scene that takes the word that a screen of the app's own halts the field (the level's view,
 * src/scenes/level/view.ts `setFieldHalted`; the scene builder's mail of Dec 8, 2026, 10:44 AM MT: "call it with
 * true at the step RunUi.controllerLost goes up over live play and with false at the step it goes down; it
 * stands through reset(), so a run begun anew needs your false"). Absent on a scene that has none.
 */
export interface TakesFieldHalted { setFieldHalted?(on: boolean): void }
/**
 * Whether the field is halted by a screen of the app's own, told to the scene before each drawing (src/app/game.ts
 * `paint`; the lead's order of Dec 8, 2026, 10:09 AM MT, row O1734's sixth screen: the field's numbers are cut
 * at the step the lost-controller prompt opens over live play; his term of 10:53 AM MT: true at every step the
 * prompt stands over live play and false at every other, across a run begun anew). The word is the flow's own
 * (src/ui/flow.ts `lostOverLive`); with no run it is false.
 * PICK (the scene builder's mail names the two steps, up and down; no line says how the page keeps them): the
 * word is TOLD AT EVERY PICTURE, as the steps since the end are (`tellSinceEnd`), not at the two changes. Why:
 * the scene keeps the word through reset(), so a false told only where the prompt goes down is forgotten by
 * every way a run ends or begins under it, and it would cut every number of the next ride; the same word told
 * again changes nothing in the scene (his test, tests/scenes/level/numbers-halted.test.ts). Undone by a call
 * at the two changes alone.
 */
export function tellFieldHalted(scene: TakesFieldHalted, state: State | null, ui: Pick<RunUi, 'controllerLost'>): void {
  scene.setFieldHalted?.(state !== null && lostOverLive(state, ui));
}
/** A box of the window as the scene's door takes it (src/contracts/level-scene.ts `setCovered`): the canvas's device pixels, from the window's top left. */
export interface CoveredBox { x: number; y: number; w: number; h: number }
/** The part of a scene that takes the boxes the page covers the field with (src/contracts/level-scene.ts `setCovered`). Absent on a scene that holds nothing from under a box. */
export interface TakesCovered { setCovered?(figures: readonly CoveredBox[] | null, standing?: readonly CoveredBox[] | null): void }
/** The name of the run's clock's part in the layouts of the screens over a ride (src/ui/layouts: at each file's top level, its words the key `run.hud.clock`). */
export const RUN_CLOCK = 'clock';
/** The name of the boss warning's banner's part in the layouts of the screens that show a warning (src/ui/layouts/boss_warning and the lessons' files of src/ui/layouts/teach_captions that lay it: at each file's top level, the kit's part `banner.danger`). */
export const WARNING_BANNER = 'boss warning banner';
/**
 * THE BOX OF THE RUN'S CLOCK, TOLD TO THE SCENE BEFORE EACH DRAWING (the keeper's row O2577; the lead's pm171 of
 * Dec 10, 2026, 1:51 AM MT: "on the sideways phone at the fields top the runs clock is drawn across the upper
 * gates spikes of land 1 ... it is the interfaces place, not the walls"; src/contracts/level-scene.ts
 * `setCovered`: "`standing`, the boxes under which it draws its standing pictures thin (the run's clock ...)",
 * "in the canvas's device pixels, as `resize` has them", "Told by the page (src/app/) at a frame"; lent to the
 * scene's builder by the app's builder, Dec 11, 2026, 8:40 PM and 8:48 PM MT).
 * `laid`: the screen as the page last laid it, with the family it was laid for (src/app/game.ts `laidNow`);
 * `lay`: the window's layout. The clock is the laid part named RUN_CLOCK at the list's top level, and its box
 * is where the window's rule places it (src/ui/window-rule.ts `pinnedRect`, which the composer places a pinned
 * part by), handed as the second list. The box is taken back (null) where no screen is laid, where the screen
 * laid shows no such part with a box and a pin, and where the screen was laid for another family than the
 * window's (a phone turned: the page lays the screen again steps later). A scene without the door is told nothing.
 * PICK (the door says "the run's clock" and names no part): THE CLOCK'S OWN BOX ALONE, not its two flourishes
 * beside it. Why: the row is of the numerals on the spikes; the flourishes are small and stand lower. To undo:
 * hand the flourishes' boxes with it.
 * THE BOX OF THE BOSS WARNING'S BANNER, IN THE FIRST LIST (the keeper's row O893 (iii); src/contracts/
 * level-scene.ts `setCovered`: "`figures`, the boxes the scene holds its damage figures from under (the boss
 * warning's banner ...)"; this one call lent to the scene's builder by the app's builder, Dec 12, 2026,
 * 2:34 PM MT). The banner is the laid part named WARNING_BANNER at the list's top level, placed as the clock
 * is; outside a boss fight the first list is null where the screen shows no such banner, and under the
 * same three takings back as the clock's. Each list is told by its own part: a warning with no clock hands
 * the banner's box and null.
 * PICK (the door says "the boss warning's banner" and names no part): THE BANNER'S OWN PLATE ALONE, not the
 * name and the kind word laid on it. Why: the scene keeps a figure under a box's foot, and the plate is what
 * hides a figure. To undo: hand the words' boxes with it.
 * PICK: A BANNER A BINDER HAS HIDDEN IS NOT HANDED (src/ui/layouts.ts `hidden`: "leave the element and its
 * children out"): what is not laid covers nothing. The clock's finding stays as it stood. To undo: drop the
 * word `hidden` from the banner's finding.
 * PICK: TOLD AT EVERY PICTURE, as `tellFieldHalted` is: the scene keeps the word through reset(), and the same
 * word told again changes nothing in it. To undo: tell at a change of the screen alone.
 */
export function tellCovered(scene: TakesCovered, laid: { laid: { elements: readonly LayoutElement[] }; family: Family } | null, lay: WindowLayout): void {
  const parts = laid === null || laid.family !== lay.family ? [] : laid.laid.elements;
  const placed = (el: LayoutElement): boolean => el.box !== undefined && el.pin !== undefined;
  const boxOf = (part: LayoutElement): CoveredBox => {
    const [x, y, width, height] = part.box as [number, number, number, number];
    const rect = pinnedRect(lay, { x, y, width, height }, part.pin as Pin);
    return { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
  };
  const banner = parts.find((el) => el.name === WARNING_BANNER && placed(el) && el.hidden !== true);
  const clock = parts.find((el) => el.name === RUN_CLOCK && placed(el));
  // Replays can have hudTop = 0 even with a boss HUD on screen. Give the number
  // painter the actual obstacles, not a full-width strip: a moved clock or boss
  // bar leaves room for the hit to stay near its target.
  const boss = parts.find((el) => el.name === 'boss health bar' && placed(el) && !el.hidden);
  const figures: CoveredBox[] = banner ? [boxOf(banner)] : [];
  const clockBox = clock && boxOf(clock);
  if (boss) {
    figures.push(boxOf(boss));
    if (clockBox && !clock?.hidden) figures.push(clockBox);
    for (const el of parts) {
      // A lord's final hit can still be rising when the clear caption appears below the bar.
      if (el.name !== 'experience bar' && el.name !== 'boss name plate' && el.name !== 'boss name' && el.name !== 'Level clear pill') continue;
      if (!el.hidden && placed(el)) figures.push(boxOf(el));
    }
  }
  scene.setCovered?.(figures.length ? figures : null, clockBox ? [clockBox] : null);
}
/**
 * The part of a scene that takes the player's Guide arrows (the level's view, `setGuideArrows`; the scene agent's
 * mail of Dec 3, 2026, 11:11 PM MT: on until it is called, standing through reset(); the lead's order of 11:33 PM
 * MT, BUILD-37 point 3 (f)). Off, the scene lists no gold cue of an elite going off or coming on: the plan's
 * edge arrows for off-screen elites (game-plan/GAME-PLAN-settings.md l.39); its danger marks stay.
 */
export interface TakesGuideArrows { setGuideArrows?(on: boolean): void }
/**
 * The part of a scene that names the elites whose coming cue its last tick lists (the level's view, `cuedBodies`;
 * the scene agent's mail of Dec 3, 2026, 11:11 PM MT: none before a first tick, after reset() and while Guide
 * arrows are off; "copy what you keep"). Absent on a scene that draws no such cue.
 */
export interface NamesCued { cuedBodies?(): readonly number[] }
/** The elites the scene cues now, copied: the scene's list is its own and is used again by its next tick. */
export const cuedOf = (scene: NamesCued): number[] => [...(scene.cuedBodies?.() ?? [])];
/**
 * The part of a scene that hands the small health bars its last picture listed and that picture's camera (the
 * level's view, `listedBars` and `pictureCamera`; the keeper's row O1829: the edge marker gives way to its own
 * body's bar, src/ui/small-bar-part.ts). Absent on a scene before those doors: then no bar is a part and the
 * marks stand as they stood.
 */
export interface ListsBars { listedBars?(): readonly ListedBar[]; pictureCamera?(): Shown | null }
/** What src/ui/small-bar-part.ts `smallBarParts` is handed of the scene and of the bars' painter. */
export interface BarsSeen { readonly bars: readonly ListedBar[]; readonly track: BarFrame | null; readonly unitL: number; readonly cam: Shown }
/**
 * The bars of the scene's last picture, the bar's frame and the part's unit as their painter reads them
 * (src/world/marks/field.ts), and the picture's camera; null where the scene has no such door or no picture yet.
 */
export function barsSeen(scene: ListsBars): BarsSeen | null {
  const cam = scene.pictureCamera?.() ?? null;
  const bars = scene.listedBars?.();
  if (cam === null || bars === undefined) return null;
  return { bars, track: world.frameInfo(HEALTH_FRAMES.track), unitL: settingNumber(FIELD_UNIT_SETTING), cam };
}

/**
 * The part of the screens' kit that holds its pictures by the time (src/ui/paint.ts `Kit.hold`): `run` where a
 * ride begins, with the ride's list of single pictures; `over` before a screen of the time over a ride;
 * `menus` where the ride is left. Absent on a kit that loads nothing of its own.
 */
export interface TakesHold { hold?(word: Hold, asked?: readonly string[]): Promise<void> }

/**
 * The time a drawing is of (the three times of src/ui/kit-register.ts): the menus' outside a ride; in one, the
 * time over it where the screen that stands asks it (the register's own list, `asksOver`: Defeat, Victory, the
 * screens behind a pause), the ride's on every other. No screen is named here.
 */
export function timeOf(register: KitRegister, riding: boolean, screen: string): Hold {
  if (!riding) return 'menus';
  return asksOver(register, screen) ? 'over' : 'run';
}

/** What the door did, for the page's check and a log. */
export interface WorldReport { level: string | null; entering: boolean; painted: boolean; quality: string | null; flashing: string | null; guideArrows: boolean | null; held: Hold; holding: boolean; faults: readonly string[] }

/**
 * The lines of the page's stand-ins list for packs that did not load: one a fault, none where all stands. A
 * pack that exists and did not load starts no level (R119, the lead's ruling of Dec 4, 2026, 2:58 PM MT:
 * `ask`, and the plate of src/ui/land-refused.ts); under the dev switch that rides on stand-ins on purpose
 * the level begins on them. Either way the fault is named here and in `report().faults`.
 */
export function failedPacks(report: WorldReport): { id: string; what: string; endsWhen: string }[] {
  return report.faults.map((fault) => ({ id: 'world.pack', what: `A pack of the painted world did not load, and what it paints is drawn as its stand-in: ${fault}`, endsWhen: 'The pack loads from the built site.' }));
}

export class WorldBoot {
  private readonly door: WorldDoor;
  private level: string | null = null;
  private waiting: Promise<boolean> | null = null;
  private pressArt = '';
  /** The presses sharing this enter also share its one silent retry, not their other waits. */
  private checking: { entry: Promise<boolean>; answer: Promise<boolean> } | null = null;
  private stands = false;
  private told: string | null = null;
  private flash: string | null = null;
  private arrows: boolean | null = null;
  /** The time the kit was last told: outside a ride at boot, where it holds every picture. */
  private held: Hold = 'menus';
  private coming: Promise<void> | null = null;
  /** The ride's list as it was last told, and its coming while a ride that begins waits for it. */
  private listed: string | null = null;
  /**
   * The family of the window the page last said (src/ui/paint.ts `WindowTeller`: the kit reads the family at its
   * first use and at every telling); null until the page first says one.
   */
  private family: string | null = null;
  /**
   * The paintings of the page the page last said (src/ui/paint.ts `ScreenTeller`: the kit reads the screen that
   * stands at its first use and at every telling); null until the page first says them.
   */
  private paged: string | null = null;
  private listing: Promise<void> | null = null;
  private outfit: Promise<void> | null = null;
  /** The land asked for has answered. */
  private entered = false;
  /** The door was told to fetch ahead for the level that stands (`stepped`): once a beginning of a level. */
  private toldAhead = false;
  /** The askings of a press that have not answered yet (R119): while one runs the land is not let go. */
  private asks = 0;
  /** The renderer's call that lays a sheet on the card (`card`); none in Node and in a test. */
  private toCard: ToCard | null = null;
  /** The levels the door was told to warm (`warm`): once a level. */
  private readonly warmed = new Set<string>();
  /** The level a ride began on (`begin`): its land may go to the card. A land asked for at a press (`ask`) is none until its ride begins. */
  private ridden: string | null = null;
  /** The land that stands was sent to the card (`lay`): once a load. */
  private laid = false;
  /**
   * A LEVEL THAT STANDS IS BROUGHT TO ITS RIDE (`begin`, `renewing`): the door's answer to the ride's own state
   * is awaited; null where none is.
   */
  private renewed: Promise<void> | null = null;
  /** That answer has come and no picture has passed since (`pictured`): the page's clock is to begin anew. */
  private anew = false;

  /**
   * Boot: the one install, once. `looks`: the bodies a level can show, handed to the door at each `begin`
   * (the lead's order of Dec 6, 2026, 1:25 AM MT, on the packs checker's measure: without the list the page
   * never asked for the sheet of an event's body, so the Warhorn Herald had no sheet at the start of LA1.6 to
   * LA1.10); the scene's own unless a test hands another.
   */
  constructor(install: Install = installOfWorld(), private readonly looks: LooksOf = sceneLooks) { this.door = install(); }

  /** The page tells the door of each sheet it sent (`card`): the played game alone. */
  private tells = false;
  /** The losses and the returns of the card, counted: the newest return alone ends the wait (`back`). */
  private returns = 0;
  /** The card is back and the door's `again` has not answered (`returning`). */
  private awaited = false;
  private needsRepair = false;
  private repairAt: number | null = null;
  private repairDelay = 1;

  private resetRepairClock(): void {
    this.repairAt = null;
    this.repairDelay = 1;
  }

  /**
   * The door is told to ask for the shared pack (`WorldDoor.common`): by the page, at boot where it is driven
   * and when its first screen stands where it goes by the clock (src/app/game.ts). Nothing is waited for and
   * nothing is thrown; a door without the word asked at its install.
   */
  common(starter = false): void { void this.door.common?.(starter).catch(() => false); }

  /**
   * THE LAND A PLAYER IS LIKELY TO RIDE FIRST IS ASKED OF THE NET BEFORE THE PRESS (the lead's ruling of Dec 6,
   * 2026, 6:58 AM MT, on the measure of the Title on a held line: a player who presses RIDE at once waits 36 s
   * at 1,500,000 B a second while 53 million B come: "the land is asked as soon as the Title stands, beside
   * the ride's rows of the kit and before the menus' rows"). The page says the level when its first screen
   * stands (src/app/game.ts `kitHolds`); the door's own word `warm` asks the net for the land's list and the
   * sheets its `enter` would load and leaves them to the browser: nothing is decoded and nothing is on the
   * card, so the menus' pictures and a land's are not held together (row O619), and the press's own asking
   * (`ask`) finds the files in the browser's store. Once a level; nothing for a level that is entered or
   * asked for (its own load asks for its files), nothing on a door without the word, and a word that throws
   * stops nothing.
   * PICK (the ruling says "asked"; it names no word of the door): `warm`, the door's word made for the Title,
   * not `enter`: an `enter` before the press would hold a land decoded beside the menus (the ledger's peak is
   * the base and the HEAVIER of the two, never both). What it costs: on a host that forbids the browser to keep
   * its answers (`no-store`) the land's files come twice. Easiest to undo: the one call in `kitHolds`.
   */
  warm(level: string): void {
    if (this.level === level || this.warmed.has(level)) return;
    this.warmed.add(level);
    try { this.door.warm?.(level, this.looks(level)); } catch { /* the land's own load asks for its files */ }
  }
  /**
   * EACH SHEET OF A PACK IS SENT TO THE CARD BEFORE THE LAND'S FIRST STEP (the lead's ruling of Dec 4, 2026,
   * 4:56 PM MT, cure (b) of the 2048 px packs, as the sheets builder names it, 7:34 PM MT: a land lies on
   * several sheets and the library lays a sheet on the card only in the frame that first draws it, which is a
   * wait in mid play; NO WAIT INSIDE A RIDE, the lead's order of 12:57 PM MT). The page gives the renderer's
   * call here once, when its stage is made. From then `begin` sends every sheet the door names for the level
   * (`WorldDoor.sheets`) when the door has answered and before its own promise settles: the page waits for
   * that promise before the scene shows and before the rules step, so the wait holds the sending. Nothing is
   * sent on a door without the word, and nothing where no call was given (Node, a test).
   * A LAND ASKED FOR AT A PRESS IS SENT WHEN THE MENUS ARE LET GO (`lay`; the lead's YES of Dec 6, 2026, 5:52
   * AM MT, finding (1) of the stand-in red: by R119 the press asks the land while the menu stands, and a land
   * sent at the door's answer was on the card with the menus' pictures until the ride began; row O619: the
   * ledger's peak is the base and the HEAVIER of the menus and a land, never both). So `ask` sends nothing,
   * and the land goes to the card when its ride begins (`begin`) and, where the kit was told the ride with its
   * list, when the kit has answered that telling (`holds`): the menus' pictures are let go then. The page
   * waits for both before the scene shows and before the rules step (`entering`), so the wait still holds the
   * sending. A ride begun by no press is sent as before: at the door's answer, or at the kit's where it is later.
   * THE DOOR IS TOLD OF EACH SHEET SENT (`tells`; the lead's rulings of Dec 6, 2026, 9:00 PM and 9:51 PM MT, and
   * his order of Dec 7, 2:29 AM MT: "the one who holds the renderer tells carded for each sheet of sheets(level)
   * after it is sent, in the played game alone (the driven drive is never told)"): where the page says so, each
   * sheet that went to the card is told to the door (`WorldDoor.carded`), which lets its unpacked picture go.
   * A sheet that could not be sent is not told: it keeps its picture for the frame that first draws it.
   */
  card(send: ToCard, tells = false): void {
    this.tells = tells;
    this.toCard = send;
    // A land that was due on the card before the page had its renderer is sent now.
    if (this.laid && this.level !== null) this.send(this.level);
  }
  /** The land that stands goes to the card, once a load: when it has answered, its ride has begun and the kit has answered the ride's telling. */
  private lay(): void {
    if (this.laid || this.level === null || !this.entered || this.ridden !== this.level || this.listing !== null) return;
    this.laid = true;
    this.send(this.level);
  }
  /** Every sheet the door names for the level, in the door's order; a sheet that cannot be sent goes to the card at its first drawing, as before. */
  private send(level: string): void {
    if (this.toCard === null) return;
    this.sendEach(this.door.sheets?.(level) ?? []);
  }
  /** Each sheet to the card, in the order given; the door is told of each one sent where the page says so (`tells`). */
  private sendEach(sheets: readonly Texture[]): void {
    if (this.toCard === null) return;
    for (const sheet of sheets) {
      try { this.toCard(sheet); } catch { continue; /* the library lays it in the frame that first draws it: not told, it keeps its picture */ }
      if (this.tells) { try { this.door.carded?.(sheet); } catch { /* the door's word says it never throws; a door that does all the same stops nothing */ } }
    }
  }

  /**
   * THE CARD WAS LOST (the page's renderer says so): a return that was being answered is no more the newest,
   * so its answer sends nothing to a card that is gone again.
   */
  lost(): void {
    this.returns += 1;
    this.needsRepair = false;
    this.resetRepairClock();
  }
  /**
   * THE CARD IS BACK (the lead's order of Dec 7, 2026, 2:29 AM MT: "at the return of the card it calls
   * again(), waits for it before the world is drawn for a player, sends the sheets and tells carded anew;
   * Resume is held until again() has answered"): the door loads again from their files the sheets it was told
   * of (`WorldDoor.again`); when it has answered, the land that stands is sent to the card anew and told anew
   * (`send`). Until then the world is not drawn (`returning`: a told sheet would be drawn empty), and the page
   * holds the player's press (src/app/game.ts: the core's hold of a lost context ends at this answer).
   * Answers true where this return is still the newest when the door has answered (no loss and no return
   * since); false else: the newer one answers for itself. On a door without the word nothing is waited for and
   * nothing is sent anew (the library lays its pictures again, as before). Never rejects.
   * Retry a fast failure while the tab is waking, but never start a second
   * blocking request after a full silent timeout. Later repairs run live.
   */
  back(): Promise<boolean> {
    this.returns += 1;
    const mine = this.returns;
    this.needsRepair = false;
    this.resetRepairClock();
    const again = this.door.again;
    if (again === undefined) { this.awaited = false; return Promise.resolve(true); }
    this.awaited = true;
    const until = performance.now() + QUIET_MS;
    const restore = () => Promise.resolve().then(() => this.door.again?.()).catch(() => false);
    return restore()
      .then(ready => !ready && mine === this.returns && performance.now() < until ? restore() : ready)
      .then(ready => {
        if (mine !== this.returns) return false;
        this.needsRepair = !ready;
        if (this.laid && this.level !== null) this.send(this.level);
        this.awaited = false;
        return true;
      });
  }
  /** The card is back and the door has not answered yet (`back`): the world is not drawn for a player. */
  returning(): boolean { return this.awaited; }

  /** Online and Resume can arrive together. Neither waits for another download. */
  async retryMissingSheets(): Promise<void> {
    if (!this.needsRepair || !this.door.again) return;
    const mine = this.returns;
    this.needsRepair = false;
    this.repairAt = null;
    const ready = await this.door.again(sheet => {
      if (mine !== this.returns || !this.laid || this.level === null) return;
      if (this.door.sheets?.(this.level).includes(sheet)) this.sendEach([sheet]);
    }).catch(() => false);
    if (mine !== this.returns) return;
    this.needsRepair = !ready;
    if (ready) this.resetRepairClock();
  }

  /**
   * THE LEVEL AFTER THE ONE PLAYED IS FETCHED AHEAD (the lead's order of Dec 5, 2026, 3:51 AM MT, for the
   * level that loads its own bodies): the door's `ahead` is called ONCE a level that begins, AT THE RIDE'S FIRST
   * STEP (`stepped`; the lead's ruling of Dec 5, 2026, 9:10 PM MT, row (a), on the sheets builder's measure
   * that the next level's sheets came beside the first level's own files after RIDE: "ahead is called at the
   * rides first step, not at the lands answer"). Nothing waits for it: the word returns nothing, and what it
   * fetches is decoded and sent to the card at that next level's own `enter` and `sheets`, not here (NO WAIT
   * INSIDE A RIDE). Nothing on a door without the word. A word that throws all the same stops nothing.
   * PICK (the order names the call and the settled word names "ONCE a level"; neither names a level that does
   * not start): a level a pack of which exists and does not stand (`missing`, R119) asks nothing ahead, since
   * the press asks its land twice and the level is not played. Easiest to undo: the one `refused` line.
   */
  private ahead(level: string): void {
    if (this.door.ahead === undefined) return;
    const refused = (this.door.missing?.(level).length ?? 0) > 0;
    if (refused) return;
    try { this.door.ahead(level); } catch { /* the level's own `enter` asks for what did not come */ }
  }

  /**
   * A level begins. The same level again (Retry, Restart) keeps its pictures; another level leaves the one
   * before first. The promise answers when the scene may be shown: true painted, false on stand-ins.
   */
  begin(level: string, ride: State | null = null, outfit: Promise<void> | null = null): Promise<boolean> {
    this.ridden = level;
    this.resetRepairClock();
    this.outfit = outfit;
    // THE LEVEL STANDS ALREADY (it was asked for at the press, or it is the same level again: Retry, Restart):
    // the played game enters the door again with the ride's own state (`renew`).
    const stood = this.tells && ride !== null && this.level === level && this.waiting !== null;
    const mine = this.enter(level, ride);
    if (stood) this.renew(level, ride);
    // A land asked for at the press that has answered already goes to the card now, or when the kit has answered (`lay`).
    this.lay();
    if (!outfit) return mine;
    const release = () => { if (this.outfit === outfit) this.outfit = null; };
    return Promise.all([mine, outfit.then(release, release)]).then(([painted]) => painted);
  }
  /**
   * THE SAME LEVEL, ENTERED AGAIN WITH ITS RIDE'S STATE (the stages of a level, `WorldDoor.enter`: "the same
   * level again is brought to it: nothing is asked where it stands already"; the sheets builder's word of Dec 8,
   * 2026, 12:56 AM MT: "enter twice with no leave (null at the press, state at the beginning)" is held by his
   * door). Until the door answers no step is taken and the door is not tended (`renewing`); THE FIELD STAYS
   * DRAWN (this is no `entering`: the land stands, and its ride's first picture draws none of the sheets that
   * are away). AT THE ANSWER THE PAGE'S CLOCK BEGINS ANEW: one picture more passes with no step (`pictured`),
   * so the picture after it is a first picture of src/app/frame-clock.ts (drawn with no step, the card waited
   * for), and what the answer brought is sent in it, before the ride's clock begins; also where the answer came
   * between two pictures (STATED by the sheets builder's probe, case=retry: where the clock ran on, the sending
   * fell on a stepped picture and the stall rule raised the Pause).
   * A door that throws or rejects here (its word says it never does) holds nothing: the ride goes on.
   */
  private renew(level: string, ride: State): void {
    let asked: Promise<boolean>;
    try { asked = this.door.enter(level, this.looks(level), ride); } catch { return; }
    const mine: Promise<void> = asked.then(() => undefined, () => undefined).then(() => {
      if (this.renewed !== mine) return;
      this.renewed = null;
      this.anew = true;
    });
    this.renewed = mine;
  }
  /**
   * A level that stands is being brought to its ride, or was and no picture has passed since: the page takes
   * no step and does not tend the door, and keeps the field drawn.
   */
  renewing(): boolean { return this.renewed !== null || this.anew; }
  /**
   * A picture has passed (the page's loop says so after each one it paints): where the door has answered a level
   * brought to its ride, the hold ends with this picture, which took no step (`renewing` was read before it).
   */
  pictured(): void { if (this.renewed === null) this.anew = false; }

  /**
   * ONCE A PICTURE OF A RIDE (`WorldDoor.tend`), by the page that holds the renderer, after the picture's steps
   * and before the scene is drawn: the sheets the door gives back are sent to the card in this picture, in the
   * door's order, and the door is told of each one sent, as for the sheets of a level's beginning (`send`).
   * The played game alone (`card`), a land that went to the card (`lay`), and not while the level is brought to
   * its ride (`renewing`: the door's contract, "hold the steps and tend until it answers"). A door without the
   * word, a page without a renderer, Node: nothing. A door that throws (its word says it never does) stops
   * nothing: nothing is sent in that picture.
   */
  tend(state: State, atRest: boolean): void {
    if (!this.tells || this.toCard === null || this.level === null || !this.laid || this.renewing() || this.door.tend === undefined) return;
    // A host can recover without an online event. Keep riding, retrying only
    // failed sheets after 1, 2, 4, then 8 seconds of actual play.
    if (this.needsRepair) {
      const tick = state.clock.tick;
      this.repairAt ??= tick + ticksOf(this.repairDelay);
      if (tick >= this.repairAt) {
        this.repairDelay = Math.min(8, this.repairDelay * 2);
        void this.retryMissingSheets();
      }
    }
    let due: readonly Texture[];
    try { due = this.door.tend(this.level, state, atRest); } catch { return; }
    this.sendEach(due);
  }

  /**
   * The door is asked for a level's land, by a ride that begins (`begin`) or by a press (`ask`); the same level again asks nothing.
   * ANOTHER LEVEL OF THE LAND THAT STANDS IS ENTERED WITH NO LEAVE BETWEEN (row O1562 of work/OWED.md, the third
   * screens' helper's: "Between two levels of one land the land's base pictures are decoded again: the app
   * leaves a level before it enters the next"). The door's own `enter` brings a land that stands to another of
   * its levels: what the level adds is loaded, what it drops is let go, the rest stays
   * (tests/world/sheets/groups.test.ts); its `leave` lets the whole land go, and the enter after it decoded
   * the base again. The land of a level is the world's own word for it (src/world/index.ts `packOf`), so no
   * name is cut apart here. A level of another land leaves the land before, as it did; the level's end
   * (`drop`) leaves the level that stands, once.
   */
  private enter(level: string, ride: State | null = null, opening = false, start?: RideArt, commonOnly = false): Promise<boolean> {
    if (!commonOnly && this.level === level && this.waiting !== null) return this.waiting;
    if (this.level !== null && world.packOf(this.level) !== world.packOf(level)) this.door.leave(this.level);
    this.level = level;
    this.stands = false;
    this.laid = false;
    this.renewed = null;
    this.anew = false;
    // The played game hands the ride's state, and null at the press; the driven drive hands no third word at all.
    const asked = commonOnly && this.door.common ? this.door.common(opening, start)
      : this.tells && start ? this.door.enter(level, this.looks(level), ride, opening, start)
      : this.tells && opening ? this.door.enter(level, this.looks(level), ride, true)
      : this.tells ? this.door.enter(level, this.looks(level), ride) : this.door.enter(level, this.looks(level));
    const mine: Promise<boolean> = asked.then((painted) => {
      // An answer that comes after the level was left, or after another began, is no answer for what shows.
      if (this.waiting !== mine) return false;
      this.stands = painted;
      this.entered = true;
      // What stands is sent to the card before this answers where its ride has begun (`lay`): the shared pack's sheets too where the land's do not stand.
      this.lay();
      return painted;
    });
    this.entered = false;
    this.toldAhead = false;
    this.waiting = mine;
    return mine;
  }

  /**
   * The ride has taken a step (the page says so at every step of a ride): at the FIRST step of a level whose
   * land has answered the door is told to fetch ahead (`ahead`), once for that beginning of the level; a step
   * before the answer, with no level, or after the first asks nothing.
   */
  stepped(): void {
    if (this.level === null || !this.entered || this.toldAhead) return;
    this.toldAhead = true;
    this.ahead(this.level);
  }

  /**
   * Unless explicitly detached, RIDE again can join either enter. Only the owner of that exact
   * enter may read the missing packs or leave them: even the same level may have been entered anew.
   */
  private checkLand(level: string, opening: boolean, start?: RideArt) {
    // After cancelling, a different loadout or imported save can enter
    // the same level before the previous request has even answered.
    const art = start ? JSON.stringify([opening, start.loadout.starter, start.loadout.mount,
      start.loan, [...new Set(start.poolUnlocks)].sort()]) : opening ? 'opening' : '';
    if (this.level === level && this.pressArt !== art) this.drop();
    this.pressArt = art;
    const entry = this.enter(level, null, opening, start);
    if (this.checking?.entry === entry) return this.checking;
    const missing = (): readonly string[] => this.door.missing?.(level) ?? [];
    const check = async (): Promise<boolean> => {
      try {
        await entry;
        if (this.waiting !== entry) return false;
        const failed = missing();
        if (!failed.length) return true;
        // A timed-out warm land list gets a fresh fetch inside loadPack.
        // If only common failed, keep the recovered land. A standing common
        // with incomplete groups still needs the normal full entry below.
        if (import.meta.env?.LOCAL_PLAY && !onLoopback() && this.door.common &&
            failed.length === 1 && failed[0] === world.SHARED && !world.entered(world.SHARED)) {
          share.entry = this.enter(level, null, opening, start, true);
        } else {
          this.drop();
          share.entry = this.enter(level, null, opening, start);
        }
        await share.entry;
        if (this.waiting !== share.entry) return false;
        if (!missing().length) return true;
        this.drop();
        return false;
      } finally {
        if (this.checking === share) this.checking = null;
      }
    };
    const share = { entry, answer: check() };
    this.checking = share;
    return share;
  }

  /**
   * The press that starts a level (R119 (a)): "every pack that level draws from (the common pack and the
   * land's) must stand. A pack that does not stand is asked once more by the door, with no word. If it still
   * does not stand the level does not start". True: the level may begin, and its own `begin` loads nothing
   * again. A refusal leaves the land; a superseded asking answers false without leaving the newer land.
   * A pack that does not stand because there is none is no refusal (R119 (c)): its pictures are owed.
   * `beside`: what the press asks with the land and waits for before the ride begins (the layouts, the ride's
   * pictures: src/app/game.ts `asksLand`). A land that stands is the press's until that has answered too, well
   * or not, and the asking answers then: no picture painted meanwhile lets it go (`end`), so the ride's
   * beginning finds it entered and loads nothing again (the lead's YES of Dec 6, 2026, 5:52 AM MT, finding
   * (2); MEASURED 5:41 AM MT: a land that answered first was let go by the next picture and entered twice).
   */
  async ask(level: string, beside?: Promise<unknown>, opening = false, start?: RideArt): Promise<boolean> {
    this.asks += 1;
    try {
      const share = this.checkLand(level, opening, this.tells ? start : undefined);
      const stands = await share.answer;
      if (stands && beside !== undefined) await beside.then(() => undefined, () => undefined);
      return stands && this.waiting === share.entry;
    } finally {
      this.asks -= 1;
    }
  }

  /** Back during entry: don't join an abandoned land or earned-mount wait.
   * The entry identity checks in enter/checkLand reject a late answer from the old press. */
  cancelPending(level: string): void {
    if (!this.door.cancelPending || this.level !== level || this.entered || !this.checking) return;
    this.waiting = null;
    this.checking = null;
    this.door.cancelPending(level);
  }

  /** The level ended and no other stands: its pictures are freed. Safe where nothing was entered, and nothing while a land is asked for. */
  end(): void {
    if (this.asks > 0) return;
    this.drop();
  }

  private drop(): void {
    if (this.level === null) return;
    this.door.leave(this.level);
    this.level = null;
    this.waiting = null;
    this.stands = false;
    this.entered = false;
    this.toldAhead = false;
    this.ridden = null;
    this.outfit = null;
    this.laid = false;
    this.renewed = null;
    this.anew = false;
  }

  /** The level whose land is entered or asked for; null between levels. */
  at(): string | null { return this.level; }
  /** The door of the lands names its count of files (`WorldDoor.coming`): the bar under RIDE fills by it and `landParts` stands in for nothing. */
  counts(): boolean { return this.door.coming !== undefined; }
  /** The loader already deducts warm bytes. A common-only retry can still be
   * pending after the original enter's file and byte counts reached their ends. */
  rideLoad(level: string) {
    const ready = this.level === level && this.entered;
    const told = this.door.coming?.(level) ?? { asked: 1, come: ready ? 1 : 0 };
    return { ...told, ready };
  }
  /**
   * The files of a level's land asked of the net and how many have come, by the door's own count where it has
   * one. STAND-IN (the door names no count yet: asked of the sheets builder, see `WorldDoor.coming`): the land
   * is ONE part, come when the door has answered for it. Ends when the door's word stands; no edit here then.
   */
  landParts(level: string): { asked: number; come: number } {
    const told = this.rideLoad(level);
    const asked = Math.max(0, told.asked), come = Math.max(0, Math.min(asked, told.come));
    const { askedBytes, comeBytes } = told;
    if (come === asked || askedBytes == null || comeBytes == null
        || !Number.isSafeInteger(askedBytes) || !Number.isSafeInteger(comeBytes)
        || askedBytes <= 0 || comeBytes < 0 || comeBytes > askedBytes) return { asked, come };
    // Lists and answered sheets already count once. Use the aggregate byte share only
    // within the outstanding weight, reserving half for answers after the last byte.
    return { asked, come: come + (asked - come) * (comeBytes / askedBytes) / 2 };
  }
  /**
   * True from a level's begin until its land has answered, and until the ride's list of single pictures has
   * come (`holds`): the scene is not shown yet and no step is taken.
   */
  entering(): boolean { return (this.level !== null && !this.entered) || this.listing !== null || this.outfit !== null; }
  /** True while the land's pictures stand. */
  painted(): boolean { return this.stands; }

  /** The player's graphics quality, told to the scene at boot and at each change of the option, and not between. */
  quality(scene: TakesQuality, word: string): void {
    if (word === this.told) return;
    this.told = word;
    scene.setQuality?.(word);
  }

  /**
   * The word of the player's flashing, told to the scene at boot and at each change of it, and not between.
   * The report keeps the word the scene took: null while the scene has no such part, so the page's check sees
   * that the level's scene was told and not only asked.
   */
  flashing(scene: TakesFlashing, word: string): void {
    if (word === this.flash || scene.setFlashing === undefined) return;
    scene.setFlashing(word);
    this.flash = word;
  }

  /**
   * The player's Guide arrows, told to the scene at boot and at each change of the setting, and not between.
   * The report keeps what the scene took: null while the scene has no such part (it draws its cues as if on).
   */
  guideArrows(scene: TakesGuideArrows, on: boolean): void {
    if (on === this.arrows || scene.setGuideArrows === undefined) return;
    scene.setGuideArrows(on);
    this.arrows = on;
  }

  /**
   * The screens' kit is told the time of its pictures: `run` at a ride's beginning with the ride's list, `over`
   * before a screen of the time over a ride, `menus` when the ride is left; each once at the change and not
   * between (a Retry inside a ride tells nothing; a ride whose list is another list is told). The kit's own
   * queue keeps the order; a call that fails is the kit's stand-ins and no fault of the ride.
   * Answers the kit's answer for the caller to wait for, never one that fails; null where nothing new was told,
   * where the kit takes no such word, and where nothing is waited for.
   * WHAT IS WAITED FOR. `menus` and `over`: the first frame of a screen of that time (`holding`; the lead's
   * order of Dec 4, 2026, 12:57 PM MT: such a screen "asks the loader for its pictures and shows its first frame
   * only when they are there"). `run` with a list, from the menus or with another list than the last: the
   * ride's first step, as its land is waited for (`entering`).
   * PICK (the lead's ruling of Dec 4, 2026, 6:25 PM MT, "that is a wait inside a ride and it goes"; the order of
   * 12:57 PM MT, "NO WAIT INSIDE A RIDE"; game-plan/BALANCE-feel.md l.412, the land's first drawing is no stall
   * of the ride): the ride's list is waited for BEFORE the ride, with its land, so the HUD's first frame holds
   * its slot's picture and no hand waits. Easiest to undo: `listing` out of `entering`.
   * `run` after `over` with the same list (a screen behind the pause is shut): the ride's pictures never went,
   * nothing is waited for. `run` with no list is the telling of a kit that speaks none: as before, not waited.
   * THE WINDOW'S FAMILY (`family`; kit/REQUESTS.md R132, the helper's word of Dec 5, 2026, 4:13 AM MT: "tell
   * `hold('menus')` again when the window's family changes (a turn)"): a row of the kit may be one family's alone
   * (the Title's painting), and the kit reads the family at each telling. The page says the family with every
   * asking; where it is another than the last and the menus stand, the menus are told AGAIN and waited for as
   * at their first telling (the kit lets the old family's painting go and takes the new). The first family said
   * is the one the kit loaded in: nothing is told. Inside a ride and at the time over one a change tells
   * nothing: no row of those times is a family's alone, and the menus told after it read the family then.
   * A caller that says no family is as before.
   * THE PAGE'S PAINTINGS (`paged`; the keeper's row O3483, the lead's ruling kt110 (4) of Dec 12, 2026: "the
   * page paintings that never stand together ... are held ONE AT A TIME: the app takes a page painting up when
   * its page opens and lets it go when the page closes"): a row of the kit may be held by its page
   * (src/ui/kit-register.ts `KitPart.screens`), and the kit reads the screen that stands at each telling and
   * not between. The page says, with every asking, the rows the screen that stands lays by that word (the
   * register's own list of them, `pageRows`, as one word); where it is another than the last and the menus or
   * the time over a ride stand, that time is told AGAIN and waited for as at its first telling (the kit lets
   * the left page's paintings go, then takes the told page's). The first said is what the kit loaded in:
   * nothing is told. Two screens that lay the same rows say the same word: nothing is told between them.
   * Inside a ride a change tells nothing: a ride holds no painting of the menus or of the time over it, and
   * the time told after it reads the screen then. A caller that says none is as before.
   */
  holds(kit: TakesHold, word: Hold, asked?: readonly string[], family: string | null = null, paged: string | null = null): Promise<void> | null {
    const list = word !== 'run' || asked === undefined ? null : asked.join('\n');
    // A TURN AT THE MENUS (`family`, above): the window's family is another than the one last said.
    const turned = family !== null && this.family !== null && family !== this.family;
    if (family !== null) this.family = family;
    // A CHANGE OF PAGE (`paged`, above): the screen that stands lays other paintings than the one last said.
    const opened = paged !== null && this.paged !== null && paged !== this.paged;
    if (paged !== null) this.paged = paged;
    if (word === this.held && (word !== 'run' || list === this.listed) && !(turned && word === 'menus') && !(opened && word !== 'run')) return null;
    const from = this.held;
    const fresh = list !== this.listed;
    this.held = word;
    if (word === 'run') this.listed = list;
    const told = kit.hold?.(word, word === 'run' ? asked : undefined);
    this.coming = null;
    this.listing = null;
    // No telling is waited for: a land that waited for the one before goes to the card (`lay`).
    if (told === undefined) { if (word === 'run') this.lay(); return null; }
    const settled: Promise<void> = told.catch(() => undefined).then(() => {
      if (this.coming === settled) this.coming = null;
      if (this.listing === settled) this.listing = null;
      // The kit has answered the ride's telling: the menus are let go, and a land that waited for it goes to the card (`lay`).
      this.lay();
    });
    if (word !== 'run') { this.coming = settled; return settled; }
    // The ride's list: waited for where the ride begins (from the menus) or its list is new; told and gone on with otherwise.
    if (list === null || (from === 'over' && !fresh)) { this.lay(); return null; }
    this.listing = settled;
    return settled;
  }
  /**
   * True from the telling of `menus` or of `over` until the kit has answered it, well or not: the pictures of
   * that time are being made again, and no screen of it is laid until they have come (src/app/game.ts, refresh). The lead's ruling of Dec
   * 3, 2026, 3:30 PM MT (O732): "the menu's first frame waits with the loading look". It ends at once where the
   * ride is told before the answer.
   */
  holding(): boolean { return this.coming !== null; }

  report(): WorldReport { return { level: this.level, entering: this.entering(), painted: this.stands, quality: this.told, flashing: this.flash, guideArrows: this.arrows, held: this.held, holding: this.holding(), faults: this.door.faults() }; }
}

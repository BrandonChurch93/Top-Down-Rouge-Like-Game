// The contract between the scene of a level (src/scenes/<unit>/) and whoever shows it (src/app/, src/capture/).
// Types only. It is the lead's: a change goes through the lead, as with src/sim/contract/.
// (Not one of the store seams of kit/05-ARCHITECTURE.md: those are the doorways of STORES.md, section 4.)
//
// The scene draws the field from the state of the rules and from nothing else. Its own memory (the life of
// a damage number, a mark, an effect) moves only in `tick`, once for each tick of the rules, so the same
// run gives the same pictures at any picture rate, live or in a replay.
import type { Container } from 'pixi.js';
import type { SimEvent, State } from '../sim/contract/index';

/** One stand-in in use: flagged in code and shown in the `standins` view (kit/05-ARCHITECTURE.md, Placeholders). */
export interface SceneStandIn {
  /** A stable id, for parts/PARTS.json. */
  id: string;
  /** What it stands for, in plain words. */
  what: string;
  /** What ends it. */
  endsWhen: string;
}

/**
 * The scene's views (kit/04-LOOK.md l.211 to l.218). `none` is the game; `standins` flags every stand-in.
 * The four of the light (kit/REQUESTS.md R2, ordered by the lead Dec 10, 2026, 4:40 PM MT): `albedo` the
 * picture before the light (the light's slot hidden, every tint white); `light` the light alone (a white
 * floor under the slot, what the light reaches as white shapes in their tint, nothing else); `marks` the
 * danger marks alone; `edges` the bodies and the knight alone, whose painters lay the outline pair and the
 * contact shadows (the pair is baked into their pictures: the scene cannot lay it apart).
 */
export type SceneDiagnostic = 'none' | 'standins' | 'albedo' | 'light' | 'marks' | 'edges';

/**
 * The view a picture's world is laid with, as the light is handed it (R2): the world's point at the canvas's
 * middle (`x`, `y`, in L) and the sides of the logical view about it (`w`, `h`, in L), the device pixels of
 * one L (`pxPerL`), the canvas (`widthPx`, `heightPx`), and how far the shake moves this picture (`shakeL`,
 * in L; the light's node moves and rolls with the world, so a quad that ends at the view's sides shows its
 * end by that much).
 */
export interface LevelLightView {
  x: number;
  y: number;
  w: number;
  h: number;
  pxPerL: number;
  widthPx: number;
  heightPx: number;
  shakeL: number;
}

/**
 * The light pass as the scene of a level reads it (R2; the form agreed between the scene's builder and the
 * light's owner, Dec 10, 2026, 4:48 and 4:50 PM MT). The scene keeps its one order of drawing. It adds the
 * light's `node` to the world right over the ground and under everything else, and never fills it: there the
 * light multiplies over the floor alone, and every mark lies over it untouched. Everything else the light
 * reaches (the field's other things, the bodies and the effects) takes it as a flat card: the scene asks
 * `at` once for the item, at its place, and multiplies the answer into the tint of every part its painter
 * lays. The marks, the shots, the bars, the status rows and the numbers are never asked.
 * `begin` is called once for a picture, before its list is laid; it reads the state and changes nothing in
 * it, reads no clock and draws no random number, so the same state gives the same light. `before` is true
 * for the picture before a cut (Reduce motion's cross-fade), which is laid once and kept: the light then
 * fills `nodeBefore`, which the scene adds to that picture in the same place, and `at` answers for that
 * picture until the next `begin`.
 * `at` answers a tint as 0xRRGGBB; white (0xffffff) changes nothing. `kind` is the scene's kind of the item
 * (src/scenes/level/kinds.ts, ITEM_KINDS), `x` and `y` its place in L of the world.
 * `setShown(false)`: both nodes hidden and `at` white (the view `albedo`).
 * `more` (R2's one line more, the lead's ruling of Dec 10, 2026, 5:52 PM MT; the form agreed with the light's
 * owner, 5:53 and 5:55 PM MT; kit/03-METHOD.md l.152): a tint can only darken, so the light a weapon throws
 * on the things near it is ADDED. The scene asks `more` once for an item right after `at`, with the same
 * three words, for the same items. It answers that light as 0xRRGGBB; 0 adds nothing. Where it is not 0 the
 * scene lays each picture of the item once more, right over that picture and under the item's next, ADDED,
 * in the picture's own colour times the answer, at the picture's own strength. A picture that is itself laid
 * added is not laid again, nor is a flat shape of a stand-in. The outline pair is baked into a body's
 * picture and takes the answer with it: the cap is the light's to keep. Not asked in the views `albedo`,
 * `marks` and `edges`; in the view `light`, where an item is laid as flat shapes in its tint alone, each
 * shape is laid in the tint and the answer together (their sum, each channel held at full). Absent: nothing
 * is added, and every picture is as it is without the line.
 * `setWords`: the player's three words the scene hands its painters (`setBrightness`, `setFlashing` and the
 * word of the graphics quality), told to the light where the scene is told them, and all three as they
 * stand when the scene takes a light. An absent key is left as it was; null is the setting's start. Absent:
 * the light is not told.
 */
export interface LevelLight {
  readonly node: Container;
  readonly nodeBefore: Container;
  begin(state: State, alpha: number, view: Readonly<LevelLightView>, before: boolean): void;
  at(x: number, y: number, kind: string): number;
  more?(x: number, y: number, kind: string): number;
  setShown(on: boolean): void;
  setWords?(words: { brightnessPct?: number | null; flashing?: string | null; quality?: string | null }): void;
}

export interface LevelScene {
  /** The container the caller adds to its stage, under the screens. */
  readonly root: Container;
  /**
   * The canvas changed, in device pixels. The logical view is `state.view`; the scene fills the canvas with it, with no bar.
   * `pxPerPt` is the device pixels of one point of the screen (the window's device pixel ratio: 1 on the plan's computer,
   * 2 on its iPad, 3 on its phones), so a floor the plan gives in points (`danger_border_min_pt`) holds on every device.
   * Absent is 1.
   * `fieldNumbersPt` is the height of a number in the field in points of the screen, for a big hit and for the others;
   * the app reads the two from the data for the window's family and hands them here (the lead's ruling of
   * Dec 2, 2026, 11:04 PM MT: no new word in the rules' contract). Absent: the scene's own two sizes.
   */
  resize(widthPx: number, heightPx: number, pxPerPt?: number, fieldNumbersPt?: { big: number; plain: number }): void;
  /** After each tick of the rules, with the events of that tick. Draws nothing. */
  tick(state: State, events: readonly SimEvent[]): void;
  /**
   * One picture. `alpha`, from 0 to 1, places every body between its `prev` and its `pos`
   * (game-plan/BALANCE-feel.md, section 7, frame-rate independence). It changes nothing a later picture of
   * the scene depends on: what `listedBars` and `pictureCamera` hand is the one memory it moves, and the
   * scene reads it in no picture.
   */
  draw(state: State, alpha: number): void;
  /**
   * Reduce motion on or off, the scene's own side of the player's option (game-plan/BALANCE-feel.md, l.178;
   * game-plan/GAME-PLAN-settings.md, l.95 to l.97): what the scene itself moves (the zoom's ease to a ring and back, drawn
   * as a cut; the shake; the flashes). The rules' side is `optionOn(state, data, 'reduceMotion')` of the contract of the
   * rules; the app sets both from the one value of Settings. Off until it is called.
   */
  setReduceMotion(on: boolean): void;
  /**
   * The word of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36: `on`, `reduced`, `off`), as
   * the app composes it: the player's own, but `reduced` while Reduce Motion is active and the player's is
   * not `off` (l.96). Called once before the first picture and again at each change, never between; null
   * takes it back to the setting's start. The scene hands the word to its painters (src/contracts/world.ts,
   * `PictureSink.flashing`) and reads it for its list: under `off` no body's item carries the flash; under
   * `reduced` the knight's item carries no flash and, for the flash's ticks, the capped pulse's bit
   * (WorldFlags.hitTint), and an enemy's flash flag stays for its painter's gentle tint (l.97).
   * A word that is none of the three throws. Absent on a scene that reads no such word (the lead's order of
   * Dec 3, 2026, 12:10 PM MT; cut by the scene agent on that word).
   */
  setFlashing?(word: string | null): void;
  /**
   * The word of the player's Damage numbers (game-plan/GAME-PLAN-settings.md l.38, `damage_numbers`: `off`,
   * `big_hits`, `all`): which hits get a number, from the scene's next `tick()` on; a number in flight stays.
   * `off` shows no hit's number; `big_hits` shows crits, Smite hits, evolved hits and boss hits only; `all`
   * shows every hit. Called once before the first picture and again at each change, as `setFlashing` is;
   * null, or never called, is the setting's start. A word that is none of the three throws. It is the
   * player's word and stands through `reset()`. Its caller is the screens' app (src/app/), with the stored
   * setting. Absent on a scene that reads no such word. (The scene's ask of Dec 5, 2026, 3:15 PM MT, in its
   * words; the lead's yes of 3:13 PM MT.)
   */
  setDamageNumbers?(word: string | null): void;
  /**
   * The player's Screen shake as the setting writes it (game-plan/GAME-PLAN-settings.md l.35,
   * `screen_shake_pct`: "Linearly scales camera shake caps in `BALANCE-feel.md`; forced to 0 under Reduce
   * Motion"), from 0 to the setting's whole (the whole is the setting's start: the data carries no range,
   * and the reading is the scene's own, marked in its file). Called once before the first picture and again
   * at each change; null takes it back to the setting's start. It scales the move and the roll of each
   * picture from the next; under Reduce motion the plan's own share stands whatever is handed. A value under
   * 0, over the whole or no number throws. It is the player's word and stands through `reset()`. Its caller
   * is the screens' app (src/app/), with the stored setting. Absent on a scene that reads no such word.
   * (The scene's ask of Dec 5, 2026, 3:42 PM MT, in its words; the lead's ruling of 3:17 PM MT.)
   */
  setScreenShake?(pct: number | null): void;
  /**
   * The player's Effect brightness as the setting writes it (game-plan/GAME-PLAN-settings.md l.34,
   * `vfx_brightness_pct`, in hundredths): the scene hands it to its painters (src/contracts/world.ts,
   * `PictureSink.brightnessPct`) from its next picture on. Called once before the first picture and again at
   * each change; null takes it back to the setting's start. A value under 0 throws. It is the
   * player's word and stands through `reset()`. Its caller is the screens' app (src/app/), with the stored
   * setting. Absent on a scene that reads no such word. (The scene's ask and the lead's ruling, as above.)
   */
  setBrightness?(pct: number | null): void;
  /**
   * The player's Blood, on or off (game-plan/GAME-PLAN-settings.md l.33, `blood_effects`): the scene hands it
   * to its painters (src/contracts/world.ts, `PictureSink.blood`) from its next picture on. Called once
   * before the first picture and again at each change; null takes it back to the setting's start. It is the
   * player's word and stands through `reset()`. Its caller is the screens' app (src/app/), with the stored
   * setting. Absent on a scene that reads no such word. (The scene's ask and the lead's ruling, as above.)
   */
  setBlood?(on: boolean | null): void;
  /**
   * The player's Health bar under mount, on or off (game-plan/GAME-PLAN-settings.md l.32,
   * `show_mount_health_bar`: "Shows or hides the thin health bar under the mount during a run"): true, the
   * scene lists the bar; false, none; from its next picture on. Called once before the first picture and
   * again at each change; null takes it back to the setting's start. It is the player's word and stands
   * through `reset()`. Its caller is the screens' app (src/app/), with the stored setting. Absent on a scene
   * that reads no such word. (The scene's ask of Dec 5, 2026, 4:43 PM MT, in its words; the lead's ruling of
   * 4:23 PM MT.)
   */
  setMountHealthBar?(on: boolean | null): void;
  /**
   * The player's Highlight enemy attacks, on or off (game-plan/GAME-PLAN-settings.md l.44,
   * `highlight_enemy_attacks`): the scene hands it to its painters of the danger marks
   * (src/contracts/world.ts, `highlightAttacks`) from its next picture on. Called once before the first
   * picture and again at each change; null takes it back to the setting's start (the scene then says
   * nothing and a painter reads the setting). It is the player's word and stands through `reset()`. Its
   * caller is the screens' app (src/app/), with the stored setting. Absent on a scene that reads no such
   * word. (The lead's ruling of Dec 7, 2026, 12:28 AM MT, on a fault the effects' painter named: the
   * scene's member had no caller, so the setting moved nothing on the field; the member is the scene's
   * builder's, in the form the app's builder asked at 12:29 AM MT.)
   */
  setHighlightAttacks?(on: boolean | null): void;
  /**
   * The word of the player's Danger mark colour (game-plan/GAME-PLAN-settings.md l.43,
   * `danger_mark_palette`: `default`, `red_green`, `blue_yellow`), the stored choice's own value: the scene
   * hands it to its painters of the danger marks (src/contracts/world.ts, `markPalette`) from its next
   * picture on. Called once before the first picture and again at each change; null takes it back to the
   * setting's start, as above. An empty word throws; whether a word is one of the setting's is its
   * painter's to say. It is the player's word and stands through `reset()`. Its caller is the screens' app
   * (src/app/), with the stored setting. Absent on a scene that reads no such word. (The same ruling.)
   */
  setMarkPalette?(word: string | null): void;
  /**
   * The player's Guide arrows, on or off (game-plan/GAME-PLAN-settings.md l.39, `offscreen_arrows`: the edge
   * arrows for off-screen chests and elites; game-plan/GAME-PLAN-exact-rules.md l.236, J30; the manager's
   * BUILD-37, point 3 (f): the scene's own gold cues of an elite going off and coming on are the plan's elite
   * edge arrows and go with Guide arrows off). On until it is called; off, the scene lists no such cue and
   * `cuedBodies()` names nobody. It is the player's word and stands through `reset()`. Its reader is the
   * screens' app (src/app/), which calls it with the stored setting before the first picture and again at
   * each change. Absent on a scene that shows no such cue (the scene's ask, the lead's yes of Dec 4, 2026,
   * 12:30 AM MT).
   */
  setGuideArrows?(on: boolean): void;
  /**
   * What the page covers the field with this frame, in two lists of boxes: `figures`, the boxes the scene
   * holds its damage figures from under (the boss warning's banner; the keeper's row O893 (iii)), and
   * `standing`, the boxes under which it draws its standing pictures thin (the run's clock; the keeper's
   * row O2577). A box is in the canvas's device pixels, as `resize` has them, from the window's top left:
   * `x` and `y` its top left corner, `w` and `h` its size. null or an empty list takes a list back;
   * `standing` left out is as null. Told by the page (src/app/) at a frame and by no tick: it is of the
   * window and not of the rules, nothing of src/sim reads it, and no number of the rules and no stored
   * ride moves by it. The scene's draw side alone reads it; a scene that is never told draws as before.
   * It is the page's word and stands through `reset()`. The lists are the page's own: the scene copies
   * what it keeps. Absent on a scene that holds nothing from under a box. (The app's ask of Dec 10, 2026,
   * 5:06 AM MT and the scene's of 5:34 AM MT; the lead's yes of 5:43 AM MT.)
   */
  setCovered?(
    figures: readonly Readonly<{ x: number; y: number; w: number; h: number }>[] | null,
    standing?: readonly Readonly<{ x: number; y: number; w: number; h: number }>[] | null,
  ): void;
  /**
   * THE KNIGHT A SECOND TIME, OVER THE PAGE'S MARKS (the keeper's row O2148 of work/OWED.md, and O3808 beside
   * it; the plan, game-plan/SCREENS-run.md l.993, of the boss's bar: "Never covers the knight"; the lead's
   * sh3bs of Dec 13, 2026, 2:31 PM MT: "where a mark lies on the knights picture the knight is drawn whole
   * over it, by his own outline, and the rest of the mark is drawn as before", and his sh3bt of 2:38 PM MT,
   * the yes to this door and this node: "the knights pictures a second time over the mark, and not the mark
   * cut by his form").
   * `setRiderOver`: the boxes of the marks the page draws over the field (the status row under a boss's bar),
   * as the door before this one takes a box: in the canvas's device pixels, as `resize` has them, from the window's top
   * left. null or an empty list takes them back. Told by the page (src/app/) at a frame and by no tick: it
   * is of the window and not of the rules, nothing of src/sim reads it, and no number of the rules and no
   * stored ride moves by it. It is the page's word and stands through `reset()`. The list is the page's
   * own: the scene copies what it keeps.
   * `riderOver`: the scene's own node, in the canvas's pixels as `root` is, which holds the knight's own
   * pictures of the last `draw()` a second time, laid as that picture laid them and cut to the boxes told;
   * it shows nothing where no box is told, where his pictures touch none of them, before a first picture
   * and after a `reset()`. The page seats it over its marks; the scene never adds it to `root`. Both absent
   * on a scene that draws no second picture; a scene that is never told draws as before.
   */
  setRiderOver?(boxes: readonly Readonly<{ x: number; y: number; w: number; h: number }>[] | null): void;
  readonly riderOver?: Container;
  /**
   * The ids (`Enemy.id` of the rules' state) of the bodies the scene itself cues at the edge in the pictures
   * of the last `tick()`: every body whose edge cue of the scene's own those pictures list (an elite coming
   * on; one soon going off where the scene lists its cue at the edge), and no other; none before a first
   * tick, after a `reset()` and with the Guide arrows off. Said at the tick, so the same run gives the same.
   * Its reader is the screens' app (src/app/), which lays its own edge markers before the scene's picture of
   * the same frame and lays none on a body named here: one edge cue on a body at a time (the manager's
   * BUILD-37, point 3). The list is the scene's own and may be used again by its next tick: the reader
   * writes nothing in it and copies what it keeps. Absent on a scene that cues none: the app's markers stand
   * as before (the scene's ask, the lead's yes of Dec 4, 2026, 12:30 AM MT).
   */
  cuedBodies?(): readonly number[];
  /**
   * The small health bars of the living bodies the scene's last picture listed, in the order listed: for
   * each the body's id (`Enemy.id` of the rules' state), the bar's middle on the ground (`x`, `y`) and the
   * body's radius (`size`), in L, as that picture laid them. None before a first picture, after a `reset()`
   * and while the Revive prompt hides the bars. SAID AT THE PICTURE, not at the tick: with `pictureCamera`
   * it is the one memory of the scene that `draw()` moves, and no picture of the scene reads it. Its reader
   * is the screens' app (src/app/), whose edge marker gives way to its own body's small bar (the keeper's
   * row O1829; the lead's order of Dec 10, 2026, 4:10 AM MT): it lays its markers before the scene's picture
   * of the same frame, so it reads the picture before, and a picture with none (the first, the one after a
   * `reset()`) is whole. The list and its entries are the scene's own and are used again by its next
   * picture: the reader writes nothing in them and copies what it keeps. Absent on a scene that hands none:
   * the app's markers stand as before.
   */
  listedBars?(): readonly { id: number; x: number; y: number; size: number }[];
  /**
   * The camera of the scene's last picture: its middle (`x`, `y`) and its size (`w`, `h`) in L, as
   * `State.view` says its own, with no shake in it; null before a first picture and after a `reset()`.
   * Said at the picture, as `listedBars` is, and for the same reader, which places a bar of `listedBars` in
   * the window by it. The scene's own: the reader copies what it keeps. Absent on a scene that hands none.
   */
  pictureCamera?(): Readonly<{ x: number; y: number; w: number; h: number }> | null;
  /**
   * Whether the scene still holds a picture of a body of this look and form (the words its item of the kind
   * `enemy` says: WorldItem.look, WorldItem.form): true while a living body of the last `tick()`'s state wears
   * them, or while a dead body, a body kept at its own blast, an elite going off, a body leaving through a
   * gate or a burst of them, or a number over one of them, is not yet spent in the scene's memory, or while
   * the cross-fade of a cut still shows the picture before it. Said from the scene's memory as of its last `tick()`, not from its last
   * picture: a body off the view counts. False before a first tick and after a `reset()`. Its reader is the
   * one who lets a fight's sheets go (the sheets' door's caller): only where this is false for every look of
   * that fight, and only after the scene's `tick()` and before its `draw()` of that tick, never between a
   * `draw()` and the render. Absent on a scene that keeps no such memory: the caller then lets nothing go
   * before the level's end. (The scene's ask of Dec 5, 2026, 2:53 PM MT, in its words, with its number of
   * 3:08 PM MT: a damage number reads its body's painter at every picture; the lead's yes of 2:55 PM MT.)
   */
  held?(look: string, form: string): boolean;
  setDiagnostic(name: SceneDiagnostic): void;
  /**
   * The light pass, or null for none (R2; LevelLight). With none set the picture is as it is without a
   * light pass. Called before a picture, never between a `draw()` and the render. Absent on a scene that
   * takes no light.
   */
  setLight?(light: LevelLight | null): void;
  /** The stand-ins in use, for `info()` of the frame interface. */
  standIns(): readonly SceneStandIn[];
  /**
   * The signals of the scene for the sound, since the last taking, in the order they arose: a drawn prop with
   * a sound came into view (`scene.propInView`) or, for a sound that loops, left it (`scene.propOutOfView`),
   * `key` the cue's id of the sound's table. They arise only in `tick`, so a replay gives the same; the scene
   * keeps none over a taking. The caller takes them after each tick and hands each to the sound's session.
   * Absent on a scene that sends none.
   */
  takeSignals?(): { trigger: string; key: string }[];
  /** Forget everything of a run, before another starts. */
  reset(): void;
  destroy(): void;
}

/** What a scene's folder exports from its index.ts: `export const createLevelScene: CreateLevelScene = ...`. */
export type CreateLevelScene = () => LevelScene;

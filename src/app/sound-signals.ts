// THE SCREENS' SIGNALS TO THE SOUND (work/OWED.md O73: "No screen sends an `app.*` signal to the sound"; O202).
//
// The sound asks the app for the lines of linesFrom('app') (src/sound/lines.ts): a press, a screen that stands,
// a thing bought. This module is the map from what the core knows (the screen that stands, the control pressed,
// the deed taken, the view before and after) to those signals, so the core says three things and no more:
// a press was taken (`press`), a deed was done (`deed`), a step went by (`look`). It plays nothing and counts
// nothing: every signal goes to the one door it is handed (the core's SoundSession).
//
// The words of the keys (gold, iron, map ...) are the sound's own, as its lines name them (src/sound/pairing.ts,
// read from src/data); tests/app/sound-signals.test.ts holds each to a line of the sound. The roles are the
// carried files' (src/data/ui/rules.json), the settings' kinds the data's rows, the deeds and the moments their
// binders' names. No number of the game stands here.
import { linesFrom } from '../sound/lines';
import type { Signal } from '../sound/triggers';
import { MOMENTS as EVOLUTION } from '../ui/binders/evolution';
import { MOMENTS as FUSION } from '../ui/binders/fusion';
import { DEED, INTO, OPENS } from '../ui/binders/g2/deeds';
import { BANNERS } from '../ui/binders/g2/trouble';
import { TURN } from '../ui/binders/g2/turn';
import { MOUNTS, WON, screens as MOUNT_WON } from '../ui/binders/mount_won';
import { screens as PAUSE } from '../ui/binders/pause';
import { RESET } from '../ui/binders/remap_keys';
import { screens as RESULTS } from '../ui/binders/results';
import { screens as SETTINGS } from '../ui/binders/settings';
import { STEPPER_ENDS, controlId, takesPress } from '../ui/compose';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import type { Deed } from '../ui/road';
import { flagWords, isChoice, settingRow } from '../ui/settings-rows';

/** A screen as it stands: the core's `screen()` (src/ui/flow.ts, ScreenNow). */
export interface Stands { id: string; moment: string | null }

/** A press as the core took it: the screen and the view it was made on, and those that stand after it. */
export interface Pressed {
  control: string;
  /** What the press became (src/app/core.ts, Taken). */
  taken: 'input' | 'screen' | 'none';
  on: Stands;
  view: unknown;
  now: Stands;
  viewNow: unknown;
  /** The role the carried file gives the control (`roleOn`); null where the file holds no such control. */
  role: string | null;
}

/** What the results name when they stand: the gold the route did not keep, and how many things the strip names as won. */
export interface ResultsLines { lost: number; won: number }

export interface AppSounds {
  /** A press was taken or refused: told after the core walked it. */
  pressed(press: Pressed): void;
  /** A deed was done (the account changed, or the app's own): told while the press that asked it is walked. */
  deed(deed: Deed): void;
  /** The screen that stands now, with its view and the banner over it; `banner` absent: not told. */
  stands(now: Stands, view: unknown, banner?: string | null): void;
  /** The focus went to another control. */
  focusMoved(): void;
  /** The results stand: told once, on the first picture on which they do. */
  results(lines: ResultsLines): void;
}

/** The names of the core the map is told by: its way back, and the deeds that give a save or a ride up. */
export interface AppNames { back: string; destructive: readonly string[] }

/**
 * The key of each screen the sound names one for, by the screen's folder (src/ui/layouts/). The Land view is
 * the map's (game-plan/SOUND.md l.1695, S028: "Plays on the World Map and the Land view"); the Codex's three
 * screens are one key (l.2319 writes the Codex as one thing: "Codex (UI7-1; UI15-1; UI15-2; UI15-3)"), so a
 * turn from one of them to another sends no screen. A screen with no key here sends its own id, which only the
 * sound's line of any screen fits.
 */
export const SCREEN_KEYS: Readonly<Record<string, string>> = {
  title: 'title',
  main_menu: 'main',
  settings: 'settings',
  loadout: 'loadout',
  outfitter: 'outfitter',
  upgrades: 'upgrades',
  stable: 'stable',
  codex_armoury: 'codex',
  codex_bestiary: 'codex',
  codex_achievements: 'codex',
  victory: 'victory',
  defeat: 'defeat',
  world_map: 'map',
  land_view: 'map',
  store: 'store',
  campaign_ending: 'ending',
  credits: 'credits',
};

/**
 * The panels of the menus: the screens src/data/ui/screens_menus.json calls `modal` (the test holds this list
 * to that file; the file is too heavy to carry into the page for seven names). The prompts of a run are the
 * core's own to tell (src/app/core.ts, `sounds.app('panelOpens')`).
 */
export const PANELS: readonly string[] = ['resume_panel', 'abandon_confirm', 'remap_keys', 'import_save', 'delete_save', 'buy_confirm', 'refund_confirm'];

/** The screens of the Codex begin so (src/ui/binders/codex_*.ts, their folders). */
const CODEX = 'codex_';
/** The keys of a press, as the sound's lines name them. */
const PRESS = { gold: 'gold', iron: 'iron', tab: 'tab', on: 'toggleOn', off: 'toggleOff', slider: 'slider', back: 'back', locked: 'locked', plinth: 'plinth' } as const;
/**
 * The sound of a press by the role of its control. PICK (game-plan/SOUND.md l.2202, U009 "Gold primary button
 * pressed"; l.2203, U010 "Iron button, small button, icon box or tapped row pressed"; l.2204, U011 "Tab
 * changed"; l.2207, U014 "Slider moves one step": the plan names four sounds and no role of the carried
 * files): the gold button is `primary`, a tab `tab`, a slider `slider`, and every other role that takes a
 * press is iron.
 */
const BY_ROLE: Readonly<Record<string, string>> = { primary: PRESS.gold, tab: PRESS.tab, slider: PRESS.slider };

const sig = (trigger: Signal['trigger'], key = ''): Signal => ({ trigger, key });
/** A line by its name: the trigger, a space, the key. */
export const lineName = (line: { trigger: string; key: string }): string => `${line.trigger} ${line.key}`;

/**
 * The lines the core sends itself, by its own words (src/app/core.ts: `sounds.app('pause')`, `'resume'`,
 * `'panelOpens'`, `'destructiveConfirm'`; the chest's show, src/app/chest-show/index.ts, by `sounds.signal`).
 */
export const SENT_BY_THE_CORE: readonly string[] = linesFrom('app')
  .filter((line) => ['app.pause', 'app.resume', 'app.panelOpens', 'app.destructiveConfirm', 'app.chestShow', 'app.goldCount'].includes(line.trigger))
  .map(lineName);

/**
 * The lines nothing sends yet, each with why. Not hidden: tests/app/sound-signals.test.ts holds that every line
 * of the sound is sent here, sent by the core, or named here.
 */
export const NOT_SENT_YET: Readonly<Record<string, string>> = {
  [lineName(sig('app.purchase', 'pack'))]: 'A pack is bought on the pack pages of a store build (src/app/doorways/pack-pages.ts): their builder\'s to send where the store answers yes.',
  [lineName(sig('app.newMark'))]: 'No screen tells the core that a NEW badge or an opened door stands for the first time.',
  [lineName(sig('app.bestiaryReveal'))]: 'The first true kill of a body is the save\'s to know (the Bestiary\'s entries); nothing tells the core of it in a ride.',
  [lineName(sig('app.weaponRevealed'))]: 'The found weapon\'s banner is the core\'s own fact (src/app/core.ts, revealLoan): one word of the core there, not a press and not a screen.',
  [lineName(sig('app.readyMark'))]: 'The ready mark of a slot is drawn by the HUD\'s binder from the rules\' state; nothing tells the core when it first shows.',
};

/** Every line this module sends, by its name. */
export function linesSentHere(): string[] {
  const any = linesFrom('app').filter((line) => line.trigger === 'app.screen' && !Object.values(SCREEN_KEYS).includes(line.key)).map((line) => line.key);
  return [
    ...[...new Set(Object.values(SCREEN_KEYS)), ...any].map((key) => sig('app.screen', key)),
    ...Object.values(PRESS).map((key) => sig('app.press', key)),
    ...['buy', 'upgrade', 'refund'].map((key) => sig('app.purchase', key)),
    ...['look', 'starter', 'mount'].map((key) => sig('app.equip', key)),
    ...['land', 'level'].map((key) => sig('app.select', key)),
    ...['open', 'entry'].map((key) => sig('app.codex', key)),
    ...WON.map((mount) => sig('app.mountWon', mount)),
    ...linesFrom('app').filter((line) => line.trigger === 'app.mountWon' && !MOUNTS.includes(line.key)).map((line) => sig('app.mountWon', line.key)),
    ...MOUNTS.map((mount) => sig('app.stablePick', mount)),
    ...['beam', 'card'].map((key) => sig('app.evolveShow', key)),
    ...['won', 'stat', 'goldLost'].map((key) => sig('app.resultsLine', key)),
    sig('app.landOpens'), sig('app.panelOpens'), sig('app.destructiveConfirm'), sig('app.notice'), sig('app.focusMove'), sig('app.saveFailed'), sig('app.taskDone'),
  ].map(lineName);
}

/**
 * The role the carried file gives a control, by the id it is pressed by (compose's `controlId`; a stepper by
 * either of its arrows): the first such element, at any depth. Null where the file is not held or holds no
 * control of that id: a thing that takes no press (a word, a picture) has no sound of a press.
 * A control a binder makes is not in the carried file (a row of the Settings, a slot of the keys; MEASURED on
 * the walk of tests/app/sound-lines.test.ts), so it has no role here: a row of the Settings is heard by what it
 * changed, another such control sounds iron where its press is taken, and none sounds locked where it is
 * refused. The reader of a core no page stands over; a page reads `roleAmong`.
 */
export function roleOn(file: LayoutFile | null, control: string): string | null {
  if (file === null) return null;
  let cards = 0;
  const walk = (elements: readonly LayoutElement[]): string | null => {
    for (const el of elements) {
      if (takesPress(el) && el.role !== undefined) {
        const id = controlId(el, cards);
        if (el.name.startsWith('card ')) cards += 1;
        if (id === control || STEPPER_ENDS.some((end) => `${id}:${end}` === control)) return el.role;
      }
      const under = el.children === undefined ? null : walk(el.children);
      if (under !== null) return under;
    }
    return null;
  };
  return walk(file.elements);
}

/**
 * A control as the composer makes it, of what is read here: the id it is pressed by, the role its element has
 * in the file laid, and whether it is drawn as the one picked of its kind (src/ui/compose.ts, Control: `picked`,
 * the part's state `selected`).
 */
export interface Drawn { id: string; role?: string; picked?: boolean }

/**
 * The word `roleAmong` lays after the role of a control drawn as the open one: the tab that stands open, the
 * thing picked of its kind. The core asks one word of a pressed control (src/app/core.ts, `roleOf`), so the
 * word carries it; `pressed` and `ofPress` read the role without it. No role of the carried files holds a space.
 */
export const OPEN_ONE = ' open';
/** True of a role told of a control drawn as the open one. */
export const drawnOpen = (role: string | null): boolean => role !== null && role.endsWith(OPEN_ONE);
/** The role alone, as the carried file names it. */
const roleAlone = (role: string | null): string | null => (role !== null && drawnOpen(role) ? role.slice(0, -OPEN_ONE.length) : role);

/**
 * The role of a control among those the page drew, by the id it is pressed by (a stepper's arrow by its own):
 * what the player pressed on, a binder's control and a dead one too. Null where none of that id is drawn, or
 * the composer told no role of it (none, or an empty one): a press on nothing sounds nothing. A control drawn
 * as the open one has `OPEN_ONE` after its role.
 */
export function roleAmong(controls: readonly Drawn[], control: string): string | null {
  const drawn = controls.find((one) => one.id === control);
  const role = drawn?.role;
  if (role === undefined || role === '') return null;
  return drawn?.picked === true ? `${role}${OPEN_ONE}` : role;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const field = (view: unknown, name: string): unknown => (isObject(view) ? view[name] : undefined);
/** True where two views say the same: views are plain data (src/ui/road.ts, a reducer's answer). */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; }
}

/** The setting a press of the Settings moved, with its value after; null where none moved (the views are `{ values }`, src/ui/binders/settings.ts). */
function settingMoved(view: unknown, viewNow: unknown): { name: string; value: string | number } | null {
  const was = field(view, 'values'), now = field(viewNow, 'values');
  if (!isObject(was) || !isObject(now)) return null;
  for (const [name, value] of Object.entries(now)) {
    if (was[name] !== value && (typeof value === 'string' || typeof value === 'number')) return { name, value };
  }
  return null;
}

/**
 * The sound of a deed, in the place of its control's own; null where the deed has none (a ride begun is the
 * run's to sound: src/sound/session.ts, runBegins).
 * PICK (game-plan/SOUND.md l.2214, U021 "Purchase confirmed: gold leaves the wallet", names the things of the
 * Store; l.2215, U022 "Upgrade rank bought at the forge", names the ten ranks and the three single purchases;
 * the plan gives no line from a deed to its sound): what the account keeps under `ranks` or `purchases` is an
 * upgrade, every other thing bought is a purchase.
 */
function ofDeed(deed: Deed, names: AppNames): Signal | null {
  if (names.destructive.includes(deed.type)) return sig('app.destructiveConfirm');
  switch (deed.type) {
    case DEED.buy: return sig('app.purchase', deed['into'] === INTO.rank || deed['into'] === INTO.single ? 'upgrade' : 'buy');
    case DEED.refund: return sig('app.purchase', 'refund');
    case DEED.equipLook: return sig('app.equip', 'look');
    case DEED.equipMount: return sig('app.equip', 'mount');
    case DEED.equipStarter: return sig('app.equip', 'starter');
    // PICK (game-plan/SOUND.md l.2212, U019 "Small task done ... menu.remap.reset `RESET TO DEFAULTS` done"): the keys set back are a small task done.
    case RESET: return sig('app.taskDone');
    default: return null;
  }
}

/** The map, made over the one door the signals go to. */
export function createAppSounds(send: (signal: Signal) => void, names: AppNames): AppSounds {
  /** The key of the last screen that stood and was no panel; the screen that stands; the screen under each panel that opened. */
  let key: string | null = null;
  let at: Stands | null = null;
  const under = new Map<string, string>();
  /** True while the Settings stand over a paused run. */
  let overRun = false;
  /** The land whose fog was told, the banner that was told, and what of a change's show was told. */
  let lifting: unknown = null;
  let banner: string | null = null;
  let shown = { beam: false, card: false };
  /** The sound of the deed done in the press that is walked. */
  let done: Signal | null = null;

  function stands(now: Stands, view: unknown, over?: string | null): void {
    const was = at;
    at = { ...now };
    const opened = was === null || was.id !== now.id;
    if (PANELS.includes(now.id)) {
      // PICK (game-plan/SOUND.md l.1618, A063: the keep "stands behind the Title and Main"; l.2209, U016 "Panel
      // or prompt opens"): a panel is over its screen, which stands on under it: the panel sends that it opens
      // and no screen, so the bed and the music of the screen under it go on.
      if (opened && !(was !== null && under.get(was.id) === now.id)) {
        if (was !== null) under.set(now.id, was.id);
        send(sig('app.panelOpens'));
      }
    } else {
      // PICK (game-plan/SOUND.md l.2319 names "Settings" for the menus' music S027 and says no word of a run;
      // src/app/core.ts, PAUSE_SETTINGS: "The Settings over the paused run: nothing is their way back but Pause
      // itself", and the core says there that a panel opens): the Settings opened from a screen of the pause are
      // over the run as a panel is over its screen: they send no screen, so the run's music and beds go on and
      // the menus' music does not start inside a run. A panel that shut over them leaves them as they were.
      // To undo: drop `overRun`, and the Settings send their key wherever they stand.
      if (!SETTINGS.some((id) => id === now.id)) overRun = false;
      else if (opened && !(was !== null && under.get(was.id) === now.id)) overRun = was !== null && PAUSE.some((id) => id === was.id);
      if (!overRun) {
        const next = SCREEN_KEYS[now.id] ?? now.id;
        if (next !== key) send(sig('app.screen', next));
        key = next;
      }
    }
    // The mount's reveal: the mount's own voice and the stinger (the sound's two lines of `app.mountWon`).
    const mount = field(view, 'mount');
    if (opened && MOUNT_WON.some((id) => id === now.id) && typeof mount === 'string') send(sig('app.mountWon', mount));
    // The fog that lifts off the next land (src/ui/binders/world_map.ts, MapView.lifting): once a lifting.
    const lifts = now.id === OPENS.map ? field(view, 'lifting') ?? null : null;
    if (lifts !== null && lifts !== lifting) send(sig('app.landOpens'));
    if (now.id === OPENS.map) lifting = lifts;
    // The show of a change. PICK (game-plan/SOUND.md l.2251, R024 "Screen 9 moment 2"; l.2252, R025 "Screen 9
    // moment 3; Screen 9 moment 4; Screen 10 moment 3; Screen 10 moment 4 ...; `Skip` on Moments 1 to 3 lands on
    // the card at rest"): the beam at the second moment of an evolution, the card once from the third moment of
    // either on, however it was reached.
    const moments: readonly string[] | null = EVOLUTION.some((m) => m === now.moment) ? EVOLUTION : FUSION.some((m) => m === now.moment) ? FUSION : null;
    if (moments === null) shown = { beam: false, card: false };
    else {
      const place = moments.indexOf(now.moment ?? '');
      const [, second, third] = moments;
      if (moments === EVOLUTION && now.moment === second && !shown.beam) { shown.beam = true; send(sig('app.evolveShow', 'beam')); }
      if (third !== undefined && place >= moments.indexOf(third) && !shown.card) { shown.card = true; send(sig('app.evolveShow', 'card')); }
    }
    // The banner over the screens (src/ui/binders/g2/trouble.ts, BANNERS): the save that failed, the other tab.
    if (over !== undefined && over !== banner) {
      banner = over;
      const [storage, otherTab] = BANNERS;
      if (over === storage) send(sig('app.saveFailed'));
      else if (over === otherTab) send(sig('app.notice'));
    }
  }

  /** The sound of a press the screens took. */
  function ofPress(press: Pressed): Signal | null {
    const { control, on, now, view, viewNow } = press;
    const role = roleAlone(press.role);
    if (done !== null) return done;
    // The way back: by its control, or by a button of a panel that returns to the screen under it (Cancel, the X).
    if (control === names.back || (PANELS.includes(on.id) && now.id !== on.id && under.get(on.id) === now.id)) return sig('app.press', PRESS.back);
    if (Object.values(TURN).some((arrow) => arrow === control)) return sig('app.press', PRESS.plinth);
    const moved = settingMoved(view, viewNow);
    if (moved !== null) {
      const row = settingRow(moved.name);
      if (row !== null && row.kind === 'choice' && row.flag) return sig('app.press', isChoice(flagWords()[0], moved.value) ? PRESS.on : PRESS.off);
      if (row !== null && row.kind === 'range') return sig('app.press', PRESS.slider);
    }
    if (now.id === on.id) {
      if (on.id === OPENS.map && field(view, 'picked') !== field(viewNow, 'picked')) return sig('app.select', 'land');
      if (on.id === OPENS.land && field(view, 'level') !== field(viewNow, 'level')) return sig('app.select', 'level');
      const picked = field(viewNow, 'picked');
      if (on.id === OPENS.stable && picked !== field(view, 'picked') && typeof picked === 'string' && MOUNTS.includes(picked)) return sig('app.stablePick', picked);
      // PICK (game-plan/SOUND.md l.2223, U030 "Codex entry opened or page turned ... Bestiary land pages ...
      // Armoury sections"): a press that leaves the Codex's screen standing and changes what it shows.
      if (on.id.startsWith(CODEX) && !same(view, viewNow)) return sig('app.codex', 'entry');
    } else if (now.id.startsWith(CODEX) && !on.id.startsWith(CODEX)) return sig('app.codex', 'open');
    return sig('app.press', (role === null ? undefined : BY_ROLE[role]) ?? PRESS.iron);
  }

  return {
    pressed(press) {
      stands(press.on, press.view);
      const deed = done;
      let said: Signal | null = null;
      // PICK (game-plan/SOUND.md l.2194 on, the table of what uses each sound: a card chosen is R008, a Reroll
      // R009, COLLECT R022, the Pause U001, each fired by the rules' own event or the core's own word): a press
      // the rules take sends nothing here, so no press sounds twice. The plain buttons of a run that the rules
      // take (CONTINUE of a change, FALL, the tool plates) have no press sound yet: NOT DONE, in the report.
      if (press.taken === 'screen') said = ofPress(press);
      // PICK (game-plan/SOUND.md l.2210, U017 "Locked or disabled control pressed"): a control of the file that
      // took no press. A press on nothing sounds nothing.
      // PICK (the app's builder's, Dec 10, 2026, 6:46 PM MT; l.1495, U017: "The press does nothing and a lock
      // line or the lock `tooltip` shows why"; l.2210 names no tab among its uses): a press that took nothing on
      // a control drawn as the open one (the tab that stands open) is no press on a lock: it sends nothing at
      // all. UNDO: drop `!drawnOpen(press.role)`.
      else if (press.taken === 'none' && press.role !== null && deed === null && !drawnOpen(press.role)) said = sig('app.press', PRESS.locked);
      done = null;
      if (said !== null) send(said);
      stands(press.now, press.viewNow);
    },
    deed(deed) { done = ofDeed(deed, names); },
    stands,
    focusMoved() { send(sig('app.focusMove')); },
    results(lines) {
      // PICK (game-plan/SOUND.md l.1548 to l.1550, R030 "As each line of the strip appears", R031 "As each stat
      // or gold line is written", R032 "As the lost quarter of the gold is written"; kit/addenda/043 raises the
      // panel whole and writes no line apart): the lines stand together on one picture, so each kind sounds
      // once there: the stats and the gold, the things won where the strip names one, the gold lost where some was.
      if (at === null || !RESULTS.some((id) => id === at!.id)) return;
      send(sig('app.resultsLine', 'stat'));
      if (lines.won > 0) send(sig('app.resultsLine', 'won'));
      if (lines.lost > 0) send(sig('app.resultsLine', 'goldLost'));
    },
  };
}

/** A deed that is none: no screen asks it, so it has no sound. */
const NO_DEED: Deed = { type: '' };

/** The gold line of the results that names what the route did not keep, by its text key (src/ui/binders/results.ts, goldLines). */
export const GOLD_LOST = 'run.result.gold_lost';

/** What the watch reads of the core: the screen that stands, its view, the role of a control on a screen, the banner, the results of the run that ended. */
export interface AppReaders {
  screen(): Stands;
  view(): unknown;
  role(on: Stands, control: string): string | null;
  banner(): string | null;
  /** What the results of the run that ended name, and the run they are of (any value that is another for another run); null while no run has ended. */
  results(): (ResultsLines & { run: unknown }) | null;
}

/** The map over a core: the core says a press and a step, and the watch reads the rest. */
export interface AppWatch {
  /** Walks a press (`take`, the core's own) and tells the map of it; the answer is `take`'s. */
  press<T extends Pressed['taken']>(control: string, take: () => T): T;
  /** A step went by: the screen that stands now is told. */
  look(): void;
}

export function watchApp(heard: AppSounds, read: AppReaders): AppWatch {
  /** The run whose results were told: a screen opened from the results and closed again comes back to results at rest (src/app/core.ts, riseStep), and they are not told twice. */
  let told: unknown = null;
  function look(): void {
    const now = read.screen();
    heard.stands(now, read.view(), read.banner());
    if (!RESULTS.some((id) => id === now.id)) return;
    const lines = read.results();
    if (lines === null || lines.run === told) return;
    told = lines.run;
    heard.results(lines);
  }
  return {
    press(control, take) {
      const on = read.screen(), view = read.view();
      const role = read.role(on, control);
      let taken: ReturnType<typeof take>;
      // A press that threw did no deed the next press may sound.
      try { taken = take(); } catch (thrown) { heard.deed(NO_DEED); throw thrown; }
      heard.pressed({ control, taken, on, view, now: read.screen(), viewNow: read.view(), role });
      look();
      return taken;
    },
    look,
  };
}

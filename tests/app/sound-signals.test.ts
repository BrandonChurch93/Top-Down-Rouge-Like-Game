// THE SCREENS' SIGNALS TO THE SOUND (work/OWED.md O73, O202): what a press, a deed and a screen that stands
// send, by src/app/sound-signals.ts, and that every line the sound asks of the app (src/sound/lines.ts,
// linesFrom('app')) is sent there, sent by the core itself, or named as not sent yet with its reason.
//
// Nothing of the game is typed here: the roles are the data's (src/data/ui/rules.json), the settings the
// data's rows, the mounts the data's table, the deeds and the moments their binders' own names. The words of
// the keys (gold, iron, map ...) are the sound's own, as its lines name them; every signal sent is held to a
// line of the sound by `fitsALine`.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { musicList } from '../../src/data/index';
import rules from '../../src/data/ui/rules.json';
import screensMenus from '../../src/data/ui/screens_menus.json';
import {
  NOT_SENT_YET, PANELS, SCREEN_KEYS, SENT_BY_THE_CORE, createAppSounds, lineName, linesSentHere, roleAmong, roleOn, watchApp,
} from '../../src/app/sound-signals';
import type { AppSounds, Pressed, Stands } from '../../src/app/sound-signals';
import { SoundSession, cuesOf, linesFrom, unsent } from '../../src/sound/index';
import { ANY } from '../../src/sound/triggers';
import type { Signal } from '../../src/sound/triggers';
import { BANNERS } from '../../src/ui/binders/g2/trouble';
import { DEED, INTO } from '../../src/ui/binders/g2/deeds';
import { TURN } from '../../src/ui/binders/g2/turn';
import { MOMENTS as EVOLUTION } from '../../src/ui/binders/evolution';
import { MOMENTS as FUSION } from '../../src/ui/binders/fusion';
import { MOUNTS, WON } from '../../src/ui/binders/mount_won';
import { screens as PAUSE } from '../../src/ui/binders/pause';
import { RESET } from '../../src/ui/binders/remap_keys';
import { screens as RESULTS } from '../../src/ui/binders/results';
import { RIDE } from '../../src/ui/binders/title';
import { layoutMoments, loadLayout } from '../../src/ui/layouts';
import type { LayoutFile } from '../../src/ui/layouts';
import { flagWords, settingRows } from '../../src/ui/settings-rows';
import { FAMILIES, textScales } from '../../src/ui/window-rule';

/** The limit of a test of this file: it reads carried files (the lead's ruling: at least 60,000 ms, a named number of its own). */
const READS_FILES_MS = 60_000;
vi.setConfig({ testTimeout: READS_FILES_MS });

/** The names the core hands the module: its own way back and the deeds that give a save up. */
const NAMES = { back: 'back', destructive: ['delete_all'] };
const ROLES = Object.keys((rules.shapes as unknown as Record<string, { sizes: Record<string, unknown> }>)[FAMILIES[0]]!.sizes);
const SETTINGS = 'settings';

/** A hundred per cent: a unit, not a number of the game. */
const PERCENT = 100;

/** Two values of a view that differ, and nothing more: no number of the game. */
const [WAS, NOW] = [0, 1];

const sig = (trigger: Signal['trigger'], key = ''): Signal => ({ trigger, key });
const at = (id: string, moment = id): Stands => ({ id, moment });

function make(): { heard: AppSounds; sent: Signal[]; take(): Signal[] } {
  const sent: Signal[] = [];
  let read = 0;
  const heard = createAppSounds((signal) => { sent.push(signal); }, NAMES);
  return { heard, sent, take: () => { const now = sent.slice(read); read = sent.length; return now; } };
}
/** A press that the screens took and that left the screen as it stood, but for what is named. */
const press = (on: Stands, control: string, more: Partial<Pressed> = {}): Pressed => ({ control, taken: 'screen', on, view: undefined, now: on, viewNow: undefined, role: null, ...more });

/** Every signal sent is one the sound holds a line for. */
function fitsALine(sent: readonly Signal[]): void {
  const lines = linesFrom('app');
  for (const signal of sent) expect(unsent('app', [signal]).length, `${signal.trigger} ${signal.key}`).toBeLessThan(lines.length);
}

/** Every signal a test of this file had sent: the file's last test holds the lines to them. */
const all: Signal[] = [];
const keep = (sent: readonly Signal[]): readonly Signal[] => { fitsALine(sent); all.push(...sent); return sent; };

describe('a screen that stands (app.screen, app.panelOpens)', () => {
  it('sends its key once, when the key changes: the World Map and the Land view are one key', { timeout: READS_FILES_MS }, () => {
    const { heard, take } = make();
    heard.stands(at('title'), undefined);
    expect(keep(take())).toEqual([sig('app.screen', 'title')]);
    heard.stands(at('title', 'returning_main'), undefined);
    expect(take()).toEqual([]);
    heard.stands(at('main_menu'), undefined);
    expect(keep(take())).toEqual([sig('app.screen', 'main')]);
    heard.stands(at('world_map'), undefined);
    expect(keep(take())).toEqual([sig('app.screen', 'map')]);
    heard.stands(at('land_view'), undefined);
    expect(take()).toEqual([]);
    heard.stands(at('loadout'), undefined);
    expect(keep(take())).toEqual([sig('app.screen', 'loadout')]);
  });

  it('names a key for every screen the sound names one for, and each is a screen with carried files', { timeout: READS_FILES_MS }, () => {
    const named = linesFrom('app').filter((line) => line.trigger === 'app.screen').map((line) => line.key).filter((key) => key !== '*');
    expect([...new Set(Object.values(SCREEN_KEYS))].sort()).toEqual([...named].sort());
    const folders = new Set(FAMILIES.flatMap((family) => layoutMoments(family)).map((moment) => moment.split('/')[0]!));
    for (const id of Object.keys(SCREEN_KEYS)) expect(folders.has(id), id).toBe(true);
    const { heard, take } = make();
    for (const id of Object.keys(SCREEN_KEYS)) heard.stands(at(id), undefined);
    const keys = keep(take()).filter((signal) => signal.trigger === 'app.screen').map((signal) => signal.key);
    expect([...new Set(keys)].sort()).toEqual([...named].sort());
  });

  it('a panel of the menus sends that it opens: the screens the data calls modal, and no other', { timeout: READS_FILES_MS }, () => {
    const modal = (screensMenus.screens as unknown as { id: string; modal: boolean }[]).filter((screen) => screen.modal).map((screen) => screen.id);
    expect(modal.length).toBeGreaterThan(0);
    expect([...PANELS].sort()).toEqual([...modal].sort());
    for (const id of modal) {
      const { heard, take } = make();
      heard.stands(at('main_menu'), undefined);
      take();
      heard.stands(at(id), undefined);
      expect(keep(take())).toContainEqual(sig('app.panelOpens'));
      // The panel shut: the screen under it opens nothing.
      heard.stands(at('main_menu'), undefined);
      expect(take().some((signal) => signal.trigger === 'app.panelOpens')).toBe(false);
    }
    const { heard, take } = make();
    heard.stands(at('world_map'), undefined);
    expect(take().some((signal) => signal.trigger === 'app.panelOpens')).toBe(false);
  });

  it('the mount\'s reveal sends the mount, and the fog that lifts sends the land that opens', () => {
    for (const mount of WON) {
      const { heard, take } = make();
      heard.stands(at('victory'), undefined);
      take();
      heard.stands(at('mount_won'), { mount });
      const sent = keep(take());
      expect(sent).toContainEqual(sig('app.mountWon', mount));
      // The mount's own voice and the stinger, by the sound's lines.
      expect(cuesOf(sig('app.mountWon', mount)).length).toBeGreaterThan(1);
    }
    const { heard, take } = make();
    heard.stands(at('world_map'), { picked: WAS, lifting: null });
    expect(take().some((signal) => signal.trigger === 'app.landOpens')).toBe(false);
    heard.stands(at('main_menu'), undefined);
    heard.stands(at('world_map'), { picked: WAS, lifting: NOW });
    expect(keep(take()).filter((signal) => signal.trigger === 'app.landOpens')).toEqual([sig('app.landOpens')]);
    // The same fog, shown again on the next picture: nothing more.
    heard.stands(at('world_map'), { picked: WAS, lifting: NOW });
    expect(take()).toEqual([]);
  });

  it('the banner of a save that failed and the notice of another tab are sent when they come, once', () => {
    const [storage, otherTab] = BANNERS;
    const { heard, take } = make();
    heard.stands(at('title'), undefined, null);
    take();
    heard.stands(at('title'), undefined, storage);
    expect(keep(take())).toEqual([sig('app.saveFailed')]);
    heard.stands(at('title'), undefined, storage);
    expect(take()).toEqual([]);
    heard.stands(at('title'), undefined, null);
    heard.stands(at('title'), undefined, otherTab);
    expect(keep(take())).toEqual([sig('app.notice')]);
  });

  it('the show of a change: the beam at the second moment of an evolution, the card once at the third of either', () => {
    const { heard, take } = make();
    heard.stands(at('evolution', EVOLUTION[0]), undefined);
    expect(take().filter((signal) => signal.trigger === 'app.evolveShow')).toEqual([]);
    heard.stands(at('evolution', EVOLUTION[1]), undefined);
    expect(keep(take())).toEqual([sig('app.evolveShow', 'beam')]);
    heard.stands(at('evolution', EVOLUTION[2]), undefined);
    expect(keep(take())).toEqual([sig('app.evolveShow', 'card')]);
    heard.stands(at('evolution', EVOLUTION[EVOLUTION.length - 1]!), undefined);
    expect(take()).toEqual([]);
    // A Skip lands on the card at rest: the card alone, the beam was skipped.
    heard.stands(at('hud'), undefined);
    heard.stands(at('evolution', EVOLUTION[0]), undefined);
    take();
    heard.stands(at('evolution', EVOLUTION[EVOLUTION.length - 1]!), undefined);
    expect(keep(take())).toEqual([sig('app.evolveShow', 'card')]);
    // A fusion has the card and no beam of this cue.
    heard.stands(at('hud'), undefined);
    heard.stands(at('fusion', FUSION[0]), undefined);
    heard.stands(at('fusion', FUSION[1]), undefined);
    take();
    heard.stands(at('fusion', FUSION[2]), undefined);
    expect(keep(take())).toEqual([sig('app.evolveShow', 'card')]);
  });
});

describe('the menus\' theme (work/OWED.md O2602)', () => {
  // game-plan/SOUND.md l.1694, S027: "Plays from the Title on, through Main and every menu that has no track of
  // its own"; l.2319 names its menus one by one, and those names are the `member` rows of the plan's own map
  // (game-plan/sound/coverage.tsv) under the cue.
  //
  // PICK (the plan holds no list that ties a member's name to a screen's folder): a screen of the menus is a
  // member's where the first word of its title in the data (src/data/ui/screens_menus.json, `title`: "Upgrades
  // (the forge)", "Codex: Armoury") stands as a whole word in a member's name ("UI11-3 Upgrades", "Codex
  // (UI7-1"). Main is named there by its views alone (UI10-1 ...) and is not found so: it is held by the test of
  // the keys above. To undo: a list of the screens by hand in the place of `themeScreens`.
  const COVERAGE = new URL('../../game-plan/sound/coverage.tsv', import.meta.url);
  const MEMBER = 'member';
  const isMusic = (cue: string): boolean => cue in musicList;
  const music = (session: SoundSession): string[] => session.loops().filter(isMusic);

  /** The one piece of music the Title starts. */
  function theme(): string {
    const cues = cuesOf(sig('app.screen', SCREEN_KEYS['title']!)).filter(isMusic);
    expect(cues).toHaveLength(1);
    return cues[0]!;
  }

  /** The names of the plan's members of a cue. */
  function membersOf(cue: string): string[] {
    const lines = readFileSync(COVERAGE, 'utf8').split('\n').filter((line) => line.length > 0);
    const head = lines[0]!.split('\t');
    const [thing, kind, cues] = ['thing', 'kind', 'cue_ids'].map((name) => head.indexOf(name)) as [number, number, number];
    expect([thing, kind, cues].every((column) => column >= 0)).toBe(true);
    return lines.slice(1).map((line) => line.split('\t'))
      .filter((cells) => cells[kind] === MEMBER && cells[cues]!.split(/[;,]/).map((id) => id.trim()).includes(cue))
      .map((cells) => cells[thing]!);
  }

  /** The screens of the menus the plan names for the theme: no panel, and no sheet that no way opens. */
  function themeScreens(): string[] {
    const members = membersOf(theme()).map((name) => name.split(/[^A-Za-z]+/));
    return (screensMenus.screens as unknown as { id: string; title: string; modal: boolean; open: unknown[] }[])
      .filter((screen) => !screen.modal && screen.open.length > 0)
      .filter((screen) => members.some((words) => words.includes(screen.title.split(/[^A-Za-z]+/)[0]!)))
      .map((screen) => screen.id);
  }

  /** A sitting whose screens the map tells: what it holds is what would sound. */
  function sitting(): { heard: AppSounds; session: SoundSession; sent: Signal[] } {
    const session = new SoundSession();
    const sent: Signal[] = [];
    return { heard: createAppSounds((signal) => { sent.push(signal); session.signal(signal); }, NAMES), session, sent };
  }

  it('sounds alone on every menu the plan names for it, where the World Map\'s own music sounded before', { timeout: READS_FILES_MS }, () => {
    const menus = themeScreens();
    // The Title, and menus beside it: the list is not the Title alone.
    expect(menus).toContain('title');
    expect(menus.length).toBeGreaterThan(1);
    const faults: string[] = [];
    for (const id of menus) {
      const { heard, session, sent } = sitting();
      heard.stands(at('world_map'), undefined);
      const before = music(session);
      // The control: the map has a piece of its own, and it is not the theme.
      expect(before, id).toHaveLength(1);
      expect(before).not.toContain(theme());
      heard.stands(at(id), undefined);
      keep(sent);
      const now = music(session);
      if (now.length !== 1 || now[0] !== theme()) faults.push(`${id}: ${now.join(', ') || 'no music'} sounds, not ${theme()} alone`);
    }
    expect(faults, `the menus of ${theme()} (${menus.join(', ')}) on which it does not sound alone after the World Map:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('the Settings over a paused run send no screen, whatever panel opened over them: the run\'s music is not the menus\'', { timeout: READS_FILES_MS }, () => {
    const [paused] = PAUSE;
    const [first, second] = FAMILIES.flatMap((family) => layoutMoments(family)).filter((moment) => moment.startsWith(`${SETTINGS}/`)).map((moment) => moment.split('/')[1]!) as [string, string];
    expect(second).not.toBe(first);
    const [panel] = PANELS.filter((id) => (screensMenus.screens as unknown as { id: string; modal_parent: string | null }[]).some((screen) => screen.id === id && (screen.modal_parent ?? '').startsWith(SETTINGS)));
    expect(panel).toBeDefined();
    const { heard, session, sent } = sitting();
    heard.stands(at(paused), undefined);
    const before = sent.length;
    for (const now of [at(SETTINGS, first), at(SETTINGS, second), at(panel!), at(SETTINGS, second), at(paused)]) heard.stands(now, undefined);
    expect(sent.slice(before).filter((signal) => signal.trigger === 'app.screen')).toEqual([]);
    expect(music(session)).toEqual([]);
    // The control: the same Settings from the Title are a screen of the menus, and sent as one.
    const menus = sitting();
    menus.heard.stands(at('title'), undefined);
    menus.heard.stands(at(SETTINGS, first), undefined);
    expect(keep(menus.sent).filter((signal) => signal.trigger === 'app.screen').map((signal) => signal.key)).toEqual([SCREEN_KEYS['title'], SCREEN_KEYS[SETTINGS] ?? SETTINGS]);
    expect(music(menus.session)).toEqual([theme()]);
  });
});

describe('a press (app.press and the named moves)', () => {
  /** What one press sent, on a screen that stood already. */
  const did = (made: ReturnType<typeof make>, pressed: Pressed): readonly Signal[] => {
    made.heard.stands(pressed.on, pressed.view);
    made.take();
    made.heard.pressed(pressed);
    return keep(made.take());
  };

  it('sounds by the role the carried file gives the control: every role of the data has a sound', () => {
    expect(ROLES.length).toBeGreaterThan(0);
    const said: Record<string, string> = {};
    for (const role of ROLES) {
      const sent = did(make(), press(at('main_menu'), 'a control', { role }));
      expect(sent.length, role).toBe(1);
      expect(sent[0]!.trigger, role).toBe('app.press');
      said[role] = sent[0]!.key;
    }
    expect(said['primary']).toBe('gold');
    expect(said['secondary']).toBe('iron');
    expect(said['tab']).toBe('tab');
    expect(said['slider']).toBe('slider');
    expect(new Set(Object.values(said)).size).toBeGreaterThan(1);
  });

  it('a press the rules take sends nothing here, and a control that takes no press sounds locked', () => {
    const made = make();
    expect(did(made, press(at('hud', 'hud_wave'), 'card:0', { taken: 'input', role: 'row' }))).toEqual([]);
    for (const role of ROLES) expect(did(made, press(at('main_menu'), 'a control', { taken: 'none', role })), role).toEqual([sig('app.press', 'locked')]);
    // No control of the file under the press: nothing was pressed.
    expect(did(made, press(at('main_menu'), 'nowhere', { taken: 'none', role: null }))).toEqual([]);
  });

  it('the way back sounds back, by its control and by a press that returns to the opener', () => {
    const made = make();
    made.heard.stands(at('main_menu'), undefined);
    made.heard.stands(at('world_map'), undefined);
    expect(did(made, press(at('world_map'), NAMES.back, { now: at('main_menu') }))).toEqual([sig('app.press', 'back'), sig('app.screen', 'main')]);
    // Cancel of a panel: a button of the panel that returns to the screen under it.
    did(made, press(at('main_menu'), 'open', { role: 'secondary', now: at('buy_confirm') }));
    expect(did(made, press(at('buy_confirm'), 'cancel', { role: 'secondary', now: at('main_menu') }))[0]).toEqual(sig('app.press', 'back'));
    // The way back that moved nothing (the Title has none) sounds nothing.
    expect(did(made, press(at('title'), NAMES.back, { taken: 'none' }))).toEqual([]);
  });

  it('the two arrows of the plinth sound the plinth', () => {
    for (const control of Object.values(TURN)) {
      expect(did(make(), press(at('stable'), control, { role: 'iconbox', view: { turn: WAS }, viewNow: { turn: NOW } }))).toEqual([sig('app.press', 'plinth')]);
    }
  });

  it('a row of the Settings sounds by what it set: a flag on or off, a slider, a group of the rail a tab', { timeout: READS_FILES_MS }, () => {
    const [on, off] = flagWords();
    const flag = settingRows().find((row) => row.kind === 'choice' && row.flag)!;
    const range = settingRows().find((row) => row.kind === 'range')!;
    const choice = settingRows().find((row) => row.kind === 'choice' && !row.flag)!;
    if (range.kind !== 'range' || choice.kind !== 'choice') throw new Error('The settings hold no slider or no choice');
    const here = at(SETTINGS, 'a group');
    const set = (name: string, was: string | number, now: string | number): Pressed =>
      press(here, `setting:${name}`, { role: 'row', view: { values: { [name]: was }, calm: false }, viewNow: { values: { [name]: now }, calm: false } });
    const made = make();
    expect(did(made, set(flag.setting, off, on))).toEqual([sig('app.press', 'toggleOn')]);
    expect(did(made, set(flag.setting, on, off))).toEqual([sig('app.press', 'toggleOff')]);
    expect(did(made, set(range.setting, range.least, range.least + range.step))).toEqual([sig('app.press', 'slider')]);
    expect(did(made, set(choice.setting, choice.choices[0]!, choice.choices[1]!))).toEqual([sig('app.press', 'iron')]);
    // Another group of the rail: the screen stays, its moment changes, no value does.
    const group = press(here, 'another group', { role: 'tab', now: at(SETTINGS, 'another group'), view: { values: {}, calm: false }, viewNow: { values: {}, calm: false } });
    expect(did(made, group)).toEqual([sig('app.press', 'tab')]);
  });

  it('a land and a level picked, the Codex opened and leafed, a mount picked in the Stable', () => {
    const made = make();
    expect(did(made, press(at('world_map'), 'a land', { role: 'row', view: { picked: WAS, lifting: null }, viewNow: { picked: NOW, lifting: null } }))).toEqual([sig('app.select', 'land')]);
    expect(did(made, press(at('land_view'), 'a seal', { role: 'seal', view: { land: 'a land', level: WAS }, viewNow: { land: 'a land', level: NOW } }))).toEqual([sig('app.select', 'level')]);
    expect(did(made, press(at('main_menu'), 'codex', { role: 'secondary', now: at('codex_armoury') }))).toEqual([sig('app.codex', 'open'), sig('app.screen', SCREEN_KEYS['codex_armoury']!)]);
    expect(did(made, press(at('codex_armoury'), 'tile', { role: 'row', view: {}, viewNow: { chosen: 'a thing' } }))).toEqual([sig('app.codex', 'entry')]);
    // The Codex's tabs are screens of their own and one key of the sound: a tab, not an entry, not the Codex
    // opening again, and no screen sent (the menus' music goes on from one to the other).
    expect(SCREEN_KEYS['codex_bestiary']).toBe(SCREEN_KEYS['codex_armoury']);
    expect(did(made, press(at('codex_armoury'), 'bestiary', { role: 'tab', view: { chosen: 'a thing' }, now: at('codex_bestiary'), viewNow: {} }))).toEqual([sig('app.press', 'tab')]);
    expect(did(made, press(at('codex_bestiary'), 'tile', { role: 'row', view: {}, viewNow: { opened: 'a body' } }))).toEqual([sig('app.codex', 'entry')]);
    expect(did(made, press(at('codex_bestiary'), 'next land', { role: 'iconbox', view: { land: 'a land' }, viewNow: { land: 'another' } }))).toEqual([sig('app.codex', 'entry')]);
    for (const mount of MOUNTS) {
      expect(did(made, press(at('stable'), 'tile', { role: 'row', view: { picked: null }, viewNow: { picked: mount } })), mount).toEqual([sig('app.stablePick', mount)]);
      expect(cuesOf(sig('app.stablePick', mount)).length, mount).toBeGreaterThan(0);
    }
  });

  it('a deed sounds by what it did, in the place of the control\'s own sound', () => {
    const cases: [Record<string, string | number | boolean> & { type: string }, Signal][] = [
      [{ type: DEED.buy, thing: 'a thing', price: WAS, into: INTO.weapon }, sig('app.purchase', 'buy')],
      [{ type: DEED.buy, thing: 'a look', price: WAS, into: INTO.look }, sig('app.purchase', 'buy')],
      [{ type: DEED.buy, thing: 'a single', price: WAS, into: INTO.single }, sig('app.purchase', 'upgrade')],
      [{ type: DEED.buy, thing: 'a kind', price: WAS, into: INTO.rank, rank: NOW }, sig('app.purchase', 'upgrade')],
      [{ type: DEED.refund, gold: WAS }, sig('app.purchase', 'refund')],
      [{ type: DEED.equipLook, kind: 'a kind', look: 'a look' }, sig('app.equip', 'look')],
      [{ type: DEED.equipMount, mount: MOUNTS[0]! }, sig('app.equip', 'mount')],
      [{ type: DEED.equipStarter, starter: 'a starter' }, sig('app.equip', 'starter')],
      [{ type: NAMES.destructive[0]! }, sig('app.destructiveConfirm')],
      [{ type: RESET, device: 'a device' }, sig('app.taskDone')],
    ];
    for (const [deed, signal] of cases) {
      const made = make();
      made.heard.stands(at('store'), undefined);
      made.take();
      // The deed is taken while the press is walked: before the press is told.
      made.heard.deed(deed);
      made.heard.pressed(press(at('store'), 'the button', { role: 'primary' }));
      expect(keep(made.take()), `${deed.type} ${String(deed['into'] ?? '')}`).toEqual([signal]);
      // The next press is a press again.
      expect(did(made, press(at('store'), 'the button', { role: 'primary' }))).toEqual([sig('app.press', 'gold')]);
    }
    // A ride begun is the run's own to sound (the sound's `runBegins`), and the press that began it is a press.
    const made = make();
    made.heard.stands(at('title'), undefined);
    made.take();
    made.heard.deed({ type: DEED.ride, level: 'a level', starter: 'a starter', mount: MOUNTS[0]! });
    made.heard.pressed(press(at('title'), RIDE, { role: 'primary', now: at('hud', 'hud_wave') }));
    expect(keep(made.take())[0]).toEqual(sig('app.press', 'gold'));
  });

  it('the focus that moves sends its tick', () => {
    const made = make();
    made.heard.focusMoved();
    expect(keep(made.take())).toEqual([sig('app.focusMove')]);
  });
});

describe('the results that stand (app.resultsLine)', () => {
  it('sound once what they name: the stats and the gold, a thing won where one is named, the gold lost where some was', () => {
    for (const id of RESULTS) {
      const made = make();
      made.heard.stands(at(id), undefined);
      made.take();
      made.heard.results({ lost: WAS, won: WAS });
      expect(keep(made.take())).toEqual([sig('app.resultsLine', 'stat')]);
      made.heard.results({ lost: NOW, won: NOW });
      expect(keep(made.take())).toEqual([sig('app.resultsLine', 'stat'), sig('app.resultsLine', 'won'), sig('app.resultsLine', 'goldLost')]);
    }
    // No results stand: nothing is named.
    const made = make();
    made.heard.stands(at('hud', 'hud_wave'), undefined);
    made.take();
    made.heard.results({ lost: NOW, won: NOW });
    expect(made.take()).toEqual([]);
  });
});

describe('the watch over a core', () => {
  /** A stand-in for the core: a screen, a view and a banner that a press may move. */
  function core(): { now: Stands; view: unknown; banner: string | null; ended: { run: unknown; lost: number; won: number } | null; asked: [string, string][]; read: Parameters<typeof watchApp>[1] } {
    const held = {
      now: at('main_menu'), view: undefined as unknown, banner: null as string | null, asked: [] as [string, string][],
      ended: null as { run: unknown; lost: number; won: number } | null,
      read: {
        screen: () => held.now, view: () => held.view, banner: () => held.banner, results: () => held.ended,
        role: (on: Stands, control: string) => { held.asked.push([on.id, control]); return control === 'nowhere' ? null : 'primary'; },
      },
    };
    return held;
  }

  it('walks the press, hands its answer back, and reads the screen before and after it', () => {
    const made = make();
    const held = core();
    const watch = watchApp(made.heard, held.read);
    watch.look();
    expect(keep(made.take())).toEqual([sig('app.screen', 'main')]);
    const taken = watch.press('go', () => { held.now = at('world_map'); return 'screen' as const; });
    expect(taken).toBe('screen');
    // The role is read on the screen the press was made on, before the press moved it.
    expect(held.asked).toEqual([['main_menu', 'go']]);
    expect(keep(made.take())).toEqual([sig('app.press', 'gold'), sig('app.screen', 'map')]);
    expect(watch.press('go', () => 'none' as const)).toBe('none');
    expect(keep(made.take())).toEqual([sig('app.press', 'locked')]);
    expect(watch.press('nowhere', () => 'none' as const)).toBe('none');
    expect(watch.press('go', () => 'input' as const)).toBe('input');
    expect(made.take()).toEqual([]);
  });

  it('a step tells the screen that stands and the banner over it, each once', () => {
    const made = make();
    const held = core();
    const watch = watchApp(made.heard, held.read);
    watch.look();
    made.take();
    watch.look();
    expect(made.take()).toEqual([]);
    held.banner = BANNERS[0];
    held.now = at('title');
    watch.look();
    expect(keep(made.take())).toEqual([sig('app.screen', 'title'), sig('app.saveFailed')]);
    watch.look();
    expect(made.take()).toEqual([]);
  });

  it('tells the results of a run once, when they stand: not again when a screen opened from them is closed, and again for another run', () => {
    const made = make();
    const held = core();
    const watch = watchApp(made.heard, held.read);
    const lines = (): Signal[] => made.take().filter((signal) => signal.trigger === 'app.resultsLine');
    // A run has ended and its death moment is still on: the results do not stand yet.
    held.now = at('hud', 'hud_wave');
    held.ended = { run: {}, lost: NOW, won: WAS };
    watch.look();
    expect(lines()).toEqual([]);
    held.now = at(RESULTS[1]);
    watch.look();
    expect(keep(lines())).toEqual([sig('app.resultsLine', 'stat'), sig('app.resultsLine', 'goldLost')]);
    watch.look();
    watch.press('upgrades', () => { held.now = at('upgrades'); return 'screen' as const; });
    watch.press(NAMES.back, () => { held.now = at(RESULTS[1]); return 'screen' as const; });
    expect(lines()).toEqual([]);
    held.ended = { run: {}, lost: WAS, won: WAS };
    watch.look();
    expect(keep(lines())).toEqual([sig('app.resultsLine', 'stat')]);
  });

  it('a press that threw leaves the next press its own sound', () => {
    const made = make();
    const held = core();
    const watch = watchApp(made.heard, held.read);
    watch.look();
    made.take();
    expect(() => watch.press('go', () => { made.heard.deed({ type: DEED.refund, gold: WAS }); throw new Error('thrown'); })).toThrow('thrown');
    expect(watch.press('go', () => 'screen' as const)).toBe('screen');
    expect(keep(made.take())).toEqual([sig('app.press', 'gold')]);
  });
});

describe('the role of a control, read off the carried file', () => {
  const file = (elements: LayoutFile['elements']): LayoutFile => ({ screen: 'a screen', screen_id: 'a_screen', shape: FAMILIES[0], text_scale: textScales()[0]!, elements } as unknown as LayoutFile);

  it('finds the control by the id it is pressed by, at any depth, a stepper by either arrow; a thing that takes no press has none', () => {
    const made = file([
      { name: 'Panel', box: [0, 0, 1, 1], children: [{ name: 'Go', box: [0, 0, 1, 1], role: 'primary', text_key: 'menu.go' }, { name: 'Count', box: [0, 0, 1, 1], role: 'stepper', control: 'count' }] },
      { name: 'Words', box: [0, 0, 1, 1], role: 'read', text_key: 'menu.words' },
    ] as unknown as LayoutFile['elements']);
    expect(roleOn(made, 'menu.go')).toBe('primary');
    expect(roleOn(made, 'count:less')).toBe('stepper');
    expect(roleOn(made, 'count:more')).toBe('stepper');
    expect(roleOn(made, 'menu.words')).toBeNull();
    expect(roleOn(made, 'nowhere')).toBeNull();
    expect(roleOn(null, 'menu.go')).toBeNull();
  });

  it('reads RIDE of the carried Title as the gold button it is, on every family', { timeout: READS_FILES_MS }, async () => {
    for (const family of FAMILIES) {
      const moment = layoutMoments(family).find((m) => m.startsWith('title/'))!.slice('title/'.length);
      const title = await loadLayout('title', moment, family, textScales()[0]! * PERCENT);
      expect(roleOn(title, RIDE), family).toBe('primary');
    }
  });
});

describe('the role of a control, read off what the page drew', () => {
  /** Controls as the composer makes them, of what is read here: a row of the Settings a binder made, drawn dead; a tab; a stepper's two arrows; one drawn before the composer told a role, and one whose role is told empty. */
  const drawn = [
    { id: 'setting:a_flag', role: 'row' }, { id: 'menu.a.tab', role: 'tab' },
    { id: 'setting:a_choice:less', role: 'stepper' }, { id: 'setting:a_choice:more', role: 'stepper' }, { id: 'menu.old' }, { id: 'menu.blank', role: '' },
  ];

  it('finds the control by the id it is pressed by: one a binder made too; one not drawn, or drawn with no role told, has none', () => {
    expect(roleAmong(drawn, 'setting:a_flag')).toBe('row');
    expect(roleAmong(drawn, 'menu.a.tab')).toBe('tab');
    expect(roleAmong(drawn, 'setting:a_choice:less')).toBe('stepper');
    expect(roleAmong(drawn, 'setting:a_choice')).toBeNull();
    expect(roleAmong(drawn, 'menu.old')).toBeNull();
    expect(roleAmong(drawn, 'menu.blank')).toBeNull();
    expect(roleAmong(drawn, 'nowhere')).toBeNull();
    expect(roleAmong([], 'menu.a.tab')).toBeNull();
  });

  it('a row a binder made sounds locked where its press is refused, and a tab a binder made sounds as a tab', () => {
    const made = make();
    const now = at('settings');
    const watch = watchApp(made.heard, { screen: () => now, view: () => undefined, banner: () => null, results: () => null, role: (_on, control) => roleAmong(drawn, control) });
    watch.look();
    made.take();
    watch.press('setting:a_flag', () => 'none' as const);
    expect(keep(made.take())).toEqual([sig('app.press', 'locked')]);
    watch.press('menu.a.tab', () => 'screen' as const);
    expect(keep(made.take())).toEqual([sig('app.press', 'tab')]);
    watch.press('nowhere', () => 'none' as const);
    expect(made.take()).toEqual([]);
  });
});

describe('the lines the sound asks of the app', () => {
  const name = lineName;

  it('are each sent here, sent by the core itself, or named as not sent yet with the reason; none is both sent here and not yet', () => {
    const lines = linesFrom('app').map(name);
    const here = linesSentHere();
    const notYet = Object.keys(NOT_SENT_YET);
    for (const line of [...here, ...SENT_BY_THE_CORE, ...notYet]) expect(lines, line).toContain(line);
    for (const line of lines) expect(here.includes(line) || SENT_BY_THE_CORE.includes(line) || notYet.includes(line), line).toBe(true);
    for (const line of notYet) {
      expect(here.includes(line) || SENT_BY_THE_CORE.includes(line), line).toBe(false);
      expect(NOT_SENT_YET[line]!.length, line).toBeGreaterThan(0);
    }
  });

  // work/OWED.md O2601, by the lead's ruling of Dec 10, 2026 (his pm179): the mount of the start is won from no
  // lord, so the pairing gives it no line of a mount won; the two lines for any mount (the stinger, the view
  // that opens) stay.
  it('name, for a mount won, the mounts a lord gives and no other', () => {
    const named = linesFrom('app').filter((line) => line.trigger === 'app.mountWon' && line.key !== ANY).map((line) => line.key);
    expect(named.length).toBeGreaterThan(0);
    for (const mount of named) expect(WON, mount).toContain(mount);
    for (const mount of WON) expect(named, mount).toContain(mount);
  });

  it('every line named as sent here was sent by a test of this file', () => {
    // The tests above ran first (one file, in order): what they sent is `all`.
    expect(all.length).toBeGreaterThan(0);
    const left = unsent('app', all).map(name);
    for (const line of linesSentHere()) expect(left, line).not.toContain(line);
  });
});

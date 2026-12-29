// THE STAGES OF A LEVEL (the lead's rulings of Dec 7, 2026: 9:35 PM MT (b), 11:33 PM the rows (a) to (f),
// 11:40 PM the contract and the last resort, 11:43 PM the way back; PACK.md, The stages). LA1.10 alone never
// holds the bodies of its two middle fights and the body of its lord on the card together: the lord's files
// are fetched with the level and kept packed; once the Ogre is dead and drawn out, under a screen that takes
// no step, the middle groups leave and the lord's group is decoded from the kept bytes; `tend` gives its
// sheets back to be sent. Every row is held on the pack as it is committed (public/assets/la1/pack.json) and
// the game's own data; the engine's loader, the net and the browser's decoder are doubles.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorldBoot } from '../../../src/app/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import { makeBed } from '../../sim/director/driver';
import { asWorldItem, blankItem, FLAG, isKnight } from '../../../src/scenes/level/kinds';
import { riderPainter } from '../../../src/world/rider';
import { mountedSource } from '../../../src/world/rider/outfit-source';
import { layItem } from '../../../src/scenes/level/table';
import { levels, settingNumber } from '../../../src/data/index';
import { FURTHER_PICTURE, bodyLook, tougherFromLevel } from '../../../src/scenes/level/kinds';
import { buildData, firstRideStart, parseLevelId } from '../../../src/sim/contract/index';
import { fusionParents, loanAt } from '../../../src/sim/cards/pool';
import { poolOf } from '../../../src/sim/cards/hand';
import { levelBodies } from '../../../src/sim/director/index';
import type { State } from '../../../src/sim/contract/types';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { ASK_AGAIN_AFTER, SHARED, askedLate, frame, frameInfo, holdLeaving, install, leave, lookFor } from '../../../src/world/index';
import type { WorldDoor } from '../../../src/world/index';
import { drawnLengthL } from '../../../src/world/bodies/plan';
import { STAGED, groupsOf, stagesOf } from '../../../src/world/sheets/levels';
import { holdSide, openingKeep } from '../../../src/world/sheets/load';
import { framesOfGroup } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { ROOT } from '../../../pipeline/art/pack.mjs';
import { FILE as LEVELS_FILE, STAGES_FILE, shownOf, stagesTableOf } from '../../../pipeline/art/dev/levels.mjs';

/** The time limit of every test of this file (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Picture { of: string; close(): void }
interface Source { of?: string; resource?: Picture; autoGarbageCollect: boolean; label?: string; update?(): void }
interface Sheet { source: Source }
/** The files the engine's loader was asked for, the files it let go, the files decoded from bytes, the sheets destroyed: each in order. */
const loaded: string[] = [];
const unloaded: string[] = [];
const decoded: string[] = [];
const destroyed: string[] = [];
let beforeSheet: ((src: string) => Promise<void>) | undefined;
vi.mock('pixi.js', () => ({
  Assets: {
    load: async (ask: { alias: string; src: string }) => {
      loaded.push(ask.src);
      if (beforeSheet) await beforeSheet(ask.src);
      return { source: { of: ask.src, autoGarbageCollect: true } };
    },
    unload: (name: string) => { unloaded.push(name); return Promise.resolve(); },
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class {
    readonly source: Source;
    readonly frame: unknown;
    constructor(made: { source: Source; frame?: unknown }) { this.source = made.source; this.frame = made.frame; }
    destroy(whole?: boolean): void {
      // The source keeps its URL when carded() releases the decoded bitmap.
      if (whole === true && this.source.resource) destroyed.push(this.source.label ?? this.source.resource.of);
    }
  },
  ImageSource: class {
    readonly resource: Picture;
    autoGarbageCollect = true;
    label = '';
    constructor(made: { resource: Picture }) { this.resource = made.resource; }
    update(): void {}
  },
}));

const LEVEL = 'LA1.10';
const PACK = 'la1';
const BASE = '/d/';
const json = JSON.parse(readFileSync(join(ROOT, 'public/assets', PACK, 'pack.json'), 'utf8')) as PackJson;
const shared = { packer: 1, pack: SHARED, sheets: [{ file: 'common-0.webp', width: 8, height: 8, bytes: 1, sha256: '' }], frames: {}, parts: {}, looks: [], memoryBytes: 256 };
const plan = stagesOf(json, LEVEL)!;
/** The bodies the scene says a level can show, as the door is handed them (pipeline/art/dev/levels.mjs, shownOf). */
const shown = shownOf({ sim: { levelBodies }, contract: { buildData, parseLevelId }, kinds: { bodyLook, FURTHER_PICTURE, tougherFromLevel } });
const filesOf = (groups: readonly string[]): string[] => groups.flatMap((g) => json.groups![g]!.sheets.map((i) => `${BASE}${PACK}/${json.sheets[i]!.file}`)).sort();
const EARLY = filesOf(plan?.early ?? []);
const LATE = filesOf(plan?.late ?? []);
/** The looks of the fights, by the pack's own lines: the last fight's body, and a body of the fights before it. */
const lookOf = (group: string): { look: string; form: string } => { const l = json.looks.find((x) => x.part === group)!; return { look: l.look, form: l.form }; };
const LORD = lookOf(plan?.late[0] ?? '');
const MIDDLE = (plan?.early ?? []).map(lookOf);

/** Every address asked of the net, in order. */
const asked: string[] = [];
function page(common: Pick<PackJson, 'sheets'> = shared, land = json): void {
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('ImageData', class { constructor(readonly width: number, readonly height: number) {} });
  vi.stubGlobal('createImageBitmap', (from: { of?: string }) => {
    if (from.of !== undefined) decoded.push(from.of);
    return Promise.resolve({ of: from.of ?? 'blank', close: () => undefined });
  });
  vi.stubGlobal('fetch', (url: string) => {
    asked.push(url);
    if (url.endsWith('.json')) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(url.includes(`/${SHARED}/`) ? common : land) });
    return Promise.resolve({ ok: true, status: 200, blob: () => Promise.resolve({ of: url }) });
  });
  holdSide(Math.max(...[...land.sheets, ...common.sheets].map((s) => Math.max(s.width, s.height))));
}
afterEach(() => {
  leave(PACK); leave(SHARED); holdSide(null); holdLeaving(true); vi.unstubAllGlobals();
  loaded.length = 0; unloaded.length = 0; decoded.length = 0; destroyed.length = 0; asked.length = 0;
});

/** Every promise that is already answered runs to its end (a test's wait, not the game's). */
const TURNS = 12;
const settle = async (): Promise<void> => { for (let i = 0; i < TURNS; i += 1) await new Promise((done) => { setTimeout(done, 0); }); };

it.each([
  ['Blackwood', 'la2', 'briar_thrall'],
  ['Wastes', 'la4', 'sand_skitterer'],
  ['Frostpeak', 'la5', 'frost_draugr'],
  ['Citadel', 'la6', 'ash_thrall'],
  ['Glade', 'la7', 'redcap_cutthroat'],
  ['Highdawn', 'la8', 'marble_acolyte'],
  ['Mire', 'la3', 'bog_drowned'],
])('skips %s perimeter strips on warm and first ride, restoring them for the courtyard', async (_, pack, enemy) => {
  const land = JSON.parse(readFileSync(join(ROOT, 'public/assets', pack, 'pack.json'), 'utf8')) as PackJson;
  const field = pack.toUpperCase() + '.1';
  const courtyard = pack.toUpperCase() + '.3';
  page(shared, land);
  const door = install(BASE, [SHARED, pack]);
  const runs = Object.keys(land.frames).filter(key => key.startsWith(`walls-${pack}/run_`));
  expect(runs).toHaveLength(8);
  try {
    door.warm?.(field);
    await settle();
    expect(await door.enter(field)).toBe(true);
    if (pack === 'la7') {
      expect(frameInfo('walls-la7/braid')).not.toBeNull();
      expect(frameInfo('field-la7/lob-cap')).not.toBeNull();
    }
    if (pack === 'la3') {
      expect(frameInfo('floor-la3/boards_0')).not.toBeNull();
      const deck = land.sheets[land.frames['floor-la3/deck']!.sheet]!;
      expect([...asked, ...loaded]).not.toContain(BASE + 'la3/' + deck.file);
      expect(frameInfo('floor-la3/deck')).toBeNull();
    }
    for (const key of [`floor-${pack}/base`, `props-${pack}/small`, `walls-${pack}/gate`,
      `arena-${pack}/rim_0`, `field-${pack}/enemy_${pack}_${enemy}`]) {
      expect(frameInfo(key), key).not.toBeNull();
    }
    for (const key of runs) {
      const file = land.sheets[land.frames[key]!.sheet]!.file;
      expect([...asked, ...loaded]).not.toContain(BASE + pack + '/' + file);
      expect(frameInfo(key)).toBeNull();
    }
    expect(door.missing?.(field)).toEqual([]);
    expect(door.missing?.(courtyard)).toContain(pack);
    expect(await door.enter(courtyard)).toBe(true);
    for (const key of runs) expect(frameInfo(key)).not.toBeNull();
    if (pack === 'la3') {
      expect(await door.enter('LA3.5')).toBe(true);
      expect(frameInfo('floor-la3/deck')).not.toBeNull();
    }
  } finally { leave(pack); }
});

describe('Highdawn live sheet recovery', () => {
  const land = JSON.parse(readFileSync(join(ROOT, 'public/assets/la8/pack.json'), 'utf8')) as PackJson;
  const level = 'LA8.10';
  const base = 'field-la8/enemy_la8_the_dawn_archon_phase3';
  const file = (key: string) => BASE + 'la8/' + land.sheets[land.frames[key]!.sheet]!.file;
  const open = base + '_open';
  const start = { ...firstRideStart(), firstRun: false, level } as const;
  const state = createSim(start, 5, 'computer', buildModules()).state;
  const field = 'LA8.1';
  const regular = createSim({ ...start, level: field }, 5, 'computer', buildModules()).state;
  const step = (door: WorldDoor, tick: number, ride = state) =>
    door.tend!(ride.meta.start.level, { ...ride, clock: { ...ride.clock, tick } }).map(fileOf);
  // WorldBoot sends the ready sheets before the first step. Leave pending
  // downloads untouched so only the recovered group is due to tend().
  const sendReady = async (door: WorldDoor, level: string) => {
    await settle();
    for (const sheet of door.sheets(level)) door.carded(sheet);
  };
  const paint = () => {
    const keys: string[] = [];
    const archon = Object.assign(blankItem(), {
      kind: 'enemy' as const, look: 'enemy_la8_the_dawn_archon', form: 'lord', size: 2, picture: 3, flags: FLAG.open,
    });
    layItem(archon, { now: 1, add: () => {}, picture: key => { keys.push(key); } });
    return keys;
  };
  afterEach(() => { beforeSheet = undefined; leave('la8'); });

  const giantLevel = 'LA8.4';
  const giant = 'body-la8-giant-marble-acolyte';
  const entry = giant + '/entry-1';
  const look = 'enemy_la8_giant_marble_acolyte';
  const ride = createSim({ ...start, level: giantLevel }, 5, 'computer', buildModules()).state;

  it('recovers the scheduled giant before its entrance without a second request from sight', async () => {
    page(shared, land);
    const door = install(BASE, [SHARED, 'la8']);
    let attempts = 0;
    beforeSheet = async src => {
      if (src.startsWith(file(entry)) && ++attempts <= 2) throw Error('offline');
    };
    expect(await door.enter(giantLevel, undefined, null)).toBe(true);
    expect(await door.enter(giantLevel, undefined, ride)).toBe(true);
    await sendReady(door, giantLevel);
    expect(attempts).toBe(1);
    step(door, 1, ride);
    await settle();
    expect(attempts).toBe(2);
    expect(frameInfo(entry)).toBeNull();
    const fieldKey = 'field-la8/enemy_la8_marble_acolyte';
    const size = settingNumber('enemy_giant_body_radius_L');
    const standing = land.frames[fieldKey]!;
    const width = drawnLengthL('Giant') * standing.w / standing.h;
    const now = ticksOf(settingNumber('boss_death_hitstop_s') + settingNumber('boss_death_fall_s') / 2);
    for (const [state, suffix] of [['rest', ''], ['approach', '_stride'], ['tell', '_tell'],
      ['strike', '_strike'], ['dying', '_fall']] as const) {
      const item = Object.assign(blankItem(), { kind: 'enemy' as const, look, form: 'giant', size, state,
        since: now - ticksOf(.32), speed: state === 'approach' ? 2 : 0,
        facing: -1 as const, x: 3, y: 7, deadAt: state === 'dying' ? 0 : undefined });
      const painted: string[] = [];
      expect(layItem(item, { now, add: () => {}, picture: (key, x, y, w, h, _rot, _tint, _alpha, ax, ay) => {
        if (!key.startsWith(fieldKey)) return;
        painted.push(key);
        expect([x, y, ax, ay]).toEqual([item.x, item.y, .5, 1]);
        expect(w).toBeCloseTo(-width);
        expect(h).toBeGreaterThan(0);
      } })).toBe(true);
      expect(painted).toEqual([fieldKey + suffix]);
    }
    expect(lookFor('enemy', look, 'boss')).toBeNull();
    // Repainting a stalled frame must not bypass the live retry deadline.
    for (let n = 0; n <= ASK_AGAIN_AFTER; ++n) lookFor('enemy', look, 'giant');
    step(door, ticksOf(1), ride);
    expect(attempts).toBe(2);
    step(door, 1 + ticksOf(1), ride);
    await settle();
    expect(attempts).toBe(3);
    expect(frame(entry)).not.toBeNull();
    expect(step(door, 2 + ticksOf(1), ride).filter(f => f.startsWith(file(entry)))).toHaveLength(1);
    expect(step(door, 3 + ticksOf(1), ride)).toEqual([]);
    const keys: string[] = [];
    layItem(Object.assign(blankItem(), { kind: 'enemy' as const, look, form: 'giant', size }),
      { now: 1, add: () => {}, picture: key => { keys.push(key); } });
    expect(keys.some(key => key.startsWith(giant + '/'))).toBe(true);
  });

  it.each(['download', 'upload'])('retires the giant %s when changing levels on a reused pack', async phase => {
    page(shared, land);
    const door = install(BASE, [SHARED, 'la8']);
    let attempts = 0;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    beforeSheet = async src => {
      if (!src.startsWith(file(entry))) return;
      if (++attempts === 1) throw Error('offline');
      if (phase === 'download' && attempts === 2) await gate;
    };
    try {
      expect(await door.enter(field, undefined, regular)).toBe(true);
      expect(attempts).toBe(0);
      expect(await door.enter(giantLevel, undefined, null)).toBe(true);
      const begun = door.enter(giantLevel, undefined, ride);
      expect(attempts).toBe(1);
      expect(await begun).toBe(true);
      await sendReady(door, giantLevel);
      step(door, 1, ride);
      await settle();
      expect(attempts).toBe(2);
      expect(!!frame(entry)).toBe(phase === 'upload');
      expect(await door.enter(field, undefined, regular)).toBe(true);
      expect(frameInfo(entry)).toBeNull();
      await sendReady(door, field);
      release();
      await settle();
      expect(step(door, ticksOf(10), regular)).toEqual([]);
      expect(frameInfo(entry)).toBeNull();
      expect(attempts).toBe(2);
      expect(await door.enter(giantLevel, undefined, ride)).toBe(true);
      await settle();
      expect(frame(entry)).not.toBeNull();
      expect(attempts).toBe(3);
    } finally { release(); }
  });

  it('recovers the Archon opening during play after an interrupted load without another sighting', async () => {
    page(shared, land);
    const door = install(BASE, [SHARED, 'la8']);
    let attempts = 0;
    beforeSheet = async src => {
      if (src.startsWith(file(open)) && ++attempts <= 2) throw Error('offline');
    };
    expect(await door.enter(level, undefined, null)).toBe(true);
    expect(await door.enter(level, undefined, state)).toBe(true);
    await sendReady(door, level);
    expect(frameInfo(open)).toBeNull();
    expect(paint()).toContain(base);
    step(door, 1);
    await settle();
    expect(attempts).toBe(2);
    step(door, 2);
    await settle();
    expect(attempts).toBe(2);
    step(door, 1 + ticksOf(1));
    await settle();
    expect(paint()).toContain(open);
    expect(frame(open)).not.toBeNull();
    const uploads = [2, 3, 4].flatMap(t => step(door, ticksOf(1) + t));
    expect(uploads.filter(src => src.startsWith(file(open)))).toHaveLength(1);
    expect(attempts).toBe(3);
    expect(loaded.filter(src => src.startsWith(file(base)))).toHaveLength(1);
  });

  it('drops the in-flight Archon retry when the next ride no longer needs the finale', async () => {
    page(shared, land);
    const door = install(BASE, [SHARED, 'la8']);
    let attempts = 0;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    beforeSheet = async src => {
      if (!src.startsWith(file(open))) return;
      if (++attempts === 1) throw Error('offline');
      await gate;
    };
    try {
      expect(await door.enter(field, undefined, regular)).toBe(true);
      expect(attempts).toBe(0);
      expect(await door.enter(level, undefined, null)).toBe(true);
      expect(await door.enter(level, undefined, state)).toBe(true);
      await sendReady(door, level);
      expect(attempts).toBe(1);
      step(door, 1);
      expect(attempts).toBe(2);
      expect(await door.enter(field, undefined, regular)).toBe(true);
      await sendReady(door, field);
      release();
      await settle();
      const uploads = door.tend!(field, { ...regular, clock: { ...regular.clock, tick: ticksOf(10) } });
      await settle();
      expect(uploads).toHaveLength(0);
      expect(frameInfo(open)).toBeNull();
      expect(attempts).toBe(2);
      expect(await door.enter(level, undefined, state)).toBe(true);
      await settle();
      expect(paint()).toContain(open);
      expect(attempts).toBe(3);
    } finally { release(); }
  });
});

describe('fresh Keep opening', () => {
  const level = 'LA1.1';
  const captain = 'body-la1-ironclad-captain';
  const giant = 'body-la1-giant-boar-raider';
  const ogre = 'body-la1-siege-breaker-ogre';
  const early = ['body-la1-boar-raider'];
  const hound = 'body-la1-gargoyle-hound';
  const run = 'walls-la1/run_top_0';
  const courtyard = json.frames[run]!.sheet;
  const wallFile = BASE + PACK + '/' + json.sheets[courtyard]!.file;
  const base = json.sheets.filter((s, i) => !s.group && i !== courtyard).map(s => BASE + PACK + '/' + s.file);
  const first = [...base, ...filesOf(early)].sort();
  const start = { ...ride(), clock: { tick: 0, wave: 0 }, meta: { start: firstRideStart() } } as unknown as State;
  afterEach(() => { beforeSheet = undefined; });

  const mountsFile = BASE + 'common/ride-mounts.webp';
  const earned = 'ride-mount_aurochs/gallop-1';
  const commonPack = () => JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as PackJson;
  it('holds every legal first-build effect and keg smoke; warms only later FX and mounts after control', async () => {
    const common = commonPack();
    page(common);
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    boot.common(true);
    expect(await boot.ask(level, undefined, true), door.faults().join('; ')).toBe(true);
    await boot.begin(level, start);
    await settle();
    boot.pictured();
    expect(boot.renewing()).toBe(false);
    const pool = new Set(poolOf(start));
    const reachable = (weapon: string) => {
      const parents = fusionParents(weapon);
      return pool.has(weapon) || (parents.length > 0 && parents.every(parent => pool.has(parent)));
    };
    const deferred = common.sheets.filter(s => !loaded.includes(BASE + 'common/' + s.file));
    const fx = deferred.filter(s => s.group !== undefined);
    expect(fx.map(s => s.group)).toContain('fx-mire');
    for (const sheet of fx) {
      const weapons = common.groups![sheet.group!]!.weapons!;
      expect(weapons.length).toBeGreaterThan(0);
      expect(weapons.some(reachable), sheet.file).toBe(false);
      expect(asked).not.toContain(BASE + 'common/' + sheet.file);
    }
    expect(frameInfo('fx-cathedral/smoke')).not.toBeNull();
    expect(frameInfo('fx-horn/front-a')).not.toBeNull();
    expect(frameInfo('fx-comet/ball')).not.toBeNull();
    expect(frameInfo('fx-mire/fen')).toBeNull();
    expect(asked).not.toContain(mountsFile);
    expect(frameInfo('mount-destrier/horse-gallop-1')).not.toBeNull();
    boot.stepped();
    await settle();
    for (const sheet of fx) expect(asked).toContain(BASE + 'common/' + sheet.file);
    expect(asked.filter(f => f === mountsFile)).toHaveLength(1);
    expect(frameInfo(earned)).toBeNull();
    door.leave(level);
    await door.enter(level, undefined, null);
    expect(decoded).toContain(mountsFile);
    for (const sheet of fx) expect(decoded).toContain(BASE + 'common/' + sheet.file);
    expect(frameInfo('fx-mire/fen')).not.toBeNull();
    expect(frameInfo(earned)).not.toBeNull();
    expect(asked.filter(f => f === mountsFile)).toHaveLength(1);
  });

  it('requires Mire before a later entry even when the first ride ends before background warming', async () => {
    const common = commonPack();
    page(common);
    const door = install(BASE, [SHARED, PACK]);
    await door.common!(true);
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-mire')!.file;
    expect(loaded).not.toContain(file);
    beforeSheet = async src => { if (src.startsWith(file)) throw new Error('offline'); };
    expect(await door.enter(level, undefined, null)).toBe(false);
    expect(door.missing?.(level)).toContain(SHARED);
    beforeSheet = undefined;
    expect(await door.enter(level, undefined, null)).toBe(true);
    expect(frameInfo('fx-mire/pool')).not.toBeNull();
    expect(door.missing?.(level)).toEqual([]);
  });

  const mirePool = () => {
    const item = Object.assign(blankItem(), {
      kind: 'shape' as const, look: 'plague_mire', shape: 'circle', size: 1, state: 'live', stateSince: 0,
    });
    const drawn: string[] = [];
    layItem(item, {
      now: ticksOf(1),
      add: (shape, _x, _y, w, h, _r, colour, alpha) => {
        if (shape === 'disc' && w === 1 && h === 1 && colour === 0x662377 && alpha > 0) drawn.push('murk');
      },
      picture: (key, _x, _y, w, h, _r, _tint, alpha) => { if (alpha > 0 && w && h) drawn.push(key); },
    });
    return drawn;
  };

  it('skips locked Mire and rides through a failed sheet after a same-level purchase', async () => {
    const common = commonPack();
    page(common);
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    const uploads: string[] = [];
    boot.card(sheet => { uploads.push(fileOf(sheet)); }, true);
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-mire')!.file;
    beforeSheet = async src => { if (src.startsWith(file)) throw Error('offline'); };
    const played = { ...firstRideStart(), firstRun: false };
    boot.common(true);
    expect(await boot.ask(level, undefined, false, played)).toBe(true);
    await boot.begin(level, { ...start, meta: { ...start.meta, start: played } });
    await settle();
    boot.pictured();
    expect(boot.renewing()).toBe(false);
    expect(door.missing(level)).toEqual([]);
    expect(loaded).not.toContain(file);
    expect(loaded).not.toContain(mountsFile);
    expect(frameInfo('fx-horn/front-a')).not.toBeNull();
    expect(frameInfo('fx-cathedral/smoke')).not.toBeNull();
    const bought = { ...played, poolUnlocks: ['plague_mire'] };
    expect(await boot.ask(level, undefined, false, bought)).toBe(true);
    const state = { ...start, meta: { ...start.meta, start: bought } };
    await boot.begin(level, state);
    await settle();
    boot.pictured();
    expect(boot.renewing()).toBe(false);
    expect(door.missing(level)).toEqual([]);
    expect(frameInfo('fx-mire/pool')).toBeNull();
    expect(mirePool().some(key => key === 'murk' || key === 'fx-rot/stain')).toBe(true);
    const step = (tick: number) => boot.tend({ ...state, clock: { ...state.clock, tick } }, false);
    step(ticksOf(1) - 1);
    expect(loaded.filter(src => src.startsWith(file))).toHaveLength(1);
    beforeSheet = undefined;
    step(ticksOf(1));
    step(ticksOf(1));
    await settle();
    step(ticksOf(1) + 1);
    step(ticksOf(2));
    expect(loaded.filter(src => src.startsWith(file))).toHaveLength(2);
    expect(uploads.filter(src => src.startsWith(file))).toHaveLength(1);
    expect(mirePool()).toContain('fx-mire/pool');
  });

  it('starts with a real Mire loan before its stalled sheet answers and uses the art on arrival', async () => {
    const common = commonPack();
    const mire = JSON.parse(readFileSync(join(ROOT, 'public/assets/la3/pack.json'), 'utf8')) as PackJson;
    page(common, mire);
    const door = install(BASE, [SHARED, 'la3']);
    const boot = new WorldBoot(() => door);
    const uploads: string[] = [];
    boot.card(sheet => { uploads.push(fileOf(sheet)); }, true);
    const lent = { ...firstRideStart(), firstRun: false, level: 'LA3.3' as const, loan: loanAt('LA3.3', []) };
    expect(lent.loan).toBe('plague_mire');
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-mire')!.file;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    beforeSheet = async src => { if (src.startsWith(file)) await gate; };
    try {
      let ready = false;
      const press = boot.ask(lent.level, undefined, false, lent).then(ok => { ready = ok; });
      await settle();
      expect(ready).toBe(true);
      await press;
      expect(await door.common!(false, lent)).toBe(true);
      const state = createSim(lent, 5, 'computer', buildModules()).state;
      await boot.begin(lent.level, state);
      await settle();
      boot.pictured();
      expect(boot.renewing()).toBe(false);
      expect(door.missing(lent.level)).toEqual([]);
      expect(frameInfo('fx-mire/fen')).toBeNull();
      expect(mirePool().length).toBeGreaterThan(0);
      const step = (tick: number) => boot.tend({ ...state, clock: { ...state.clock, tick } }, false);
      step(ticksOf(2));
      release();
      await settle();
      step(ticksOf(2) + 1);
      step(ticksOf(2) + 2);
      expect(loaded.filter(src => src.startsWith(file))).toHaveLength(1);
      expect(uploads.filter(src => src.startsWith(file))).toHaveLength(1);
      expect(mirePool()).toContain('fx-mire/pool');
      expect(frameInfo('fx-mire/fen')).not.toBeNull();
      expect(frameInfo('fx-snare/open')).toBeNull();
      expect(frameInfo(earned)).toBeNull();
    } finally { release(); leave('la3'); }
  });

  it('drops a superseded Mire request without uploading or retrying it on the replacement ride', async () => {
    const common = commonPack();
    page(common);
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    const uploads: string[] = [];
    boot.card(sheet => { uploads.push(fileOf(sheet)); }, true);
    const played = { ...firstRideStart(), firstRun: false };
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-mire')!.file;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    beforeSheet = async src => { if (src.startsWith(file)) await gate; };
    try {
      expect(await boot.ask(level, undefined, false, { ...played, poolUnlocks: ['plague_mire'] })).toBe(true);
      expect(await boot.ask(level, undefined, false, played)).toBe(true);
      const state = { ...start, meta: { ...start.meta, start: played } };
      await boot.begin(level, state);
      release();
      await settle();
      boot.pictured();
      boot.tend({ ...state, clock: { ...state.clock, tick: ticksOf(12) } }, false);
      await settle();
      expect(frameInfo('fx-mire/pool')).toBeNull();
      expect(loaded.filter(src => src.startsWith(file))).toHaveLength(1);
      expect(uploads.filter(src => src.startsWith(file))).toHaveLength(0);
    } finally { release(); }
  });

  it('keeps an unknown Mire group mandatory when its weapon list is absent', async () => {
    const common = commonPack();
    const group = common.groups!['fx-mire']!;
    page({ ...common, groups: { ...common.groups, 'fx-mire': { ...group, weapons: [] } } } as PackJson);
    const door = install(BASE, [SHARED, PACK]);
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-mire')!.file;
    beforeSheet = async src => { if (src.startsWith(file)) throw Error('offline'); };
    expect(await door.enter(level, undefined, null, false, { ...firstRideStart(), firstRun: false })).toBe(false);
    expect(door.missing(level)).toEqual([SHARED]);
  });

  it('changes the required mount when a cancelled Destrier press is replaced', async () => {
    page(commonPack());
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    const played = { ...firstRideStart(), firstRun: false };
    const mounted = { ...played, loadout: { ...played.loadout, mount: 'mount_aurochs' } };
    const first = boot.ask(level, undefined, false, played);
    const second = boot.ask(level, undefined, false, mounted);
    const same = boot.ask(level, undefined, false, structuredClone(mounted));
    expect(await Promise.all([first, second, same])).toEqual([false, true, true]);
    expect(frameInfo(earned)).not.toBeNull();
    expect([...asked, ...loaded].filter(src => src.startsWith(mountsFile))).toHaveLength(1);
    expect(frameInfo('fx-mire/pool')).toBeNull();
  });

  it('keeps the opening Boar Raider painted when the network is down at context restore', async () => {
    page(commonPack());
    vi.stubEnv('LOCAL_PLAY', 'true');
    vi.stubGlobal('location', { hostname: 'play.example' });
    try {
      const door = install(BASE, [SHARED, PACK]);
      expect(await door.enter(level, undefined, null, true)).toBe(true);
      const file = filesOf(early)[0]!;
      const sheet = door.sheets(level).find(s => fileOf(s) === file)!;
      const source = (sheet as unknown as Sheet).source;
      const group = early[0]!;
      const item = Object.assign(blankItem(), lookOf(group), { kind: 'enemy' as const, size: 1 });
      const paint = () => {
        const pictures: string[] = [];
        layItem(item, { now: 1, add() {}, picture(key) { if (key.startsWith(group + '/')) pictures.push(key); } });
        return pictures;
      };
      const before = paint();
      expect(before.length).toBeGreaterThan(0);
      door.carded(sheet);
      expect(source.resource?.of).toBe('blank');
      const offline = vi.fn(async () => new Response(null, { status: 503 }));
      vi.stubGlobal('fetch', offline);
      const restored = await door.again();
      expect(paint()).toEqual(before);
      expect(restored).toBe(true);
      expect(source.resource?.of).toBe(file);
      expect(offline).not.toHaveBeenCalled();
      expect(asked.filter(url => url === file)).toHaveLength(1);
    } finally { vi.unstubAllEnvs(); }
  });

  it('restores the cold knight and seated carry offline from their original downloads', async () => {
    const common = commonPack();
    page(common);
    vi.stubEnv('LOCAL_PLAY', 'true');
    vi.stubGlobal('location', { hostname: 'play.example' });
    try {
      const door = install(BASE, [SHARED, PACK]);
      expect(await door.enter(level, undefined, null, true)).toBe(true);
      const bodies = ['rider/knight', 'rider/knight-greatsword'].map(key => {
        const file = BASE + 'common/' + common.sheets[common.frames[key]!.sheet]!.file;
        const sheet = door.sheets(level).find(s => fileOf(s) === file)!;
        const source = (sheet as unknown as Sheet).source;
        expect(source.resource?.of).toBe(file);
        door.carded(sheet);
        expect(source.resource?.of).toBe('blank');
        return { file, source };
      });
      const offline = vi.fn(async () => new Response(null, { status: 503 }));
      vi.stubGlobal('fetch', offline);
      expect(await door.again()).toBe(true);
      expect(offline).not.toHaveBeenCalled();
      for (const { file, source } of bodies) {
        expect(source.resource?.of).toBe(file);
        expect([...asked, ...loaded].filter(src => src.startsWith(file))).toHaveLength(1);
      }
    } finally { vi.unstubAllEnvs(); }
  });

  it('keeps the earned boar on the return from Blackwood while its uploaded sheet is lost', async () => {
    const common = commonPack();
    page(common);
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ drawImage() {} }) }) });
    const door = install(BASE, [SHARED, PACK, 'la2']);
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    const start = firstRideStart();
    const mounted = { ...start, firstRun: false, loadout: { ...start.loadout, mount: 'mount_giant_boar' } };
    const sim = createSim(mounted, 1, 'computer', buildModules());
    const item = asWorldItem(new SceneModel().list(sim.state, 1).find(isKnight)!);
    const draw = () => {
      const body: unknown[][] = [];
      riderPainter(frameInfo)(item, { now: 0, add() {}, picture(key, x, y, w, h, _rot, _tint, _alpha, ax, ay) {
        if (key.startsWith('ride-') || key.startsWith('mount-destrier/horse-')) body.push([key, x, y, w, h, ax, ay]);
      } });
      return body;
    };
    expect(await boot.ask(level, undefined, false, mounted)).toBe(true);
    const original = draw();
    const key = String(original[0]?.[0]);
    expect(key).toMatch(/^ride-mount_giant_boar\//);
    const sheet = door.sheets(level).find(s => fileOf(s) === mountsFile)!;
    door.carded(sheet);
    page(common, JSON.parse(readFileSync(join(ROOT, 'public/assets/la2/pack.json'), 'utf8')));
    try {
      expect(await boot.ask('LA2.1', undefined, false, { ...mounted, level: 'LA2.1' })).toBe(true);
      vi.stubGlobal('createImageBitmap', async () => { throw Error('lost mount sheet'); });
      expect(await door.again()).toBe(false);
      page(common);
      expect(await boot.ask(level, undefined, false, mounted)).toBe(true);
      expect(frameInfo(key)).toBeNull();
      expect(draw()).toEqual(original);
      expect(mountedSource(key)?.canvas.width).toBe(common.frames[key]!.w);
    } finally { leave('la2'); }
  });

  it.each(['success', 'failure', 'before retry'])('Back detaches a stalled Giant Boar decode without losing its download: %s', async outcome => {
    page(commonPack());
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    const played = { ...firstRideStart(), firstRun: false };
    const mounted = { ...played, loadout: { ...played.loadout, mount: 'mount_giant_boar' } };
    const key = 'ride-mount_giant_boar/gallop-1';
    const decode = globalThis.createImageBitmap;
    const close = vi.fn();
    let release!: () => void, attempts = 0;
    const stalled = new Promise<void>(resolve => { release = resolve; });
    vi.stubGlobal('createImageBitmap', async (from: Blob & { of?: string }) => {
      if (from.of !== mountsFile || ++attempts !== 1) return decode(from);
      await stalled;
      if (outcome === 'failure') throw new DOMException('stale mount', 'InvalidStateError');
      return { of: mountsFile, close };
    });
    try {
      const abandoned = boot.ask(level, undefined, false, mounted);
      await settle();
      expect(attempts).toBe(1);
      expect(frameInfo(key)).toBeNull();
      boot.cancelPending(level);
      if (outcome === 'before retry') {
        release();
        await settle();
        expect(frameInfo(key)).toBeNull();
      }
      const retry = boot.ask(level, undefined, false, mounted);
      await settle();
      expect(await Promise.race([retry, 'blocked'])).toBe(true);
      expect(attempts).toBe(2);
      const current = frame(key);
      expect(current).not.toBeNull();
      expect(frameInfo(key)).not.toBeNull();
      release();
      expect(await abandoned).toBe(false);
      expect(close).toHaveBeenCalledTimes(outcome === 'failure' ? 0 : 1);
      expect(frame(key)).toBe(current);
      expect([...asked, ...loaded].filter(src => src.startsWith(mountsFile))).toHaveLength(1);
      expect(door.missing(level)).toEqual([]);
      expect(door.faults()).toEqual([]);
    } finally { release(); }
  });

  it('restores a cold earned Giant Boar offline from its single ride download', async () => {
    page(commonPack());
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    const played = { ...firstRideStart(), firstRun: false };
    const mounted = { ...played, loadout: { ...played.loadout, mount: 'mount_giant_boar' } };
    expect(await boot.ask(level, undefined, false, mounted)).toBe(true);
    expect(frameInfo('ride-mount_giant_boar/gallop-1')).not.toBeNull();
    const sheet = door.sheets(level).find(s => fileOf(s) === mountsFile)!;
    const source = (sheet as unknown as Sheet).source;
    // The Pixi double, unlike the kept-byte decoder, supplies no bitmap.
    source.resource ??= { of: mountsFile, close: () => {} };
    source.update ??= () => {};
    door.carded(sheet);
    expect(source.resource.of).toBe('blank');
    const offline = vi.fn(async () => new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', offline);
    expect(await door.again()).toBe(true);
    expect(offline).not.toHaveBeenCalled();
    expect(source.resource?.of).toBe(mountsFile);
    expect(decoded.filter(src => src === mountsFile)).toHaveLength(2);
    expect([...asked, ...loaded].filter(src => src.startsWith(mountsFile))).toHaveLength(1);
  });

  it('retries a failed full-preload snare after cancelling Title and paints the armed trap', async () => {
    const common = commonPack();
    page(common);
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-snare')!.file;
    beforeSheet = async src => { if (src.startsWith(file)) throw new Error('offline'); };
    await door.common!();
    // The short launch is abandoned before begin; the replacement ride
    // can have Iron Snares in its pool despite using the same land.
    expect(await boot.ask(level, undefined, true)).toBe(true);
    expect(frameInfo('fx-snare/open')).toBeNull();
    expect(await boot.ask(level)).toBe(false);
    beforeSheet = undefined;
    expect(await boot.ask(level)).toBe(true);
    const drawn: string[] = [];
    const trap = Object.assign(blankItem(), { kind: 'shape' as const, look: 'iron_snares', shape: 'circle', state: 'armed', size: 1 });
    layItem(trap, { add: () => {}, picture: key => { drawn.push(key); } });
    expect(drawn).toContain('fx-snare/open');
  });

  it('requires earned mounts on an import during Title preload and refuses on repeated failure', async () => {
    page(commonPack());
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    boot.common(true);
    beforeSheet = async src => { if (src.startsWith(mountsFile)) throw new Error('offline'); };
    expect(await boot.ask(level)).toBe(false);
    expect(loaded.filter(f => f.startsWith(mountsFile)), door.faults().join('; ')).toHaveLength(2);
    expect(door.missing?.(level)).toContain(SHARED);
    beforeSheet = undefined;
    expect(await boot.ask(level)).toBe(true);
    expect(frameInfo(earned)).not.toBeNull();
    expect(door.missing?.(level)).toEqual([]);
  });

  async function heldCaptain() {
    page();
    const door = install(BASE, [SHARED, PACK]);
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    beforeSheet = async src => { if (src === filesOf([captain])[0]) await gate; };
    return { door, requests: loaded, release };
  }

  it('keeps a repacked courtyard sheet in the base if it shares even one arena frame', () => {
    const mixed = { ...json, frames: { ...json.frames, 'walls-la1/ring_gate_barred': { ...json.frames['walls-la1/ring_gate_barred']!, sheet: courtyard } } };
    expect(openingKeep(mixed)).toBe(mixed);
  });

  it('restores required courtyard geometry on Keep reuse and refuses a missing wall until retry', async () => {
    const perimeter = Object.keys(json.frames).filter(key => key.startsWith('walls-la1/run_'));
    expect(perimeter).toContain('walls-la1/run_left_0');
    expect(new Set(perimeter.map(key => json.frames[key]!.sheet))).toEqual(new Set([courtyard]));
    page();
    const door = install(BASE, [SHARED, PACK]);
    expect(await door.enter(level, undefined, null, true)).toBe(true);
    expect(loaded).not.toContain(wallFile);
    expect(frameInfo(run)).toBeNull();
    expect(frameInfo('walls-la1/run_left_0')).toBeNull();
    expect(frameInfo('walls-la1/ring_gate_barred')).not.toBeNull();
    expect(frameInfo('floor-la1/base')).not.toBeNull();
    beforeSheet = async src => { if (src === wallFile) throw Error('wall offline'); };
    expect(await door.enter('LA1.3')).toBe(false);
    expect(door.missing?.('LA1.3')).toContain(PACK);
    expect(frameInfo(run)).toBeNull();
    beforeSheet = undefined;
    expect(await door.enter('LA1.3')).toBe(true);
    expect(door.missing?.('LA1.3')).toEqual([]);
    expect(frameInfo(run)).not.toBeNull();
    expect(frameInfo('walls-la1/run_left_0')).not.toBeNull();
    expect(sheetsOf(door.sheets('LA1.3'))).toContain(wallFile);
    expect(await door.enter('LA1.3')).toBe(true);
    expect(loaded.filter(url => url === wallFile)).toHaveLength(2);
  });

  it('warms and blocks on only base + ordinary foes; begin does not rejoin the delayed Captain', async () => {
    const { door, requests, release } = await heldCaptain();
    const boot = new WorldBoot(() => door);
    boot.card(() => {}, true);
    door.warm?.(level);
    await settle();
    expect(asked.filter(f => f.endsWith('.webp')).sort()).toEqual(first);
    const press = boot.ask(level, undefined, true);
    await settle();
    expect(sheetsOf(door.sheets(level))).toEqual(first);
    expect(requests.filter(f => f.includes('/la1/') && !first.includes(f))).toEqual([]);
    expect(await press).toBe(true);
    await boot.begin(level, start);
    await settle();
    boot.pictured();
    expect(boot.renewing()).toBe(false);
    expect(draw([lookOf(captain)])).toEqual([false]);
    boot.tend(start, false);
    expect(requests).not.toContain(filesOf([captain])[0]);
    boot.tend({ ...start, clock: { ...start.clock, tick: 1 } }, false);
    expect(requests.filter(f => f.includes('/la1/') && !first.includes(f))).toEqual(filesOf([hound]));
    await settle();
    expect(sheetsOf(door.tend!(level, start))).toEqual(filesOf([hound]));
    expect(requests).toContain(filesOf([captain])[0]);
    release();
    await settle();
    expect(draw([lookOf(captain), lookOf(giant), lookOf(ogre)])).toEqual([true, true, true]);
    expect(requests.filter(f => f === filesOf([captain])[0])).toHaveLength(1);
    expect(sheetsOf(door.tend!(level, start))).toEqual(filesOf([captain]));
  });

  it('restores the flail on a returning ride after an offline first pick', async () => {
    const common = commonPack();
    page(common);
    const door = install(BASE, [SHARED, PACK]);
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-flail')!.file;
    beforeSheet = async src => { if (src.startsWith(file)) throw new Error('offline'); };
    const sim = createSim({ ...firstRideStart(), firstRun: false }, 5, 'computer', buildModules());
    const { state, ctx, modules } = sim;
    expect(await door.enter(level, undefined, null)).toBe(true);
    expect(await door.enter(level, undefined, state)).toBe(true);
    const scene = new SceneModel();
    const uploads: string[] = [];
    const step = (position?: number) => {
      const { events } = sim.step(position === undefined ? [] : [{ type: 'pick', position }]);
      scene.tick(state, events);
      uploads.push(...door.tend!(level, state).map(fileOf));
      return events;
    };
    step();
    await settle();
    state.xp.handQueue.push({ level: state.xp.level, cost: modules.cards.xpForNextLevel(state, ctx) });
    modules.cards.openHand(state, ctx);
    const hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw Error('expected a hand');
    const pick = hand.cards.findIndex(c => c.item === 'spiked_flail' && c.isNew);
    expect(pick).toBeGreaterThanOrEqual(0);
    for (let i = 0; i < ctx.ticks(5) && state.run.gateTick < hand.inputFrom; i++) step();
    step(pick);
    expect(frameInfo('fx-flail/ball')).toBeNull();
    beforeSheet = undefined;
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: 1.6, y: 0 }, hpMult: 1, hp: 500, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = ctx.ticks(6);
    let hits = 0;
    const frames: string[] = [];
    for (let i = 0; i < ctx.ticks(5); i++) {
      const events = step();
      if (i % ctx.ticks(1) === 0) await settle();
      if (!events.some(e => e.type === 'enemyHit' && e.weapon === 'spiked_flail' && e.id === foe.id && !e.kind)) continue;
      hits++;
      const head = scene.list(state, 1).find(item => item.look === 'spiked_flail' && item.state === 'live')!;
      layItem(head, { now: state.clock.tick, add: () => {}, picture: key => { frames.push(key); } });
      if (frames.includes('fx-flail/ball')) break;
    }
    expect(hits).toBeGreaterThan(0);
    expect(frames).toContain('fx-flail/ball');
    expect(frames).toContain('fx-flail/chain');
    expect(uploads.filter(src => src.startsWith(file))).toHaveLength(1);
  });

  it('recovers the first flail orbit after an offline preload and live miss', async () => {
    const common = commonPack();
    page(common);
    const door = install(BASE, [SHARED, PACK]);
    expect(poolOf(start)).toContain('spiked_flail');
    const file = BASE + 'common/' + common.sheets.find(s => s.group === 'fx-flail')!.file;
    let attempts = 0;
    beforeSheet = async src => {
      if (src.startsWith(file) && ++attempts <= 2) throw new Error('offline');
    };
    expect(await door.enter(level, undefined, null, true)).toBe(true);
    expect(await door.enter(level, undefined, start)).toBe(true);
    expect(attempts).toBe(1);
    const step = (tick: number) => door.tend!(level, { ...start, clock: { ...start.clock, tick } });
    step(1);
    await settle();
    expect(attempts).toBe(2);
    step(1 + ticksOf(2));
    await settle();
    const frames: string[] = [];
    const orbit = Object.assign(blankItem(), { kind: 'shape' as const, look: 'spiked_flail', shape: 'circle', size: 1, x: 4 });
    layItem(orbit, { add: () => {}, picture: key => { frames.push(key); } });
    expect(frames).toContain('fx-flail/ball');
    expect(frames).toContain('fx-flail/chain');
  });

  it('recovers two failed loads off screen and paints the first director-spawned Captain on first sight', async () => {
    page();
    const door = install(BASE, [SHARED, PACK]);
    const bed = makeBed();
    let attempts = 0;
    beforeSheet = async src => {
      if (src.startsWith(filesOf([captain])[0]!) && ++attempts <= 2) throw new Error('offline');
    };
    await door.enter(level, undefined, null, true);
    await door.enter(level, undefined, bed.state);
    const tend = (state: State) => { door.tend!(level, state); };
    bed.steps(1, tend);
    await settle();
    expect(attempts).toBe(2);
    bed.toWave(4, tend);
    await settle();
    expect(attempts).toBe(3);
    bed.toWave(91, tend);
    const arrived = bed.events.find(e => e.type === 'eliteArrived');
    expect(arrived?.body).toBe(lookOf(captain).look);
    const frames: string[] = [];
    const item = Object.assign(blankItem(), lookOf(captain), { kind: 'enemy' as const, size: 1 });
    layItem(item, { now: bed.state.clock.tick, add: () => {}, picture: key => { frames.push(key); } });
    expect(frames.some(key => key.startsWith(captain + '/'))).toBe(true);
    expect(attempts).toBe(3);
  });

  it('retries before use, exposes a visible offline body, then restores the actual painter and GPU sheet', async () => {
    page();
    const door = install(BASE, [SHARED, PACK]);
    const file = filesOf([captain])[0]!;
    let attempts = 0;
    beforeSheet = async src => {
      if (src.startsWith(file) && ++attempts <= 3) throw new Error('offline');
    };
    await door.enter(level, undefined, null, true);
    door.tend!(level, { ...start, clock: { ...start.clock, tick: 1 } });
    await settle();
    expect(attempts).toBe(2);
    const shapes: string[] = [];
    const item = Object.assign(blankItem(), lookOf(captain), { kind: 'enemy' as const, size: 1 });
    layItem(item, { add: (shape, _x, _y, w, h, _r, _c, a) => { if (a && w && h) shapes.push(shape); }, picture: () => {} });
    expect(shapes.length).toBeGreaterThan(1);
    await settle();
    expect(attempts).toBe(3);
    // A failed first sight used to need another 4096 sightings. One
    // later live tick must suffice even if the Captain went off screen.
    const later = { ...start, clock: { ...start.clock, tick: 1 + ticksOf(4) } };
    door.tend!(level, later);
    door.tend!(level, later);
    await settle();
    expect(attempts).toBe(4);
    expect(draw([lookOf(captain)])).toEqual([true]);
    const sheet = door.sheets(level).find(s => fileOf(s).startsWith(file))!;
    const source = (sheet as unknown as Sheet).source;
    source.resource = { of: file, close: () => {} };
    source.update = vi.fn();
    door.carded(sheet);
    await expect(door.again()).resolves.toBe(true);
    expect(source.update).toHaveBeenCalledOnce();
    expect(source.resource.of).toBe(file);
  });

  it('keeps Ogre Knights visible through a failed Resume and restores the same art without another pause', async () => {
    page();
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    const second = 'LA1.2';
    const group = 'body-la1-ogre-knight';
    const file = filesOf([group])[0]!;
    const key = framesOfGroup(json, group)[0]!;
    const rider = { ...start, clock: { ...start.clock, tick: 370 } };
    const sent: string[] = [];
    boot.card(sheet => { sent.push(fileOf(sheet)); }, true);
    expect(await boot.ask(second)).toBe(true);
    const sheet = door.sheets(second).find(s => fileOf(s) === file)!;
    const source = (sheet as unknown as Sheet).source;
    source.resource = { of: file, close: () => {} };
    source.update = vi.fn();
    await boot.begin(second);
    const texture = frame(key);
    expect(texture).not.toBeNull();
    const item = Object.assign(blankItem(), lookOf(group), { kind: 'enemy' as const, size: 1 });
    const paint = () => {
      const pictures: string[] = [];
      const shapes: string[] = [];
      layItem(item, {
        now: rider.clock.tick,
        add: (shape, _x, _y, w, h, _r, _c, a) => { if (a && w && h) shapes.push(shape); },
        picture: name => { if (name.startsWith(group + '/')) pictures.push(name); },
      });
      return { pictures, shapes };
    };
    expect(paint().pictures.length).toBeGreaterThan(0);
    const online = globalThis.fetch;
    const failure = vi.fn(async () => ({ ok: false, status: 503 }));
    vi.stubGlobal('fetch', failure);
    boot.lost();
    expect(await boot.back()).toBe(true);
    await boot.retryMissingSheets();
    expect(failure).toHaveBeenCalledTimes(3);
    expect(frameInfo(key)).toBeNull();
    expect(frame(key)).toBeNull();
    expect(paint().shapes.length).toBeGreaterThan(1);
    expect(paint().pictures).toEqual([]);
    const count = loaded.length;
    vi.stubGlobal('fetch', online);
    sent.length = asked.length = 0;
    boot.tend(rider, false);
    rider.clock.tick += ticksOf(1);
    boot.tend(rider, false);
    await settle();
    expect(loaded).toHaveLength(count);
    expect(asked).toEqual([file]);
    expect(sent).toEqual([file]);
    expect(frameInfo(key)).not.toBeNull();
    expect(frame(key)).toBe(texture);
    expect(paint().pictures.length).toBeGreaterThan(0);
    expect(source.update).toHaveBeenCalledOnce();
  });

  it('releases Resume after a silent context restore and retries the same GPU sheet on return', async () => {
    page();
    const door = install(BASE, [SHARED, PACK]);
    const boot = new WorldBoot(() => door);
    const sent: string[] = [];
    const file = filesOf([captain])[0]!;
    boot.card(sheet => {
      if (fileOf(sheet) === file) sent.push((sheet as unknown as Sheet).source.resource!.of);
    }, true);
    expect(await boot.ask(level)).toBe(true);
    const sheet = door.sheets(level).find(s => fileOf(s) === file)!;
    const source = (sheet as unknown as Sheet).source;
    const close = vi.fn();
    source.resource = { of: file, close };
    source.update = vi.fn();
    await boot.begin(level);
    expect(close).toHaveBeenCalledOnce();
    const online = globalThis.fetch;
    const stalled = vi.fn((_url: string, _options?: RequestInit) => new Promise<Response>(() => {}));
    vi.stubGlobal('fetch', stalled);
    vi.useFakeTimers();
    try {
      boot.lost();
      const restored = boot.back();
      await vi.advanceTimersByTimeAsync(1);
      expect(stalled.mock.calls[0]?.[0]).toBe(file);
      expect(boot.returning()).toBe(true);
      await vi.advanceTimersByTimeAsync(30_000);
      expect(boot.returning()).toBe(false);
      expect(await restored).toBe(true);
      expect(stalled).toHaveBeenCalledOnce();
      expect(stalled.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
      expect(source.update).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
      vi.stubGlobal('fetch', online);
    }
    boot.lost();
    expect(await boot.back()).toBe(true);
    expect(source.update).toHaveBeenCalledOnce();
    expect(sent.at(-1)).toBe(file);
    expect(door.sheets(level)).toContain(sheet);
  });

  it('does not shorten a normal resume press or a repeated ride', async () => {
    const { door, requests, release } = await heldCaptain();
    let answered = false;
    const press = door.enter(level, undefined, null).then(() => { answered = true; });
    await settle();
    expect(answered).toBe(false);
    expect(requests).toContain(filesOf([ogre])[0]);
    release();
    await press;
    await door.enter(level, undefined, start);
    expect(requests.filter(f => f === filesOf([captain])[0])).toHaveLength(1);
    expect(draw([lookOf(captain), lookOf(ogre)])).toEqual([true, true]);
    expect(requests).not.toContain(wallFile);
    expect(frameInfo('walls-la1/ring_gate_barred')).not.toBeNull();
    expect(await door.enter('LA1.3')).toBe(true);
    expect(frameInfo(run)).not.toBeNull();
  });

  it('joins the full load for a jump, and leaves no Captain behind on leaving the land', async () => {
    const { door, release } = await heldCaptain();
    await door.enter(level, undefined, null, true);
    let answered = false;
    const jump = door.enter(level, undefined, stateOf(ride([0]))).then(() => { answered = true; });
    await settle();
    expect(answered).toBe(false);
    expect(draw([lookOf(ogre)])).toEqual([true]);
    door.leave(level);
    release();
    await jump;
    expect(draw([lookOf(captain), lookOf(ogre)])).toEqual([false, false]);
  });
});
/** A sheet's file: the engine's loader's double names it; a sheet decoded from bytes carries the loader's own label (its unpacked picture may be let go: `carded`). */
const fileOf = (sheet: unknown): string => { const s = (sheet as Sheet).source; return s.of ?? s.label ?? ''; };
const sheetsOf = (list: readonly unknown[]): string[] => list.map(fileOf).filter((f) => f.includes(`/${PACK}/`)).sort();
const onCard = (door: WorldDoor): string[] => sheetsOf(door.sheets(LEVEL));
const holds = (list: readonly string[], files: readonly string[]): boolean => files.every((f) => list.includes(f));
const holdsNone = (list: readonly string[], files: readonly string[]): boolean => files.every((f) => !list.includes(f));

/** A ride's state as the door reads it: the fights that are over, the fight that stands, the wave clock, the screen that stands. */
interface Ride { fightsDone: number[]; boss: { fight: number } | null; clock: { wave: number }; run: { overlay: string | null; pause: string | null } }
const ride = (over: number[] = []): Ride => ({ fightsDone: over, boss: null, clock: { wave: 0 }, run: { overlay: null, pause: null } });
const stateOf = (r: Ride): State => r as unknown as State;
const BEFORE_LAST = Array.from({ length: plan?.last ?? 0 }, (_, i) => i);
/** The scene's picture: it asks for the looks of the bodies it draws. */
const draw = (bodies: readonly { look: string; form: string }[] = []): boolean[] => bodies.map((b) => lookFor('enemy', b.look, b.form) !== null);
/**
 * One picture of the page: the call, the sending of what it gives back, the scene's drawing. `rest` is the
 * page's word that the standing screen stands at rest (a hand whose input has opened, the Treasure show past
 * its reveal, a prompt): where a test does not say it, a screen that stands rests.
 */
function picture(door: WorldDoor, r: Ride, bodies: readonly { look: string; form: string }[] = [], rest: boolean = r.run.overlay !== null): { sent: string[]; drawn: boolean[] } {
  const due = door.tend!(LEVEL, stateOf(r), rest);
  for (const sheet of due) door.carded(sheet);
  return { sent: sheetsOf(due), drawn: draw(bodies) };
}
/** The level entered: by the played game with a ride's state, or with null at the press; `WHOLE`, as the driven drive enters it, with no third thing. */
const WHOLE = 'whole';
// These cases start after WorldBoot's initial upload. Only sheets arriving
// after that handoff (not the ready rescue and command art) are due to tend.
async function sendReady(door: WorldDoor): Promise<void> {
  await settle();
  for (const sheet of door.sheets(LEVEL)) door.carded(sheet);
}
async function begun(r: Ride | null | typeof WHOLE = null): Promise<WorldDoor> {
  page();
  const door = install(BASE, [SHARED, PACK]);
  await expect(r === WHOLE ? door.enter(LEVEL) : door.enter(LEVEL, undefined, r === null ? null : stateOf(r))).resolves.toBe(true);
  await sendReady(door);
  return door;
}
/** A ride brought through the turn under a standing screen: the Ogre dead and drawn out, a hand up, the lord's sheets sent. */
async function turned(): Promise<{ door: WorldDoor; r: Ride }> {
  const door = await begun();
  const r = ride(BEFORE_LAST);
  r.run.overlay = 'hand';
  picture(door, r);
  picture(door, r);
  await settle();
  expect(picture(door, r).sent).toEqual(LATE);
  r.run.overlay = null;
  return { door, r };
}

describe('Keep bosses during partial graphics recovery', () => {
  const vane = 'body-la1-castellan-vane';
  const first = 'first-la1/' + vane + '/';
  const chief = 'body-la1-skull-banner-warchief';

  // Evict only the sheets carrying the named frames. The mock engine, like
  // the real one, keeps their textures alive across a failed re-download.
  async function interrupted(...keys: string[]): Promise<WorldDoor> {
    const door = await begun(WHOLE);
    for (const name of keys) {
      const file = BASE + PACK + '/' + json.sheets[json.frames[name]!.sheet]!.file;
      const sheet = door.sheets(LEVEL).find(s => fileOf(s) === file)!;
      const source = (sheet as unknown as Sheet).source;
      source.resource = { of: file, close: () => {} };
      source.update = vi.fn();
      door.carded(sheet);
    }
    const online = globalThis.fetch;
    vi.stubGlobal('fetch', async () => Response.error());
    expect(await door.again()).toBe(false);
    vi.stubGlobal('fetch', online);
    for (const key of keys) expect(frameInfo(key)).toBeNull();
    return door;
  }

  function pose(phase: number, state = '', card = '', deadAt?: number): string[] {
    const item = Object.assign(blankItem(), LORD, { kind: 'enemy' as const, size: 1, picture: phase,
      state, card, stateSince: 0, until: 100, deadAt });
    const keys: string[] = [];
    layItem(item, { now: 99, add: () => {}, picture: name => {
      if (name.startsWith(vane + '/')) keys.push(name.slice(vane.length + 1));
      if (name.startsWith(first)) keys.push(name);
    } });
    return keys;
  }

  it('retains the first two phases and the last visible V5 wind-up, then returns to the full tell', async () => {
    const door = await interrupted(vane + '/p3-v5-tell-4');
    expect(pose(1, 'tell', 'V1')).toEqual(['p1-v1-tell-4', 'edge-p1-v1-tell-4']);
    expect(pose(2, 'tell', 'V3')).toEqual(['p2-v3-tell-4', 'edge-p2-v3-tell-4']);
    expect(pose(3, 'tell', 'V5')).toEqual(['p3-v5-tell-2', 'edge-p3-v5-tell-2']);
    expect(await door.again(() => {})).toBe(true);
    expect(pose(3, 'tell', 'V5')).toEqual(['p3-v5-tell-4', 'edge-p3-v5-tell-4']);
  });

  it('keeps Vane in his entry costume and shows the fallen cut until the native death returns', async () => {
    const door = await interrupted(vane + '/p1-guard-1');
    expect(pose(1, 'entry')).toEqual([first + 'p1-guard-1']);
    expect(pose(2, 'rest')).toEqual([first + 'p2-guard-1']);
    expect(pose(3, 'rest')).toEqual(['p3-rest-1', 'edge-p3-rest-1']);
    expect(pose(3, 'dying')).toEqual([first + 'death-6']);
    expect(pose(3, '', '', 99)).toEqual([first + 'death-6']);
    expect(await door.again(() => {})).toBe(true);
    expect(pose(1, 'entry')).toEqual(['entry-1', 'edge-entry-1']);
    expect(pose(3, '', '', 99)).toEqual(['death-6', 'edge-death-6']);
  });

  it('uses the matching Vane strike and phase guard while retaining the Warchief body', async () => {
    await interrupted(vane + '/p2-v3-strike-1', chief + '/roar-tell-3');
    expect(pose(2, 'strike', 'V3')).toEqual([first + 'p2-v3-strike-1']);
    expect(pose(3, 'rest')).toEqual([first + 'p3-guard-1']);
    expect(pose(3, '', '', 99)).toEqual(['death-6', 'edge-death-6']);
    expect(draw([lookOf(chief)])).toEqual([true]);
  });

  it('keeps the resident warning, strike and death when both native guard sheets fail', async () => {
    const door = await interrupted(vane + '/p1-guard-1', vane + '/p3-guard-1', chief + '/rest-1');
    expect(draw([LORD, lookOf(chief)])).toEqual([true, true]);
    expect(pose(3, 'tell', 'V5')).toEqual([first + 'p3-v5-tell-3']);
    expect(pose(3, 'strike', 'V5')).toEqual([first + 'p3-v5-strike-1']);
    expect(pose(3, 'dying')).toEqual([first + 'death-6']);
    expect(await door.again(() => {})).toBe(true);
    expect(pose(3, 'tell', 'V5')).toEqual(['p3-v5-tell-4', 'edge-p3-v5-tell-4']);
    expect(draw([LORD, lookOf(chief)])).toEqual([true, true]);
  });
});

describe('the stages of a level, read from the made data and the pack as it is committed', () => {
  it('stages LA1.10 alone: the two middle fights\' groups early, the lord\'s group late, the lord\'s hour and his warning by name', () => {
    expect(STAGED).toEqual([LEVEL]);
    expect(plan).not.toBeNull();
    const land = levels.find((l) => l.code === 'LA1')!;
    const fights = land.levels.find((l) => l.level === 10)!.fights!;
    expect(plan.last).toBe(fights.length - 1);
    expect(fights[plan.last]!.lord).toBe(true);
    expect(plan.atS).toBe(fights[plan.last]!.at_s);
    expect(plan.leadS).toBe(settingNumber('lord_entry_warning_s'));
    expect([...plan.early].sort()).toEqual(['body-la1-siege-breaker-ogre', 'body-la1-skull-banner-warchief', 'body-la1-warchief-standard']);
    expect(plan.late).toEqual(['body-la1-castellan-vane']);
    // both lists are of the level's own list, and the two never meet
    const whole = groupsOf(json, LEVEL)!;
    expect(holds(whole, [...plan.early, ...plan.late])).toBe(true);
    expect(plan.early.some((g) => plan.late.includes(g))).toBe(false);
  });

  it('(f) stages no other level of the game: every land, every level', () => {
    let rows = 0;
    for (const l of levels) {
      if (!l.code) continue;
      for (const row of l.levels) {
        const id = `${l.code}.${row.level}`;
        if (id === LEVEL) continue;
        expect(stagesOf(json, id), id).toBeNull();
        rows += 1;
      }
    }
    expect(rows).toBeGreaterThan(0);
  });

  it('reads the same stages with the bodies the scene says the level can show, as the door is handed them', () => {
    expect(stagesOf(json, LEVEL, shown(LEVEL))).toEqual(plan);
    for (const l of levels) for (const row of l.code ? l.levels : []) if (`${l.code}.${row.level}` !== LEVEL) expect(stagesOf(json, `${l.code}.${row.level}`, shown(`${l.code}.${row.level}`))).toBeNull();
  });

  it('writes the stages\' sums as the tool gives them: pipeline/art/STAGES.tsv is today\'s, and LEVELS.tsv says the level whole', () => {
    const table = stagesTableOf([json], levels, groupsOf, stagesOf, shown);
    expect(readFileSync(join(ROOT, STAGES_FILE), 'utf8'), 'Run: node pipeline/art/dev/levels.mjs --write').toBe(table.text);
    expect(table.rows.map((r) => `${r.level} ${r.stage}`)).toEqual([`${LEVEL} 1`, `${LEVEL} 2`]);
    const whole = Number(readFileSync(join(ROOT, LEVELS_FILE), 'utf8').split('\n').find((l) => l.startsWith(`${LEVEL}\t`))!.split('\t')[1]);
    const memory = (groups: readonly string[]): number => groups.reduce((n, g) => n + json.groups![g]!.memoryBytes, 0);
    const [first, second] = table.rows;
    // each stage is the level whole less the groups that are away, and lighter than it
    expect(first!.whole).toBe(whole);
    expect(first!.bytes).toBe(whole - memory(plan.late));
    expect(second!.bytes).toBe(whole - memory(plan.early));
    expect(first!.away).toEqual([...plan.late].sort());
    expect(second!.away).toEqual([...plan.early].sort());
    // the bytes kept packed: the files of every staged group, as the pack's list names them
    expect(first!.kept).toBe([...plan.early, ...plan.late].reduce((n, g) => n + json.groups![g]!.sheets.reduce((m, i) => m + json.sheets[i]!.bytes, 0), 0));
  });
});

describe('the door: a staged level in the played game', () => {
  it('(a) at the level\'s start the lord\'s group is kept as bytes and NOT decoded; the middle groups stand', async () => {
    const door = await begun();
    // fetched with the level, each file once
    for (const f of LATE) expect(asked.filter((a) => a === f), f).toHaveLength(1);
    // decoded by no one: not by the engine's loader, not from the bytes; no sheet of it stands
    expect(holdsNone(loaded, LATE)).toBe(true);
    expect(holdsNone(decoded, LATE)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    // the middle fights' groups stand from the start, and their files are kept too (the way back asks the net for nothing)
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holds(asked, EARLY)).toBe(true);
    // nothing is owed to the card beyond the land's own lay, and nothing was asked late
    expect(door.tend!(LEVEL, stateOf(ride()))).toEqual([]);
    expect(askedLate()).toEqual([]);
    expect(door.faults()).toEqual([]);
  });

  it('(b) no card work on a running field: after the Ogre\'s death nothing leaves and nothing is decoded until a screen stands', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    const PICTURES = 600;
    for (let i = 0; i < PICTURES; i += 1) expect(picture(door, r).sent).toEqual([]);
    await settle();
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(decoded, LATE)).toBe(true);
    expect(destroyed).toEqual([]);
    // a screen that takes no step stands: there the two middle groups leave and the lord's group is decoded from the kept bytes
    const before = asked.length;
    r.run.overlay = 'hand';
    expect(picture(door, r).sent).toEqual([]);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect([...destroyed].sort()).toEqual(EARLY);
    await settle();
    expect([...decoded].filter((f) => LATE.includes(f)).sort()).toEqual(LATE);
    // the net was asked for nothing
    expect(asked.length).toBe(before);
    // the lord's sheets are given back in one picture, under the screen, and once
    expect(picture(door, r).sent).toEqual(LATE);
    expect(picture(door, r).sent).toEqual([]);
    expect(holds(onCard(door), LATE)).toBe(true);
    expect(draw([LORD])).toEqual([true]);
    expect(door.faults()).toEqual([]);
  });

  it('(b) the Pause is NO such screen: under it nothing leaves, nothing is decoded and nothing is sent (a stall under a Pause is told to the rules)', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.pause = 'player';
    const PAUSED = 60;
    for (let i = 0; i < PAUSED; i += 1) expect(picture(door, r).sent).toEqual([]);
    await settle();
    expect(picture(door, r).sent).toEqual([]);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(decoded, LATE)).toBe(true);
    // a hand that falls over the same ride is such a screen
    r.run.pause = null;
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
  });

  it('(b) sheets that came after the screen fell wait for the next one: not sent on a running field, and not under a Pause', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.overlay = 'hand';
    picture(door, r);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    // the screen falls before the decode is over
    r.run.overlay = null;
    await settle();
    const RUNNING = 60;
    for (let i = 0; i < RUNNING; i += 1) expect(picture(door, r).sent).toEqual([]);
    r.run.pause = 'player';
    expect(picture(door, r).sent).toEqual([]);
    r.run.pause = null;
    r.run.overlay = 'chest';
    // the next screen: its first picture at rest is shown, the sheets go in the one after
    expect(picture(door, r).sent).toEqual([]);
    expect(picture(door, r).sent).toEqual(LATE);
  });

  it('(b) AT REST: under a screen that does not yet rest (a hand in its entrance, the Treasure show revealing) the middle groups leave and the lord\'s group is decoded, and NOTHING IS SENT; the sheets are sent in the first picture the page says the screen rests, all in that picture', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.overlay = 'hand';
    picture(door, r, [], false);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    await settle();
    expect([...decoded].filter((f) => LATE.includes(f)).sort()).toEqual(LATE);
    const MOVING = 60;
    for (let i = 0; i < MOVING; i += 1) expect(picture(door, r, [], false).sent).toEqual([]);
    // the first picture at rest is drawn and shown; the sheets go in the picture after it
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual(LATE);
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(draw([LORD])).toEqual([true]);
    expect(door.faults()).toEqual([]);
  });

  it('(b) AT REST: a page that says nothing of rest has not said the screen rests: nothing is sent under it', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'chest';
    expect(door.tend!(LEVEL, stateOf(r))).toEqual([]);
    expect(door.tend!(LEVEL, stateOf(r))).toEqual([]);
    await settle();
    expect([...decoded].filter((f) => LATE.includes(f)).sort()).toEqual(LATE);
    const SILENT = 10;
    for (let i = 0; i < SILENT; i += 1) expect(door.tend!(LEVEL, stateOf(r))).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual(LATE);
  });

  it('(b) AT REST, THE PICTURE AFTER: the first picture the page calls at rest sends nothing, so that it is drawn and shown; the sheets go in the next one, and what stands on the glass through the long picture is the screen at rest', async () => {
    for (const screen of ['hand', 'chest', 'revive'] as const) {
      const door = await begun();
      const r = ride(BEFORE_LAST);
      picture(door, r);
      r.run.overlay = screen;
      picture(door, r, [], false);
      await settle();
      expect(picture(door, r, [], false).sent, screen).toEqual([]);
      expect(picture(door, r, [], true).sent, screen).toEqual([]);
      expect(picture(door, r, [], true).sent, screen).toEqual(LATE);
      door.leave(LEVEL);
    }
  });

  it('(b) AT REST, THE PICTURE AFTER: a screen that rests from its first picture (a prompt) sends in its second, and one that has rested for long sends in the picture the sheets stand in', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.overlay = 'revive';
    // the prompt's first picture: at rest, the middle groups leave; nothing can be sent yet
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual([]);
    await settle();
    // the picture before stood at rest: the sheets go in the first picture they stand in
    expect(picture(door, r, [], true).sent).toEqual(LATE);
  });

  it('(b) AT REST, THE PICTURE AFTER: a rest of one picture alone is no rest, and it is counted anew (at rest, moving again, at rest, at rest)', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.overlay = 'hand';
    picture(door, r, [], false);
    await settle();
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], false).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual(LATE);
  });

  it('(b) AT REST, THE PICTURE AFTER: the rest of one screen is not the rest of the next: a screen that fell and one that stands in the picture after sends nothing in its first picture', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.overlay = 'hand';
    picture(door, r, [], true);
    picture(door, r, [], true);
    r.run.overlay = null;
    expect(picture(door, r).sent).toEqual([]);
    await settle();
    expect(picture(door, r).sent).toEqual([]);
    r.run.overlay = 'revive';
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual(LATE);
  });

  it('(b) AT REST: a screen that fell before it rested sent nothing; the sheets wait for the next screen that rests', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.overlay = 'hand';
    picture(door, r, [], false);
    await settle();
    expect(picture(door, r, [], false).sent).toEqual([]);
    r.run.overlay = null;
    const RUNNING = 60;
    for (let i = 0; i < RUNNING; i += 1) expect(picture(door, r).sent).toEqual([]);
    r.run.overlay = 'chest';
    expect(picture(door, r, [], false).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual(LATE);
  });

  it('(b) AT REST: the page\'s word makes no screen: said on a running field and under the Pause it sends nothing', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.run.overlay = 'hand';
    picture(door, r, [], false);
    await settle();
    r.run.overlay = null;
    expect(picture(door, r, [], true).sent).toEqual([]);
    r.run.pause = 'player';
    expect(picture(door, r, [], true).sent).toEqual([]);
  });

  it('(c) the Ogre\'s group leaves only when the scene asks no line of it: his death is drawn whole', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    const DEATH = 40;
    // the death is drawn, picture after picture, under the standing screen: every picture of it is painted
    for (let i = 0; i < DEATH; i += 1) expect(picture(door, r, [MIDDLE[0]!]).drawn, `picture ${i}`).toEqual([true]);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(decoded, LATE)).toBe(true);
    // the first picture that asks no line of it: nothing leaves yet (that picture is being drawn now) ...
    picture(door, r);
    // ... and at the next the groups leave
    picture(door, r);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    // a part of a middle fight is watched the same (the Warchief's standard)
    expect(MIDDLE.length).toBe(plan.early.length);
  });

  it('(c) while any one of the middle looks is asked for, none of the groups leaves', async () => {
    for (const body of MIDDLE) {
      const door = await begun();
      const r = ride(BEFORE_LAST);
      r.run.overlay = 'hand';
      const PICTURES = 10;
      for (let i = 0; i < PICTURES; i += 1) picture(door, r, [body]);
      expect(holds(onCard(door), EARLY), body.look).toBe(true);
      leave(PACK); leave(SHARED);
      loaded.length = 0; decoded.length = 0; destroyed.length = 0; asked.length = 0;
    }
  });

  it('(d) a ride taken up after the Ogre\'s death loads the lord\'s group at the start and not the middle groups, from the state alone', async () => {
    const door = await begun(ride(BEFORE_LAST));
    expect(holds(onCard(door), LATE)).toBe(true);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    // the middle groups: bytes kept, decoded by no one
    expect(holds(asked, EARLY)).toBe(true);
    expect(holdsNone(decoded, EARLY)).toBe(true);
    expect(holdsNone(loaded, EARLY)).toBe(true);
    // the land's own lay sends what stands: nothing more is owed, on a running field or under a screen
    const r = ride(BEFORE_LAST);
    expect(picture(door, r).sent).toEqual([]);
    r.run.overlay = 'hand';
    expect(picture(door, r).sent).toEqual([]);
    expect(draw([LORD])).toEqual([true]);
    expect(askedLate()).toEqual([]);
  });

  it('(d) the page\'s own order, the door entered twice with no leave between (null at the press, then the state of a ride taken up after the Ogre): the last stage, the two never together', async () => {
    const door = await begun();
    expect(holds(onCard(door), EARLY)).toBe(true);
    destroyed.length = 0; asked.length = 0;
    const r = ride(BEFORE_LAST);
    const entered = door.enter(LEVEL, undefined, stateOf(r));
    // in the asking itself, before a sheet of the lord stands: the middle groups are gone
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    await expect(entered).resolves.toBe(true);
    expect(draw([LORD])).toEqual([true]);
    await settle();
    expect(holds(onCard(door), LATE)).toBe(true);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    // from the kept bytes: the net is asked for nothing
    expect(asked).toEqual([]);
    // what the answer brought is due at the next call, whatever the field does, and the lord is drawn
    expect(picture(door, r).sent).toEqual(LATE);
    expect(draw([LORD])).toEqual([true]);
    expect(askedLate()).toEqual([]);
  });

  it('(d) a ride taken up with one middle fight still to come stands in the first stage', async () => {
    const door = await begun(ride(BEFORE_LAST.slice(0, -1)));
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
  });

  it('(e) NO PICTURE EVER MISSING: a line of the lord asked for while his group is not there is asked at once and sent at once, on a running field', async () => {
    const door = await begun();
    const r = ride();
    // The resident painting is available on the same sight that asks for the animation.
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(picture(door, r, [LORD]).drawn).toEqual([true]);
    expect(askedLate()).toEqual([`${PACK}/${plan.late[0]!}`]);
    await settle();
    // decoded from the kept bytes, the net asked for nothing more
    expect([...decoded].filter((f) => LATE.includes(f)).sort()).toEqual(LATE);
    for (const f of LATE) expect(asked.filter((a) => a === f), f).toHaveLength(1);
    // sent at the next picture though the field runs and no screen stands, and drawn in it
    const next = picture(door, r, [LORD]);
    expect(next.sent).toEqual(LATE);
    expect(next.drawn).toEqual([true]);
  });

  it('(e) a middle body asked for after its group left (a death that was out of the window) comes back at once, and leaves again when it is asked no more', async () => {
    const { door, r } = await turned();
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect(picture(door, r, [MIDDLE[0]!]).drawn).toEqual([true]);
    await settle();
    const next = picture(door, r, [MIDDLE[0]!]);
    expect(next.drawn).toEqual([true]);
    expect(next.sent.length).toBeGreaterThan(0);
    expect(holds(EARLY, next.sent)).toBe(true);
    // asked no more, under a screen: it leaves again; the lord's group stays
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    picture(door, r);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect(holds(onCard(door), LATE)).toBe(true);
  });

  it('THE LAST RESORT: with no screen, one warning\'s length before the lord\'s hour the middle groups leave and the decode begins; the lord\'s sheets are sent ONE A PICTURE as decoded, inside the warning\'s length: no one picture sends more than one sheet, and all are on the card before his hour', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    const due = ticksOf(plan.atS) - ticksOf(plan.leadS);
    const late = askedLate().length;
    r.clock.wave = due - 1;
    picture(door, r);
    picture(door, r);
    expect(holds(onCard(door), EARLY)).toBe(true);
    r.clock.wave = due;
    const sent: string[][] = [picture(door, r).sent];
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    await settle();
    expect([...decoded].filter((f) => LATE.includes(f)).sort()).toEqual(LATE);
    // every picture of the warning's length before his hour, on a running field
    for (let i = 1; i < ticksOf(plan.leadS); i += 1) { r.clock.wave = due + i; sent.push(picture(door, r).sent); }
    expect(Math.max(...sent.map((x) => x.length))).toBe(1);
    expect(sent.flat().sort()).toEqual(LATE);
    // a sheet a picture from the first picture after the decode, no picture between
    expect(sent.map((x, i) => (x.length > 0 ? i : -1)).filter((i) => i >= 0)).toEqual(LATE.map((_, i) => 1 + i));
    expect(holds(onCard(door), LATE)).toBe(true);
    // the warning's first step: the lord's fight stands; nothing is left to send, and the scene draws him
    r.clock.wave = ticksOf(plan.atS);
    r.boss = { fight: plan.last };
    const first = picture(door, r, [LORD]);
    expect(first.sent).toEqual([]);
    expect(first.drawn).toEqual([true]);
    // the net was asked for nothing
    expect(askedLate().length).toBe(late);
    expect(door.faults()).toEqual([]);
  });

  it('THE LAST RESORT: what is not yet sent at the warning\'s first step is sent in that picture, before the scene draws him: no picture missing', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    picture(door, r);
    await settle();
    const one = picture(door, r).sent;
    expect(one.length).toBe(1);
    r.boss = { fight: plan.last };
    const first = picture(door, r, [LORD]);
    expect([...one, ...first.sent].sort()).toEqual(LATE);
    expect(first.sent.length).toBe(LATE.length - 1);
    expect(first.drawn).toEqual([true]);
  });

  it('THE LAST RESORT: a screen that rests in the middle of it takes what is left in one picture, the one after its first at rest; one that does not rest takes nothing', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    picture(door, r);
    await settle();
    const one = picture(door, r).sent;
    expect(one.length).toBe(1);
    r.run.overlay = 'hand';
    expect(picture(door, r, [], false).sent).toEqual([]);
    expect(picture(door, r, [], false).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual([]);
    const rest = picture(door, r, [], true).sent;
    expect([...one, ...rest].sort()).toEqual(LATE);
    expect(rest.length).toBe(LATE.length - 1);
  });

  it('THE LAST RESORT is no work under the Pause: while it stands nothing leaves, nothing is decoded and nothing is sent; the work goes on at the Resume', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    picture(door, r);
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    r.run.pause = 'player';
    const PAUSED = 60;
    for (let i = 0; i < PAUSED; i += 1) expect(picture(door, r).sent).toEqual([]);
    await settle();
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(decoded, LATE)).toBe(true);
    expect(destroyed).toEqual([]);
    // the Resume: the middle groups leave, the decode begins
    r.run.pause = null;
    picture(door, r);
    picture(door, r);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    await settle();
    const one = picture(door, r).sent;
    expect(one.length).toBe(1);
    // a Pause in the middle of the sending: nothing more is sent until the Resume
    r.run.pause = 'player';
    for (let i = 0; i < PAUSED; i += 1) expect(picture(door, r).sent).toEqual([]);
    r.run.pause = null;
    const sent = [...one];
    for (let i = 1; i < LATE.length; i += 1) { const next = picture(door, r).sent; expect(next.length).toBe(1); sent.push(...next); }
    expect(sent.sort()).toEqual(LATE);
    // the lord at the gate waits for no Pause either: the net
    expect(picture(door, r).sent).toEqual([]);
  });

  it('THE LAST RESORT: the leaving on a running field one group a picture, where that way is held', async () => {
    const door = await begun();
    holdLeaving(false);
    const r = ride(BEFORE_LAST);
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    picture(door, r);
    const left: number[] = [];
    for (let i = 0; i < plan.early.length; i += 1) { picture(door, r); left.push(EARLY.filter((f) => !onCard(door).includes(f)).length); }
    // one group more each picture; the decode begins when the last has left
    expect(left[left.length - 1]).toBe(EARLY.length);
    expect(new Set(left).size).toBe(plan.early.length);
    await settle();
    expect([...decoded].filter((f) => LATE.includes(f)).sort()).toEqual(LATE);
  });

  it('THE LAST RESORT: the lord at the gate waits for no one (a middle look still asked for, the lord\'s fight standing)', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.boss = { fight: plan.last };
    picture(door, r, [MIDDLE[0]!]);
    await settle();
    const next = picture(door, r, [MIDDLE[0]!, LORD]);
    expect(next.sent).toEqual(LATE);
    expect(next.drawn).toEqual([true, true]);
  });

  it('a sheet sent by another hand (the land\'s lay, a card that came back) is owed no more', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    for (const sheet of door.sheets(LEVEL)) door.carded(sheet);
    expect(picture(door, r).sent).toEqual([]);
  });
});

describe('the way back: the same level again (Retry, Restart)', () => {
  it('a Retry after the Ogre stands in the first stage again before the first step, by the door\'s enter: no picture missing, the net asked for nothing', async () => {
    const { door } = await turned();
    const before = asked.length;
    const again = ride();
    await expect(door.enter(LEVEL, undefined, stateOf(again))).resolves.toBe(true);
    // The resident paintings cover the first step while the kept files decode.
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(draw(MIDDLE)).toEqual(MIDDLE.map(() => true));
    await settle();
    expect(asked.length).toBe(before);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(draw(MIDDLE)).toEqual(MIDDLE.map(() => true));
    // the first picture of the new ride: the middle sheets are sent in it, before the scene draws, the field running
    const first = picture(door, again, MIDDLE);
    expect(first.sent).toEqual(EARLY);
    expect(first.drawn).toEqual(MIDDLE.map(() => true));
    expect(picture(door, again).sent).toEqual([]);
    // and the turn comes again as the first time
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    expect(picture(door, r).sent).toEqual(LATE);
    expect(asked.length).toBe(before);
    expect(door.faults()).toEqual([]);
  });

  it('a Retry BEFORE the Ogre asks nothing: no file, no decode, no sheet let go, nothing owed', async () => {
    const door = await begun();
    const r = ride([0]);
    picture(door, r);
    const before = { asked: asked.length, loaded: loaded.length, decoded: decoded.length, destroyed: destroyed.length, unloaded: unloaded.length, card: onCard(door) };
    const again = ride();
    await expect(door.enter(LEVEL, undefined, stateOf(again))).resolves.toBe(true);
    await settle();
    expect(picture(door, again).sent).toEqual([]);
    expect({ asked: asked.length, loaded: loaded.length, decoded: decoded.length, destroyed: destroyed.length, unloaded: unloaded.length, card: onCard(door) }).toEqual(before);
  });

  it('a Retry in the middle of the turn (the middle groups gone, the lord\'s decode on its way) lands in the first stage', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    // no settle: the decode is on its way
    const again = ride();
    await expect(door.enter(LEVEL, undefined, stateOf(again))).resolves.toBe(true);
    await settle();
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(picture(door, again, MIDDLE).drawn).toEqual(MIDDLE.map(() => true));
  });

  it('where the page did not enter again, the first call of the new ride brings the first stage back and sends it as soon as it stands', async () => {
    const { door } = await turned();
    const before = asked.length;
    const again = ride();
    expect(picture(door, again).sent).toEqual([]);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    await settle();
    expect(picture(door, again, MIDDLE)).toEqual({ sent: EARLY, drawn: MIDDLE.map(() => true) });
    expect(asked.length).toBe(before);
  });
});

/**
 * THE WORD "DUE AT ONCE" IS FOR WHAT WAS BROUGHT, AND FOR NOTHING AFTER IT (the sweep of src/world/index.ts,
 * Dec 11, 2026, 3:27 AM MT: MEASURED red before the cure). An enter that brought nothing left the word
 * standing through the whole ride, and so did a way back that found the middle groups standing and a sight
 * whose sheets did not come: at the turn the lord's sheets then went in the first picture they stood in,
 * under a hand that had not come to rest (the lead's ruling of Dec 8, 2026, 2:35 AM MT, (2) and (3)).
 */
describe('the word "due at once" is for what an enter, a way back or a sight brought, and for nothing after it', () => {
  /** The played game's own order: the door entered at the press with null, the land's lay sent and told, the door entered again with the ride's own state. */
  async function pressedAndBegun(first: Ride = ride()): Promise<WorldDoor> {
    const door = await begun();
    await expect(door.enter(LEVEL, undefined, stateOf(first))).resolves.toBe(true);
    expect(picture(door, first, MIDDLE)).toEqual({ sent: [], drawn: MIDDLE.map(() => true) });
    return door;
  }
  /** The turn under a hand that has not come to rest: the middle groups leave, the lord's group is decoded and stands, nothing is sent. */
  async function turnedUnrested(door: WorldDoor): Promise<Ride> {
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    expect(picture(door, r, [], false).sent).toEqual([]);
    expect(picture(door, r, [], false).sent).toEqual([]);
    await settle();
    expect(holds(onCard(door), LATE)).toBe(true);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    return r;
  }
  /** While the hand does not rest nothing is sent; the first picture at rest sends nothing; the one after it sends the lord's sheets. */
  function sentAfterTheRest(door: WorldDoor, r: Ride): void {
    expect(picture(door, r, [], false).sent).toEqual([]);
    expect(picture(door, r, [], false).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual(LATE);
    expect(picture(door, r, [], true).sent).toEqual([]);
  }

  it('the played game\'s own order (null at the press, the ride\'s state at the beginning) brings nothing: at the turn the lord\'s sheets wait for the hand\'s rest', async () => {
    const late = askedLate().length;
    const door = await pressedAndBegun();
    sentAfterTheRest(door, await turnedUnrested(door));
    expect(askedLate().length).toBe(late);
    expect(door.faults()).toEqual([]);
  });

  it('the played game\'s own order, then THE LAST RESORT on a running field: the lord\'s sheets go one a picture, no picture sends more than one', async () => {
    const door = await pressedAndBegun();
    const r = ride(BEFORE_LAST);
    const due = ticksOf(plan.atS) - ticksOf(plan.leadS);
    r.clock.wave = due;
    picture(door, r);
    const sent: string[][] = [picture(door, r).sent];
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    await settle();
    for (let i = 1; i <= LATE.length + 1; i += 1) { r.clock.wave = due + i; sent.push(picture(door, r).sent); }
    expect(sent.flat().sort()).toEqual(LATE);
    expect(Math.max(...sent.map((x) => x.length))).toBe(1);
  });

  it('a Retry BEFORE the Ogre, by the door\'s enter, brings nothing: at the turn after it the lord\'s sheets wait for the hand\'s rest', async () => {
    const door = await begun();
    picture(door, ride([0]), MIDDLE);
    const again = ride();
    await expect(door.enter(LEVEL, undefined, stateOf(again))).resolves.toBe(true);
    expect(picture(door, again, MIDDLE)).toEqual({ sent: [], drawn: MIDDLE.map(() => true) });
    sentAfterTheRest(door, await turnedUnrested(door));
  });

  it('a way back by the first call of the new ride that finds the middle groups standing brings nothing: at the turn after it the lord\'s sheets wait for the hand\'s rest', async () => {
    const door = await begun();
    // the last resort's hour while the Ogre's death is still drawn: the turn has begun and nothing has left
    const r = ride(BEFORE_LAST);
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    picture(door, r, MIDDLE);
    picture(door, r, MIDDLE);
    expect(holds(onCard(door), EARLY)).toBe(true);
    const before = { asked: asked.length, decoded: decoded.length, destroyed: destroyed.length };
    // the ride begun anew, the page not entering again: nothing is to be brought, and nothing is sent a second time
    const again = ride();
    expect(picture(door, again, MIDDLE)).toEqual({ sent: [], drawn: MIDDLE.map(() => true) });
    await settle();
    expect(picture(door, again, MIDDLE)).toEqual({ sent: [], drawn: MIDDLE.map(() => true) });
    expect({ asked: asked.length, decoded: decoded.length, destroyed: destroyed.length }).toEqual(before);
    sentAfterTheRest(door, await turnedUnrested(door));
  });

  it('a sight whose sheets did not come leaves no word standing: at the turn the lord\'s sheets wait for the hand\'s rest', async () => {
    const door = await begun();
    const good = globalThis.createImageBitmap;
    vi.stubGlobal('createImageBitmap', () => Promise.reject(new Error('no picture')));
    const first = ride();
    expect(picture(door, first, [LORD]).drawn).toEqual([true]);
    await settle();
    expect(door.faults()).toHaveLength(1);
    vi.stubGlobal('createImageBitmap', good);
    expect(picture(door, first).sent).toEqual([]);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    sentAfterTheRest(door, await turnedUnrested(door));
  });

  it('a sight\'s word stands while its sheets are on their way: the pictures between take nothing from it, and the sheets go in the first picture they stand in, on a running field', async () => {
    // a line of the lord in the first stage
    const door = await begun();
    const first = ride();
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(picture(door, first, [LORD]).drawn).toEqual([true]);
    expect(picture(door, first).sent).toEqual([]);
    expect(picture(door, first).sent).toEqual([]);
    await settle();
    expect(picture(door, first, [LORD])).toEqual({ sent: LATE, drawn: [true] });
    leave(PACK); leave(SHARED);
    // a middle body after the turn
    const { door: after, r } = await turned();
    expect(holdsNone(onCard(after), EARLY)).toBe(true);
    expect(picture(after, r, [MIDDLE[0]!]).drawn).toEqual([true]);
    expect(picture(after, r).sent).toEqual([]);
    expect(picture(after, r).sent).toEqual([]);
    await settle();
    const next = picture(after, r, [MIDDLE[0]!]);
    expect(next.drawn).toEqual([true]);
    expect(next.sent.length).toBeGreaterThan(0);
    expect(holds(EARLY, next.sent)).toBe(true);
  });

  it('an enter that asks for nothing and finds sheets standing fresh (the turn\'s, not yet sent) makes them due at the first call after its answer, on a running field', async () => {
    const door = await begun();
    await turnedUnrested(door);
    const before = { asked: asked.length, decoded: decoded.length };
    const taken = ride(BEFORE_LAST);
    await expect(door.enter(LEVEL, undefined, stateOf(taken))).resolves.toBe(true);
    expect({ asked: asked.length, decoded: decoded.length }).toEqual(before);
    expect(picture(door, taken, [LORD])).toEqual({ sent: LATE, drawn: [true] });
    expect(picture(door, taken).sent).toEqual([]);
  });

  it('a call before Retry answers cannot consume the first upload of the returning enemies', async () => {
    const { door } = await turned();
    const again = ride();
    const answer = door.enter(LEVEL, undefined, stateOf(again));
    expect(picture(door, again).sent).toEqual([]);
    await expect(answer).resolves.toBe(true);
    // The resident drawings let Retry answer before the full animation.
    expect(draw(MIDDLE)).toEqual(MIDDLE.map(() => true));
    await settle();
    expect(picture(door, again, MIDDLE)).toEqual({ sent: EARLY, drawn: MIDDLE.map(() => true) });
    expect(picture(door, again, MIDDLE).sent).toEqual([]);
  });
});

/**
 * THE SWEEP OF THE DOOR (sh38, Dec 11, 2026): rules of the stages that no clause held. Each clause below was
 * written for changes of src/world/index.ts that stood against every test of the door, one line changed at a time.
 */
describe('the sweep of the door: rules of the stages that no clause held', () => {
  /** The frames of the lord's group, by the pack's own names: held only while his sheets stand. */
  const LORD_FRAMES = framesOfGroup(json, plan?.late[0] ?? '');
  const lordHeld = (): string[] => LORD_FRAMES.filter((f) => frameInfo(f) !== null);
  const lateDecoded = (from: number): string[] => decoded.slice(from).filter((f) => LATE.includes(f));

  it.each(['success', 'failure'])('Retry replaces a cold Ogre decode before its obsolete %s', async outcome => {
    page();
    const door = install(BASE, [SHARED, PACK]);
    const ogre = 'body-la1-siege-breaker-ogre';
    const file = filesOf([ogre])[0]!;
    const rest = ogre + '/rest-1';
    const decode = globalThis.createImageBitmap;
    let release!: () => void;
    const pending = new Promise<void>(done => { release = done; });
    let held = false;
    vi.stubGlobal('createImageBitmap', async (from: Blob & { of?: string }) => {
      if (!held && from.of === file) {
        held = true;
        await pending;
        if (outcome === 'failure') throw new Error('retired Ogre');
      }
      return decode(from);
    });
    try {
      const press = door.enter(LEVEL, undefined, null);
      await sendReady(door);
      expect(await Promise.race([press, 'blocked'])).toBe(true);
      expect(held).toBe(true);
      expect(frame(rest)).toBeNull();
      expect(frame('first-la1/' + rest)).not.toBeNull();
      expect(draw([lookOf(ogre)])).toEqual([true]);

      const resume = door.enter(LEVEL, undefined, stateOf(ride(BEFORE_LAST)));
      const retry = door.enter(LEVEL, undefined, stateOf(ride()));
      await settle();
      for (const answer of [resume, retry]) expect(await Promise.race([answer, 'blocked'])).toBe(true);
      const renewed = frame(rest);
      expect(renewed).not.toBeNull();
      expect(holds(onCard(door), EARLY)).toBe(true);
      expect(lordHeld()).toEqual([]);
      expect(asked.filter(f => f === file)).toHaveLength(1);
      release();
      await settle();
      expect(frame(rest)).toBe(renewed);
      expect(door.faults()).toEqual([]);
    } finally { release(); }
  });

  it('EVERY fight before the last must be over: a state that names the second alone stands in the first stage', async () => {
    expect(plan.last).toBeGreaterThan(1);
    const r = ride(BEFORE_LAST.slice(1));
    const door = await begun(r);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    expect(picture(door, r).sent).toEqual([]);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(lordHeld()).toEqual([]);
  });

  it('a Retry in the middle of the turn calls the lord\'s decode off: none of his frames is held; and the turn after it comes as the first time', async () => {
    const door = await begun();
    expect(LORD_FRAMES.length).toBeGreaterThan(0);
    const decode = globalThis.createImageBitmap;
    let release!: () => void;
    const pending = new Promise<void>(done => { release = done; });
    let held = false;
    vi.stubGlobal('createImageBitmap', async (from: Blob & { of?: string }) => {
      if (!held && from.of === LATE[0]) {
        held = true;
        await pending;
        throw new Error('retired Vane');
      }
      return decode(from);
    });
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    expect(held).toBe(true);
    expect(lordHeld()).toEqual([]);
    expect(draw([LORD])).toEqual([true]);
    const again = ride();
    await expect(door.enter(LEVEL, undefined, stateOf(again))).resolves.toBe(true);
    await settle();
    expect(lordHeld()).toEqual([]);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(picture(door, again, MIDDLE)).toEqual({ sent: EARLY, drawn: MIDDLE.map(() => true) });
    // the turn again: the lord's group is asked for anew, decoded and sent
    const next = ride(BEFORE_LAST);
    next.run.overlay = 'hand';
    picture(door, next);
    picture(door, next);
    await settle();
    expect(picture(door, next, [LORD])).toEqual({ sent: LATE, drawn: [true] });
    release();
    await settle();
    expect(lordHeld()).toEqual(LORD_FRAMES);
    expect(door.faults()).toEqual([]);
    for (const file of LATE) expect(asked.filter(f => f === file)).toHaveLength(1);
  });

  it('an enter overtaken by the next (a ride taken up after the Ogre, begun anew before the lord\'s sheets stood) leaves none of the lord\'s frames held', async () => {
    const door = await begun();
    const taken = door.enter(LEVEL, undefined, stateOf(ride(BEFORE_LAST)));
    const anew = door.enter(LEVEL, undefined, stateOf(ride()));
    await expect(Promise.all([taken, anew])).resolves.toEqual([true, true]);
    await settle();
    expect(lordHeld()).toEqual([]);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(draw(MIDDLE)).toEqual(MIDDLE.map(() => true));
  });

  it('the way back by the first call, then the turn again: the Ogre\'s death is drawn whole a second time, and the lord\'s group is asked for a second time', async () => {
    const { door } = await turned();
    const again = ride();
    picture(door, again);
    await settle();
    expect(picture(door, again, MIDDLE).sent).toEqual(EARLY);
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    const from = decoded.length;
    for (let i = 0; i < 3; i += 1) expect(picture(door, r, MIDDLE).drawn).toEqual(MIDDLE.map(() => true));
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(lateDecoded(from)).toEqual([]);
    picture(door, r);
    picture(door, r);
    await settle();
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect(picture(door, r).sent).toEqual(LATE);
  });

  it('the way back by the door\'s enter, then the turn again: the Ogre\'s death is drawn whole a second time', async () => {
    const { door } = await turned();
    const again = ride();
    await expect(door.enter(LEVEL, undefined, stateOf(again))).resolves.toBe(true);
    await settle();
    expect(picture(door, again, MIDDLE).sent).toEqual(EARLY);
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    for (let i = 0; i < 3; i += 1) expect(picture(door, r, MIDDLE).drawn).toEqual(MIDDLE.map(() => true));
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(lordHeld()).toEqual([]);
  });

  it('a middle body that came back under a standing screen is not let go in the picture it came in: a whole picture without it lies between', async () => {
    const { door, r } = await turned();
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect(picture(door, r, [MIDDLE[0]!]).drawn).toEqual([true]);
    await settle();
    r.run.overlay = 'hand';
    const back = picture(door, r, [MIDDLE[0]!], false);
    expect(back.drawn).toEqual([true]);
    expect(back.sent.length).toBeGreaterThan(0);
    expect(picture(door, r, [MIDDLE[0]!], false).drawn).toEqual([true]);
    // asked no more: one picture without it, and it leaves in the next
    picture(door, r, [], false);
    picture(door, r, [], false);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect(holds(onCard(door), LATE)).toBe(true);
  });

  it('THE LAST RESORT, the two never together: while a middle look is still asked for the lord\'s group is not decoded; the decode begins when they have left', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    const from = decoded.length;
    for (let i = 0; i < 3; i += 1) picture(door, r, MIDDLE);
    await settle();
    picture(door, r, MIDDLE);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(lateDecoded(from)).toEqual([]);
    picture(door, r);
    picture(door, r);
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    await settle();
    expect(lateDecoded(from).sort()).toEqual(LATE);
  });

  it('the lord seen while the turn\'s decode is on its way is no late asking: his group is asked for once', async () => {
    const door = await begun();
    const late = askedLate().length;
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    const from = decoded.length;
    picture(door, r);
    expect(lordHeld()).toEqual([]);
    expect(draw([LORD])).toEqual([true]);
    expect(askedLate().length).toBe(late);
    await settle();
    expect(lateDecoded(from).sort()).toEqual(LATE);
    expect(picture(door, r, [LORD])).toEqual({ sent: LATE, drawn: [true] });
  });

  it('the sheets are given back once: a caller that tells nothing of them is not handed them a second time', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    door.tend!(LEVEL, stateOf(r), true);
    door.tend!(LEVEL, stateOf(r), true);
    await settle();
    expect(sheetsOf(door.tend!(LEVEL, stateOf(r), true))).toEqual(LATE);
    expect(door.tend!(LEVEL, stateOf(r), true)).toEqual([]);
    expect(door.tend!(LEVEL, stateOf(r), true)).toEqual([]);
  });

  it('the call for another level of the same land gives nothing while sheets are due, and takes nothing from the level entered', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    const other = STAGED.includes('LA1.9') ? 'LA1.8' : 'LA1.9';
    expect(door.tend!(other, stateOf(r), true)).toEqual([]);
    expect(picture(door, r).sent).toEqual(LATE);
  });

  it('replaces only Vane’s unreadable file at the warning and keeps the repair offline', async () => {
    page();
    const base = '/damaged/';
    const files = LATE.map(file => file.replace(BASE, base));
    const bad = files.at(-1)!;
    const door = install(base, [SHARED, PACK]);
    await expect(door.enter(LEVEL, undefined, null)).resolves.toBe(true);
    await sendReady(door);
    const before = asked.length;
    const decode = globalThis.createImageBitmap;
    // This URL always returns the same damaged 200, even on a second read.
    vi.stubGlobal('createImageBitmap', (from: Blob & { of?: string }) => from.of === bad
      ? Promise.reject(new DOMException('The source image could not be decoded.', 'InvalidStateError'))
      : decode(from));
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    expect(lordHeld()).toEqual([]);
    expect(asked).toHaveLength(before);

    r.run.overlay = null;
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    picture(door, r);
    await settle();
    expect(asked.slice(before)).toEqual([bad + '?retry=1']);
    expect(files.flatMap(() => picture(door, r).sent).sort()).toEqual(files);
    r.boss = { fight: plan.last };
    expect(picture(door, r, [LORD]).drawn).toEqual([true]);
    const offline = vi.fn(async () => { throw new Error('offline'); });
    vi.stubGlobal('fetch', offline);
    expect(await door.again()).toBe(true);
    expect(offline).not.toHaveBeenCalled();
    expect(lordHeld()).toEqual(LORD_FRAMES);
  });

  it('restores Vane before his entrance after a failed decode under the middle reward', async () => {
    const door = await begun();
    const decode = globalThis.createImageBitmap;
    let failed = false;
    vi.stubGlobal('createImageBitmap', (from: Blob & { of?: string }) => {
      if (!failed && from.of && LATE.includes(from.of)) {
        failed = true;
        return Promise.reject(new Error('temporary decode failure'));
      }
      return decode(from);
    });
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    expect(failed).toBe(true);
    expect(lordHeld()).toEqual([]);

    r.run.overlay = null;
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    picture(door, r);
    await settle();
    const sent = LATE.flatMap(() => picture(door, r).sent);
    expect(sent.sort()).toEqual(LATE);
    r.clock.wave = ticksOf(plan.atS);
    r.boss = { fight: plan.last };
    expect(picture(door, r, [LORD]).drawn).toEqual([true]);
  });

  it('a turn whose decode fails asks for the lord\'s group ONCE: not again in the pictures after it, where no body of his is seen (never every picture)', async () => {
    const door = await begun();
    let tried = 0;
    vi.stubGlobal('createImageBitmap', (from: { of?: string }) => {
      if (from.of !== undefined && LATE.includes(from.of)) { tried += 1; return Promise.reject(new Error('no memory for the picture')); }
      return Promise.resolve({ of: from.of ?? 'blank', close: () => undefined });
    });
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    const once = tried;
    expect(once).toBeGreaterThan(0);
    for (let i = 0; i < 4; i += 1) { expect(picture(door, r).sent).toEqual([]); await settle(); }
    expect(tried).toBe(once);
    expect(door.faults().some((line) => line.startsWith(`${PACK}/${plan.late[0]}`))).toBe(true);
    expect(lordHeld()).toEqual([]);
  });

  it('the word "due at once" ends with the sending it was said for: a middle body\'s sheets sent at once do not send the lord\'s, that stand after them, under a hand not at rest', async () => {
    const door = await begun();
    // the lord's decode waits for the test's word
    const waiting: (() => void)[] = [];
    vi.stubGlobal('createImageBitmap', (from: { of?: string }) => {
      const picture = { of: from.of ?? 'blank', close: () => undefined };
      if (from.of === undefined || !LATE.includes(from.of)) return Promise.resolve(picture);
      decoded.push(from.of);
      return new Promise((done) => { waiting.push(() => done(picture)); });
    });
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    expect(holdsNone(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    // a death of the middle fight comes into the window: the net brings its group back and sends it at once
    const one = filesOf([plan.early[0]!]);
    expect(holdsNone(onCard(door), one)).toBe(true);
    expect(picture(door, r, [MIDDLE[0]!], false).drawn).toEqual([true]);
    await settle();
    expect(picture(door, r, [MIDDLE[0]!], false)).toEqual({ sent: one, drawn: [true] });
    // now the lord's sheets stand, the hand not at rest: they wait for the rest
    for (let i = 0; i < LATE.length && waiting.length > 0; i += 1) { for (const go of waiting.splice(0)) go(); await settle(); }
    expect(holds(onCard(door), LATE)).toBe(true);
    expect(picture(door, r, [MIDDLE[0]!], false).sent).toEqual([]);
    expect(picture(door, r, [MIDDLE[0]!], false).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual([]);
    expect(picture(door, r, [], true).sent).toEqual(LATE);
  });

  it('the way back from a turn that had let nothing go sends nothing: the middle groups\' sheets are on the card already', async () => {
    const door = await begun();
    const r = ride(BEFORE_LAST);
    r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
    // the last resort's hour with the Ogre still drawn: the turn has begun and no group has left
    expect(picture(door, r, MIDDLE).sent).toEqual([]);
    expect(picture(door, r, MIDDLE).sent).toEqual([]);
    expect(holds(onCard(door), EARLY)).toBe(true);
    const again = ride();
    for (let i = 0; i < 3; i += 1) {
      expect(picture(door, again, MIDDLE)).toEqual({ sent: [], drawn: MIDDLE.map(() => true) });
      await settle();
    }
    // nor under the first hand of the ride begun anew, at rest
    again.run.overlay = 'hand';
    for (let i = 0; i < 3; i += 1) expect(picture(door, again, MIDDLE).sent).toEqual([]);
    expect(holds(onCard(door), EARLY)).toBe(true);
  });

  it('THE LAST RESORT in a page where no word was said of the leaving (the game\'s own way): both middle groups leave in ONE picture', async () => {
    // the door's module as a page loads it: this file's own clauses end with the word said (afterEach)
    vi.resetModules();
    const world = await import('../../../src/world/index');
    const load = await import('../../../src/world/sheets/load');
    page();
    load.holdSide(Math.max(...json.sheets.map((s) => Math.max(s.width, s.height))));
    try {
      const door = world.install(BASE, [world.SHARED, PACK]);
      await expect(door.enter(LEVEL, undefined, null)).resolves.toBe(true);
      await sendReady(door);
      expect(plan.early.length).toBeGreaterThan(1);
      expect(holds(onCard(door), EARLY)).toBe(true);
      const r = ride(BEFORE_LAST);
      r.clock.wave = ticksOf(plan.atS) - ticksOf(plan.leadS);
      // the first picture begins the watch of the middle looks; none is asked for, so the next lets them go
      for (const sheet of door.tend!(LEVEL, stateOf(r), false)) door.carded(sheet);
      expect(holds(onCard(door), EARLY)).toBe(true);
      for (const sheet of door.tend!(LEVEL, stateOf(r), false)) door.carded(sheet);
      expect(holdsNone(onCard(door), EARLY)).toBe(true);
    } finally { world.leave(PACK); world.leave(world.SHARED); load.holdSide(null); }
  });

  it('a land that stands for another level and is brought to the staged one with a ride is staged: the lord\'s group is kept packed, and the turn decodes and sends it', async () => {
    page();
    const door = install(BASE, [SHARED, PACK]);
    const other = STAGED.includes('LA1.9') ? 'LA1.8' : 'LA1.9';
    await expect(door.enter(other, undefined, null)).resolves.toBe(true);
    const from = decoded.length;
    await expect(door.enter(LEVEL, undefined, null)).resolves.toBe(true);
    expect(holds(onCard(door), EARLY)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(lateDecoded(from)).toEqual([]);
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    picture(door, r);
    picture(door, r);
    await settle();
    expect(lateDecoded(from).sort()).toEqual(LATE);
    expect(picture(door, r).sent).toEqual(LATE);
  });
});

describe('(f) every other way in is as before the stages', () => {
  it('the driven drive hands nothing: LA1.10 is loaded whole by the engine\'s loader, no file kept, and the call gives nothing', async () => {
    const door = await begun(WHOLE);
    const whole = filesOf(groupsOf(json, LEVEL)!);
    expect(holds(onCard(door), whole)).toBe(true);
    expect(holds(loaded, [...EARLY, ...LATE])).toBe(true);
    expect(asked.filter((a) => !a.endsWith('.json'))).toEqual([]);
    expect(decoded).toEqual([]);
    const r = ride(BEFORE_LAST);
    r.run.overlay = 'hand';
    const PICTURES = 5;
    for (let i = 0; i < PICTURES; i += 1) expect(picture(door, r).sent).toEqual([]);
    expect(holds(onCard(door), whole)).toBe(true);
  });

  it('a level that is not staged loads the same with a ride and without: the same files by the same loader, none kept', async () => {
    const OTHER = 'LA1.9';
    const seen: string[][] = [];
    for (const third of [undefined, null, stateOf(ride([0]))]) {
      page();
      const door = install(BASE, [SHARED, PACK]);
      await expect(third === undefined ? door.enter(OTHER) : door.enter(OTHER, undefined, third)).resolves.toBe(true);
      expect(asked.filter((a) => !a.endsWith('.json'))).toEqual([]);
      expect(decoded).toEqual([]);
      expect(door.tend!(OTHER, stateOf(ride([0, 1])))).toEqual([]);
      seen.push([...loaded].sort());
      leave(PACK); leave(SHARED); vi.unstubAllGlobals();
      loaded.length = 0; asked.length = 0;
    }
    expect(seen[1]).toEqual(seen[0]);
    expect(seen[2]).toEqual(seen[0]);
  });

  it('a level entered after the staged one keeps none of its bytes, and the staged one entered after it is staged again', async () => {
    const door = await begun();
    await expect(door.enter('LA1.9', undefined, null)).resolves.toBe(true);
    expect(door.tend!('LA1.9', stateOf(ride()))).toEqual([]);
    expect(door.tend!(LEVEL, stateOf(ride(BEFORE_LAST)))).toEqual([]);
    const before = asked.length;
    await expect(door.enter(LEVEL, undefined, null)).resolves.toBe(true);
    // the bytes were let go with the level: they are fetched anew
    expect(holds(asked.slice(before), LATE)).toBe(true);
    expect(holdsNone(onCard(door), LATE)).toBe(true);
    expect(holds(onCard(door), EARLY)).toBe(true);
  });

  it('the call for a level that is not the one entered, and before any level, gives nothing and throws nothing', async () => {
    page();
    const door = install(BASE, [SHARED, PACK]);
    expect(door.tend!(LEVEL, stateOf(ride(BEFORE_LAST)))).toEqual([]);
    await door.enter(LEVEL, undefined, null);
    expect(door.tend!('LA1.3', stateOf(ride(BEFORE_LAST)))).toEqual([]);
    expect(door.tend!('LA9.1', stateOf(ride(BEFORE_LAST)))).toEqual([]);
  });
});

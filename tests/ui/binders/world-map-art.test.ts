import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import { each } from '../../../src/ui/bind';
import { ENTER, LANDS, isOpen, landControl, newSaveView, press, viewOf } from '../../../src/ui/binders/world_map';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED, NO_KIT } from '../../../src/ui/kit-register';
import { paintedMap } from '../../../src/ui/world-map-art';
import { G2_READS_FILES_MS, carried, composedOf } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });
const map = 'world_map';
const files = carried(map);
const pack = 'assets/ui/world-map/';
const controls = new Set(LANDS.map(({ code }) => landControl(code)));
const fresh = newSaveView();
const first = LANDS[0]!;
const next = LANDS[1]!;
const afterLord = { ...fresh, cleared: { [first.number]: first.levels.length }, lifting: next.number, picked: next.number };
const open = { ...fresh, cleared: Object.fromEntries(LANDS.map(l => [l.number, l.levels.length])) };
const pictures = (out: ReturnType<typeof composedOf>) => out.items.flatMap(i => i.kind === 'rect' && i.art ? [i.art.address] : []);
const regions = (out: ReturnType<typeof composedOf>) => out.controls.filter(c => controls.has(c.id)).map(c => [c.id, c.drawn, c.hit, c.enabled]);

it('a new account cannot inherit an open map, clear counts or lifting flags; the kit drops map pictures on Ride', async () => {
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  const pixi = await import('pixi.js');
  const { kitOf } = await import('../../../src/ui/paint');
  const loaded: string[] = [];
  const released: string[] = [];
  const kit = kitOf(COMMITTED, {
    load: async address => { loaded.push(address); return pixi.Texture.WHITE; },
    unload: async address => { released.push(address); },
  });
  await kit.ready;
  await kit.hold!('menus');
  expect(loaded.filter(a => a.startsWith(pack))).toEqual([]);
  const file = files.find(f => f.name === 'realm_save_a_computer.json')!.file;
  const view = viewOf(emptyKept());
  const shown = (v: typeof view) => pictures(composedOf(bound(map, file, null, freshRunUi(), true, undefined, v)));
  shown(open);
  const art = shown(view);
  expect(view.cleared).toEqual({});
  expect(view.lifting).toBeNull();
  expect(art.filter(a => a.includes('/lift.'))).toEqual([]);
  expect(art.filter(a => a === pack + 'fog.webp')).toHaveLength(LANDS.length - 1);
  for (const land of LANDS.slice(1)) {
    expect(isOpen(view, land.number)).toBe(false);
    const pick = press(view, landControl(land.code));
    expect(pick?.kind).toBe('stay');
    if (pick?.kind === 'stay') expect(press(pick.view, ENTER)).toBeNull();
  }
  for (const address of art) kit.ask!(address);
  await kit.asked!();
  expect(kit.faults()).toEqual([]);
  expect(loaded.filter(a => a.startsWith(pack)).sort()).toEqual([...new Set(art.filter(a => a.startsWith(pack)))].sort());
  await kit.hold!('run', []);
  for (const address of new Set(art.filter(a => a.startsWith(pack)))) {
    expect(kit.texture(address)).toBeUndefined();
    expect(released).toContain(address);
  }
});

it('the normal binder paints every realm and road while keeping the carried plaque and flag press regions', () => {
  for (const of of files) {
    const { file, name } = of;
    const view = of.moment === 'fully_open' ? open : of.moment === 'fog_lifting' ? afterLord : fresh;
    const live = bound(map, file, null, freshRunUi(), true, undefined, view);
    const before = structuredClone(live);
    const out = composedOf(live);
    const prepared = [...each(paintedMap(live).elements)];
    expect(prepared.some(e => /^(road piece |flag pole |lord flag )/.test(e.name)), name).toBe(false);
    expect(prepared.filter(e => e.name === 'realm road'), name).toHaveLength(1);
    expect(live, name).toEqual(before);
    // Compare the same bound controls with the map-only paint pass absent. Travel through the
    // whole viewport: clipped pictures do not reach the painter until the land scrolls into view.
    const seen = new Set<string>();
    const views = out.scrolls.some(s => s.over > 0) ? [0, .25, .5, .75, 1] : [0];
    for (const fraction of views) {
      const scroll = Object.fromEntries(out.scrolls.map(s => [s.name, fraction * s.over]));
      const frame = composedOf(live, live.elements, { scroll });
      const plain = composedOf({ ...before, screen_id: 'layout_without_map_art' }, before.elements, { scroll });
      expect(regions(frame), name).toEqual(regions(plain));
      const art = pictures(frame);
      expect(art.filter(a => a.startsWith(pack + 'road.')), name).toHaveLength(1);
      for (const a of art) seen.add(a);
      for (const { code, number } of LANDS) {
        const flag = frame.items.filter(i => i.kind === 'rect' && i.art?.address === pack + 'flag.land' + number + '.webp');
        expect(flag.length, name).toBeLessThanOrEqual(1);
        if (!flag.length) continue;
        const box = flag[0]!.rect;
        const seal = frame.controls.find(c => c.id === landControl(code) && c.name === 'flag ' + code);
        expect(seal, name).toBeDefined();
        // The visible seal is clipped by the viewport; its entire visible portion lies inside the ink box.
        expect(box.x).toBeLessThanOrEqual(seal!.drawn.x);
        expect(box.y).toBeLessThanOrEqual(seal!.drawn.y);
        expect(box.y + box.height).toBeGreaterThanOrEqual(seal!.drawn.y + seal!.drawn.height);
        expect(box.x + box.width).toBeGreaterThanOrEqual(seal!.drawn.x + seal!.drawn.width);
      }
    }
    expect(seen, name).toContain('assets/pictures/land1.webp');
    for (const { number } of LANDS.slice(1)) expect(seen, name).toContain(pack + 'ground.land' + number + '.webp');
    for (const { number } of LANDS) expect(seen, name).toContain(pack + 'flag.land' + number + '.webp');
  }
});

it('the painter asks for the fresh map once per place and draws one sprite per loaded picture, not a second plate', async () => {
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  const pixi = await import('pixi.js');
  const { ScreenPainter, STAND_IN_FACE } = await import('../../../src/ui/paint');
  const file = files.find(f => f.name === 'realm_save_a_computer.json')!.file;
  const live = bound(map, file, null, freshRunUi(), true, undefined, fresh);
  const art = composedOf(live).items.filter(i => i.kind === 'rect' && i.art &&
    (i.art.address.startsWith(pack) || i.art.address === 'assets/pictures/land1.webp'));
  const record = JSON.parse(readFileSync('public/' + pack + 'pack.json', 'utf8'));
  const asked: string[] = [];
  const kit = { register: NO_KIT, face: () => STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [],
    ask: (address: string) => { asked.push(address); }, texture: () => undefined };
  const screen = { items: art, controls: [], scrolls: [] };
  const cold = new ScreenPainter(kit);
  cold.show(screen, null, null);
  expect(asked).toEqual(pictures(screen));
  expect(asked).toHaveLength(LANDS.length * 3); // eight grounds, one road, seven clouds, eight standards
  cold.destroy();
  // Node has no GL context. Give Pixi textures of the measured sizes; read the real sprite tree.
  const hot = new ScreenPainter({ ...kit, texture: address => {
    const [width, height] = record.outputs[address.slice(pack.length)]?.size ?? [1672, 941];
    return new pixi.Texture({ source: new pixi.TextureSource({ width, height }) });
  } });
  hot.show(screen, null, null);
  const sprites = (root: InstanceType<typeof pixi.Container>): string[] =>
    root.children.flatMap(child => child instanceof pixi.Sprite ? [child.label] : sprites(child));
  expect(sprites(hot.root)).toEqual(asked);
  hot.destroy();
});

it('locked lands carry painted cloud; the next land lifts separately, and a fully open save has no cloud', () => {
  for (const of of files.filter(f => ['realm_save_a', 'fog_lifting', 'fully_open'].includes(f.moment))) {
    const view = of.moment === 'fully_open' ? open : of.moment === 'fog_lifting' ? afterLord : fresh;
    const live = bound(map, of.file, null, freshRunUi(), true, undefined, view);
    const layers = [...each(paintedMap(live).elements)].filter(el => !el.hidden);
    const locked = layers.filter(el => el.picture === pack + 'fog.webp');
    const lifts = layers.filter(el => el.picture?.startsWith(pack + 'lift.'));
    expect(locked, of.name).toHaveLength(view === open ? 0 : LANDS.length - (view === afterLord ? 2 : 1));
    expect(lifts, of.name).toHaveLength(view === afterLord ? 1 : 0);
    for (const layer of locked) expect(layer.name.endsWith(first.code)).toBe(false);
    if (lifts.length) expect(lifts[0]!.name.endsWith(next.code)).toBe(true);
    const art = pictures(composedOf(live));
    if (view === open) expect(art).not.toContain(pack + 'fog.webp');
    else {
      expect(art.indexOf(pack + 'fog.webp')).toBeGreaterThan(art.findIndex(a => a.startsWith(pack + 'road.')));
      expect(art.indexOf(pack + 'fog.webp')).toBeLessThan(art.findIndex(a => a.startsWith(pack + 'flag.')));
    }
    if (view === afterLord) expect(art).toContain(lifts[0]!.picture);
  }
});

it('each packed file is the measured working WebP, not the source PNG or a kit register alias', () => {
  const path = 'public/' + pack;
  const record = JSON.parse(readFileSync(path + 'pack.json', 'utf8'));
  expect(record.status).toBe('working');
  expect(Object.keys(record.outputs).length).toBeGreaterThan(LANDS.length);
  for (const [file, data] of Object.entries(record.outputs) as [string, { bytes: number; sha256: string }][]) {
    const sheet = record.sheets.find((s: { file: string }) => s.file === file);
    expect(sheet?.hold).toBe('menus');
    expect(file.toLowerCase().split(/[._-]/).some(part => LANDS.some(land => part === land.code.toLowerCase()))).toBe(false);
    const bytes = readFileSync(path + file);
    expect(bytes.subarray(8, 12).toString()).toBe('WEBP');
    expect(bytes.length).toBe(data.bytes);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(data.sha256);
  }
});

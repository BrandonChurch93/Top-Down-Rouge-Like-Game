// The page of tests/ui/stills/hold-check.mjs: the committed kit in a browser, on a WebGL canvas, with every second
// picture's row given the word "menus" by this check (the committed register may carry no word yet). Not a part
// of the site.
import { Application, Sprite } from 'pixi.js';
import type { Item } from '../../../src/ui/compose';
import { addressOf, addressesOf, COMMITTED, heldIn, type KitRegister } from '../../../src/ui/kit-register';
import { kitOf, ScreenPainter } from '../../../src/ui/paint';

const SIDE = 64;
const names = Object.keys(COMMITTED.parts).filter((name) => COMMITTED.parts[name]!.kind === 'piece' && COMMITTED.parts[name]!.px_per_pt === undefined).sort();
const menus = new Set(names.filter((_, i) => i % 2 === 1));
const register: KitRegister = { ...COMMITTED, parts: Object.fromEntries(Object.entries(COMMITTED.parts).map(([name, row]) => [name, menus.has(name) ? { ...row, hold: 'menus' } : { ...row, hold: 'run' }])) };

async function run(): Promise<Record<string, unknown>> {
  const app = new Application();
  await app.init({ width: SIDE * 16, height: SIDE * 8, preference: 'webgl', antialias: false });
  document.body.appendChild(app.canvas);
  const gl = (app.renderer as unknown as { gl: WebGLRenderingContext }).gl;
  let deleted = 0;
  const own = gl.deleteTexture.bind(gl);
  gl.deleteTexture = (texture) => { deleted += 1; own(texture); };
  const kit = kitOf(register);
  await kit.ready;
  const painter = new ScreenPainter(kit);
  app.stage.addChild(painter.root);
  const items: Item[] = names.map((part, i) => ({ kind: 'rect', rect: { x: (i % 16) * SIDE, y: Math.floor(i / 16) * SIDE, width: SIDE, height: SIDE }, fill: { color: 0x202020, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part, pt: 1 } }));
  const composed = { items, controls: [], scrolls: [] };
  const sprites = (): number => painter.root.children.filter((kid) => kid instanceof Sprite).length;
  const out: Record<string, unknown> = { rows: names.length, rows_menus: menus.size, pictures: addressesOf(register).length, let_go_in_a_ride: addressesOf(register).length - heldIn(register, 'run').length, faults_at_boot: kit.faults().length };
  painter.show(composed, null, null);
  app.render();
  out.sprites_before = sprites();
  const before = deleted;
  await kit.hold!('run');
  out.held_after_run = addressesOf(register).filter((address) => kit.texture(address) !== undefined).length;
  out.menus_only_held_after_run = [...menus].filter((name) => !heldIn(register, 'run').includes(addressOf(register.parts[name]!.file)) && kit.texture(addressOf(register.parts[name]!.file)) !== undefined).length;
  app.render();
  app.render();
  out.deleted_in_run = deleted - before;
  out.sprites_in_run = sprites();
  painter.show(composed, null, null);
  app.render();
  const mid = deleted;
  await kit.hold!('menus');
  painter.show(composed, null, null);
  app.render();
  out.deleted_at_menus = deleted - mid;
  out.sprites_after = sprites();
  out.held_after_menus = addressesOf(register).filter((address) => kit.texture(address) !== undefined).length;
  out.faults_at_end = kit.faults().length;
  // A second ride: the same again.
  const again = deleted;
  await kit.hold!('run');
  app.render();
  out.deleted_in_second_run = deleted - again;
  await kit.hold!('menus');
  painter.show(composed, null, null);
  app.render();
  out.sprites_at_end = sprites();
  return out;
}

(window as unknown as { result: Promise<Record<string, unknown>> }).result = run();

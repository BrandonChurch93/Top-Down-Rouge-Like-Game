// The dev page of the sheets: the test pack drawn at the size the rules give, in a window of the game.
// Everything it shows goes the way a painted thing will go: `enter(pack)` loads the sheets, a list of items
// asks `lookFor(kind, look, form)`, the painter answered lays frames by `lay` into a sink, and the sink's
// `picture` shows `frame(name)`. Only the sink is this page's own (the scene's comes with SEAM); it follows
// the scene's rulings on SEAM SHAPE dca88c53 (the whole frame at sx by sy L, the anchor in shares, not clamped).
// It reads no clock: what moves, moves by the `now` the still script gives.
import { Container, Graphics, Sprite } from 'pixi.js';
import type { WorldItem, WorldKind, WorldShape, WorldSink } from '../../../contracts/world';
import { createStage, finish } from '../../../core/renderer';
import { visibleArea } from '../../../core/window';
import settings from '../../../data/settings.json';
import { ANY, enter, entered, frame, frameInfo, lay, leave, lookFor, paint } from '../../index';

const number = (key: string): number => {
  const row = (settings as unknown as Record<string, { value?: unknown }>)[key];
  if (typeof row?.value !== 'number') throw new Error(`src/data/settings.json has no number "${key}"`);
  return row.value;
};

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const view = visibleArea(width, height, { areaL2: number('view_area_L2'), minAspect: number('view_min_aspect'), maxAspect: number('view_max_aspect') });
const top = new Container();
const world = new Container();
top.addChild(world);
world.position.set(width / 2, height / 2);

let pictures = 0;
let missing = 0;
const sink = (now: number): WorldSink => ({
  now,
  pointL: 1 / view.pxPerL,
  add(shape: WorldShape, x, y, sx, _sy, _rot, colour, alpha) {
    // the two shapes this page needs of the scene's: a round and its edge
    const g = new Graphics();
    if (shape === 'edge' || shape === 'edgeThin') g.circle(0, 0, 1).stroke({ width: 1.5 / (sx * view.pxPerL), color: colour, alpha });
    else g.circle(0, 0, 1).fill({ color: colour, alpha });
    g.position.set(x, y);
    g.scale.set(sx);
    world.addChild(g);
  },
  picture(name, x, y, sx, sy, rot, tint, alpha, ax, ay) {
    const texture = frame(name);
    if (!texture) { missing++; return; }
    const s = new Sprite(texture);
    s.anchor.set(ax ?? texture.defaultAnchor?.x ?? 0.5, ay ?? texture.defaultAnchor?.y ?? 0.5);
    s.position.set(x, y);
    s.scale.set(sx / texture.width, sy / texture.height);
    s.rotation = rot;
    s.tint = tint;
    s.alpha = alpha;
    world.addChild(s);
    pictures++;
  },
});

function item(kind: WorldKind, look: string, x: number, y: number, size: number, facing: 1 | -1 = 1, id = 0): WorldItem {
  return { kind, id, x, y, x2: 0, y2: 0, size, size2: 0, angle: 0, arc: 0, facing, look, form: 'regular', t: 0, value: 1, flags: 0 };
}

// The page's own painters, named for the pack: they stand in the register only while the pack does.
// The floor: the test tile over the whole view (the ground item's x2, y2 are the view's width and height).
paint('test', 'ground', ANY, ANY, (it, s) => {
  const tile = frameInfo('test-floor/tile');
  if (!tile) return;
  const x0 = Math.floor((it.x - it.x2 / 2) / tile.wL), x1 = Math.ceil((it.x + it.x2 / 2) / tile.wL);
  const y0 = Math.floor((it.y - it.y2 / 2) / tile.hL), y1 = Math.ceil((it.y + it.y2 / 2) / tile.hL);
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) lay(s, 'test-floor/tile', (i + 0.5) * tile.wL, (j + 0.5) * tile.hL);
});
// A thing that stands: its feet on its place, a soft shadow under it, the rules' round drawn over as an edge.
paint('test', 'prop', 'post', ANY, (it, s) => {
  lay(s, 'test-body/soft', it.x, it.y, 0.5);
  lay(s, 'test-body/post', it.x, it.y, 1, it.facing < 0);
  s.add('edge', it.x, it.y, it.size, it.size, 0, 0xffffff, 0.9);
});
paint('test', 'prop', 'disc', ANY, (it, s) => {
  lay(s, 'test-body/disc', it.x, it.y, it.size / number('enemy_light_body_radius_L'));
  s.add('edge', it.x, it.y, it.size, it.size, 0, 0xffffff, 0.9);
});

/** The list: the ground, then a row of each thing. Every size is a radius of src/data by its name. */
function list(): WorldItem[] {
  const out: WorldItem[] = [item('ground', '', 0, 0, 0)];
  (out[0] as { x2: number; y2: number }).x2 = view.widthL;
  (out[0] as { x2: number; y2: number }).y2 = view.heightL;
  const classes = ['fodder', 'light', 'medium', 'heavy', 'elite', 'giant'].map((c) => number(`enemy_${c}_body_radius_L`));
  const step = Math.min(2, (view.widthL - 2) / 8);
  const rowAt = (n: number) => (n - 1.5) * Math.min(3, view.heightL / 5);
  // 1: the disc at the classes' radii (the picture's rim lies on the rules' round at every size)
  classes.forEach((r, i) => out.push(item('prop', 'disc', (i - 2.5) * step, rowAt(0), r)));
  // 2: the look of the manifest, by the plain painter: eight things, each a frame on by its id; the right half looks left
  for (let i = 0; i < 8; i++) out.push(item('enemy', 'test_body', (i - 3.5) * step, rowAt(1), number('enemy_light_body_radius_L'), i < 4 ? 1 : -1, i));
  // 3: the same look at the classes' radii (a part's `unitL` scales it)
  classes.forEach((r, i) => out.push(item('enemy', 'test_body', (i - 2.5) * step, rowAt(2), r, 1, 0)));
  // 4: standing things on their feet, every second one mirrored
  for (let i = 0; i < 6; i++) out.push(item('prop', 'post', (i - 2.5) * step, rowAt(3) + 0.6, number('enemy_light_body_radius_L'), i % 2 ? -1 : 1));
  return out;
}

function draw(now: number): { pictures: number; missing: number; standIns: number } {
  for (const c of world.removeChildren()) c.destroy();
  world.scale.set(view.pxPerL);
  pictures = 0; missing = 0;
  let standIns = 0;
  const s = sink(now);
  for (const it of list()) {
    const painter = lookFor(it.kind, it.look, it.form);
    if (painter) painter(it, s);
    else { standIns++; if (it.kind !== 'ground') s.add('disc', it.x, it.y, it.size, it.size, 0, 0x8a8f98, 1); }
  }
  stage.renderer.render({ container: top });
  finish(stage);
  return { pictures, missing, standIns };
}

declare global { interface Window { sheetsDev: unknown } }
window.sheetsDev = {
  view,
  /** Load the test pack from `base` and draw; before it, and after `leave`, the stand-ins show. */
  enter: async (base: string) => enter('test', base),
  leave: () => leave('test'),
  entered: () => entered('test'),
  draw,
  png: (now: number) => { draw(now); return canvas.toDataURL('image/png'); },
};

// The marks' dev page of the cut (MARKS 22; src/contracts/world.ts, WorldItem.paintCut): a state drawn
// through the scene on the one render path of the build with the world's own painters (the door of
// src/world/index.ts, as the app calls it), three ways: `whole`, the picture as the game draws it today (no
// item carries the word: every mark painted whole at every wall); `cut`, the same picture with each mark of
// the rows `hazard` and `warning` handed the word by the page's stand-in for the scene's filling
// (dev/cut-of.ts); `bare`, the same picture with those two rows laid by nobody (a sheet's proof: what the
// marks alone change). The stills of dev/cut-still.mjs ask it for the same moment each way: what the sheet
// says of a mark it reads from those stills, never from this state.
// The page enters la1 (the only land with a pack). It reads no clock.
import { Container } from 'pixi.js';
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { createStage, finish } from '../../../core/renderer';
import { clipWalls } from '../../../sim/contract/index';
import type { State } from '../../../sim/contract/index';
import { createLevelScene } from '../../../scenes/level/index';
import { ANY, install, register } from '../../index';
import { hazard, warning } from '../paint';
import { paintCutOf } from './cut-of';
import { cutState } from './cut-state';
import type { CutAsked } from './cut-state';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
// THE PAGE HOLDS THE PICTURE STILL (MARKS 60): a strike shakes the picture (src/scenes/level/view.ts: "the
// picture moved and rolled about its centre"), and the sheet holds the DRAWN cut against the ring wall's face
// where the STATE holds it, so the player's Screen shake is handed as none here. A dev page's own setting:
// the game's is the player's (game-plan/GAME-PLAN-settings.md l.35).
const STILL = 0;
(scene as { setScreenShake?: (pct: number | null) => void }).setScreenShake?.(STILL);
let shown: State | null = null;

// The world's door, as the app calls it: the shared pack and la1's.
const door = install('/assets/');
const shared = await door.ready;
const land = await door.enter('LA1');

type Show = 'whole' | 'cut' | 'bare';
let show: Show = 'whole';
/** How many items were handed the word, and how many of each part, since the last load. */
const handed = { items: 0, rings: 0, boxes: 0, wedges: 0 };

const over = (base: WorldPainter): WorldPainter => (it, sink) => {
  if (show === 'bare') return;
  if (show === 'whole' || !shown) { base(it, sink); return; }
  const cut = paintCutOf(shown, it);
  if (!cut) { base(it, sink); return; }
  handed.items++;
  if (cut.ring) handed.rings++;
  handed.boxes += cut.boxes?.length ?? 0;
  handed.wedges += cut.wedges?.length ?? 0;
  base({ ...it, paintCut: cut } as WorldItem, sink);
};
register('hazard', ANY, ANY, over(hazard));
register('warning', ANY, ANY, over(warning));

function load(asked: CutAsked, how: Show) {
  const { state, tick } = cutState(asked, width / height);
  show = how;
  shown = state;
  handed.items = 0;
  handed.rings = 0;
  handed.boxes = 0;
  handed.wedges = 0;
  const v = state.view;
  scene.reset();
  if (asked.lay === 'wall') {
    state.clock.tick = 0;
    scene.tick(state, []);
    state.clock.tick = tick;
    state.clock.wave = tick;
    state.run.gateTick = tick;
  }
  scene.tick(state, []);
  const px = Math.max(width / v.w, height / v.h);
  const toPx = (x: number, y: number): { x: number; y: number } => ({ x: width / 2 + (x - v.x) * px, y: height / 2 + (y - v.y) * px });
  const ring = state.boss?.ring;
  return {
    pxPerL: px,
    // What the scene moved the last picture by, said and not trusted: none while the page holds it still.
    shake: (scene as { shake?: () => { x: number; y: number; roll: number; amplitudeL: number } }).shake?.() ?? null,
    enemies: state.enemies.length,
    hazards: state.hazards.filter((h) => h.phase !== 'spent').map((h) => ({ id: h.id, attack: h.attack, phase: h.phase, shape: h.shape.kind })),
    // The ring wall's face and the walls' bodies as the STATE holds them, in px of the page: what the sheet
    // holds the drawn cut against.
    ring: ring && ring.locked ? { ...toPx(ring.x, ring.y), r: ring.r * px } : null,
    walls: clipWalls(state).map((w) => {
      const s = w.shape;
      const hx = s.kind === 'capsule' ? s.hx : 0;
      const hy = s.kind === 'capsule' ? s.hy : 0;
      return { id: w.id, class: w.class, a: toPx(s.x - hx, s.y - hy), b: toPx(s.x + hx, s.y + hy), r: s.r * px };
    }),
  };
}

const cutDev = {
  width, height, shared, land,
  faults: (): readonly string[] => door.faults(),
  load,
  /** What the last picture handed: asked after `png`. */
  handed: (): { items: number; rings: number; boxes: number; wedges: number } => ({ ...handed }),
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(): string {
    if (!shown) throw new Error('Nothing is loaded: call cutDev.load first');
    handed.items = 0;
    handed.rings = 0;
    handed.boxes = 0;
    handed.wedges = 0;
    scene.draw(shown, 0.5);
    stage.renderer.render(top);
    finish(stage);
    return canvas.toDataURL('image/png');
  },
};

declare global {
  interface Window { cutDev: typeof cutDev }
}
window.cutDev = cutDev;

// Opened by hand: ?lay=wall&marks=tell&show=cut (and &clipped for the one clipped disc)
const q = new URLSearchParams(window.location.search);
if (q.get('lay') === 'wall') {
  load({ lay: 'wall', marks: (q.get('marks') ?? 'tell') as 'tell' | 'live', clipped: q.has('clipped') }, (q.get('show') ?? 'cut') as Show);
  cutDev.png();
}

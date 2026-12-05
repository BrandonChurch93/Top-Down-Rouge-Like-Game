// The marks' dev page of a pack under ice (BUILD-56 point 2; the lead's mail of Dec 4, 2026, 11:07 AM MT):
// two packs of twelve Gargoyle Hounds beside the rider, a ring through the one and a lane through the other,
// drawn through the scene on the one render path of the build with the world's own painters (the door of
// src/world/index.ts, as the app calls it), on the floor of any land. The stills of dev/pack-still.mjs ask
// it for the same moment with and without the marks, with and without the bodies, free and held: what the
// sheet says of a mark it reads from those stills, never from this state.
// Asked `lay: 'dense'`, it lays one pack in their place: the densest the rules leave, as many Boar Raiders as
// the window's cap, over the land's smallest mark (the manager's BUILD-57, 7 (a); dev/pack-places.ts).
//
// The bodies are la1's (the only land with a pack), so the page enters la1 whatever floor is asked: the
// floor is the state's own land's (the scene's stand-in by code for the lands that have no pack yet).
// The state it lays is dev/pack-state.ts's (no pixi there), so that the rides' measure can read under Node
// the very state these stills draw (dev/rides-cover.mjs --dense). It reads no clock.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { levels } from '../../../data/index';
import type { State } from '../../../sim/contract/index';
import { createLevelScene } from '../../../scenes/level/index';
import { install } from '../../index';
import { packState } from './pack-state';
import type { Asked } from './pack-state';
import type { CapName } from './pack-places';
import { makerIn } from './maker';
import { rimOver, rimsLaid } from './rim-over';
import type { RimShow } from './rim-over';
import type { RimLine } from './rim';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let shown: State | null = null;

// The world's door, as the app calls it: the shared pack and la1's (the pack's bodies are la1's).
const door = install('/assets/');
const shared = await door.ready;
const land = await door.enter('LA1');

/** How the cure's line is asked: with the mark's maker or as if nobody made it, and what is shown in its place. */
interface LineAsk { maker?: boolean; show?: RimShow }

/**
 * `line`: the cure's sheet alone (dev/rim-over.ts): each danger mark's rim laid again over the bodies, the
 * pale edge alone or the rim whole; null or absent, the picture as the game draws it.
 * `how`: `maker` false lays the line as if nobody made the mark (whole); `show` lays the maker's box or the
 * picture bare of the maker in the line's place (a sheet's proof). Left out: the line, less its maker.
 */
function load(asked: Asked, line: RimLine | null = null, how: LineAsk = {}): { land: string; enemies: number; hazards: number; makers: number; pxPerL: number; packs: { x: number; y: number }[] } {
  const { state, tick, at } = packState(asked, width / height);
  rimOver(line, how.maker === false ? null : (mark) => makerIn(state, mark), how.show ?? 'line');
  const v = state.view;
  scene.reset();
  state.clock.tick = 0;
  scene.tick(state, []);
  state.clock.tick = tick;
  state.clock.wave = tick;
  state.run.gateTick = tick;
  scene.tick(state, []);
  shown = state;
  const px = Math.max(width / v.w, height / v.h);
  return {
    land: asked.land, enemies: state.enemies.length, hazards: state.hazards.length,
    // The marks a body of this state made (the rules' word, Hazard.ownerId), by dev/maker.ts.
    makers: state.hazards.filter((h) => h.owner === 'enemies' && state.enemies.some((e) => e.id === h.ownerId)).length,
    pxPerL: px,
    packs: at.map((c) => ({ x: width / 2 + (c.x - v.x) * px, y: height / 2 + (c.y - v.y) * px })),
  };
}

const packDev = {
  width, height, shared, land,
  faults: (): readonly string[] => door.faults(),
  lands: (): string[] => levels.map((l) => l.code!),
  /** How many rims the cure's line laid over the bodies since the page began. */
  rimsLaid,
  load,
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(): string {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    scene.draw(shown, 0.5);
    stage.renderer.render(top);
    finish(stage);
    return canvas.toDataURL('image/png');
  },
};

declare global {
  interface Window { packDev: typeof packDev }
}
window.packDev = packDev;

// Opened by hand: ?land=LA5&pack=held&marks=tell (and &lay=dense&cap=cap_computer for the densest pack;
// &lay=thin for the thin pack; &lay=slabs&pack=none for the Archon's slabs; &line=pale or &line=whole for the cure's line)
const q = new URLSearchParams(window.location.search);
if (q.has('land')) {
  load({
    land: q.get('land')!, pack: (q.get('pack') ?? 'free') as Asked['pack'], marks: (q.get('marks') ?? 'tell') as Asked['marks'],
    lay: (q.get('lay') ?? 'pair') as NonNullable<Asked['lay']>, ...(q.has('cap') ? { cap: q.get('cap') as CapName } : {}),
  }, q.has('line') ? q.get('line') as RimLine : null);
  packDev.png();
}

// Private boundary: a press where Reroll stood is not a second choice.
// Observe the same submitted pages as the independent C12 switch probe.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import styles from '../../src/data/ui/styles.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { parsePaint } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { PAD, fixedPlaces } from '../../src/app/inputs/gamepad';
import { groundOf } from '../../src/app/inputs/mouse';

import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { loadedLayout } from '../../src/ui/layouts';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, ticksOf } from '../../src/sim/contract/index';

const sink = vi.hoisted(() => ({ renders: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange() {} },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
vi.mock('../../src/app/world', async load => {
  const real = await load<typeof import('../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});



const pair = [FIRST_CARD, CARD_TOOLS];
const width = 960, height = 540;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];

const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const same = (a: Rect, b: Rect) => coords(a).every((v, i) => near(v, coords(b)[i]));



for (const calm of [false,true]) it('Xbox A, former Reroll then Face calm='+calm,async () => {
  const gold = parsePaint(styles.focus_ring.gold)!;
  expect(COMMITTED_FAULTS).toEqual([]);
  let button = -1, polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    polls++;
    return [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: i === button, touched: i === button, value: Number(i === button) })) }];
  } });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});


  const pointer = (kind: 'down'|'up'|'move', x:number, y:number) => {
    const e = Object.assign(new Event('pointer'+kind,{cancelable:true}),{
      pointerType:'mouse',pointerId:1,isPrimary:true,clientX:x,clientY:y,
      button:kind==='move'?-1:0,buttons:kind==='down'?1:0,movementX:0,movementY:0,
    });
    Object.defineProperty(e,'timeStamp',{value:time+0.1});
    (kind==='down'?canvas:win).dispatchEvent(e);
    return e.defaultPrevented;
  };
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };

  const press = (b: number) => {
    const n = polls;
    button = b;
    frame();
    expect(polls).toBeGreaterThan(n);
  };
  const picks = () => c.replay()!.inputs.filter(k => k.type === 'pick');
  const credits = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
  const saved = () => saves.account().first_ride.filter(k => pair.includes(k));

  const faults: string[] = [];

  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(150);
    await saves.retry();
    await game.draw();
    frame();
    const layout=c.layout();
    expect([layout.family,layout.widthPx,layout.heightPx,c.window().deviceScale,c.window().touch,c.store.textSizePct(),
      c.options().reduceMotion,c.store.setting('mouse_control_mode'),c.bindings().prompts,fixedPlaces(c.bindings().prompts).confirm])
      .toEqual(['computer',960,540,1,false,150,calm,'face','xbox',PAD.a]);
    press(PAD.a);
    button=-1;
    const span = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const from = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(from), land = ticksOf(from + settingNumber('level_up_choice_fly_s'));
    const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    expect([span,choice,fly,land]).toEqual([calm ? 24 : 48,24,8,23]);
    async function reach() {
      for (let i=0;i<handLimit();i++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), h = state?.run.overlay;
        if (state && h?.kind === 'hand') return {state,h};
      }
      throw Error('No earned hand');
    }
    const {state,h} = await reach();
    const tick = state.clock.tick, charges = structuredClone(state.charges), id = first[1];
    const gear = () => state.build.weapons.map(w => [w.item,w.rank]);
    const prior = gear();
    expect([tick,h.handNo,h.op,h.cards.map(k=>k.item),prior,picks(),credits(),saved(),c.ui().lesson?.device])
      .toEqual([555,1,1,first,[['greatsword',1]],[],[],[],'controller']);
    const homes = loadedLayout('hud','hud_wave','computer',150)!.elements
      .filter(e=>/^(weapon|relic) slot [1-6]$/.test(e.name)).map(e=>{
        const [x,y,width,height] = e.box! as [number,number,number,number];
        return pinnedRect(layout,{x,y,width,height},'top_left');
      });
    expect(homes).toHaveLength(12);
    const slot = homes[1];
    const expectedEnd = { x:52, y:66, width:30, height:30 };

    for(let j=0;j<span;j++) frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    const reroll=sink.rendered!.controls.find(k=>k.id==='run.card.tool_reroll'&&k.enabled&&!k.unseen)!;
    const x=reroll.drawn.x+reroll.drawn.width/2, y=reroll.drawn.y+reroll.drawn.height/2;
    expect(inside({x,y,width:0.01,height:0.01},reroll.hit)).toBe(true);
    press(PAD.right); press(-1);
    expect(game.focus()).toBe('card:1');
    press(PAD.a); press(PAD.a);
    const gate=state.run.gateTick;
    const art=()=>sink.rendered!.items.flatMap(i=>i.kind!=='text'&&i.alpha>0&&i.art?.address===itemAddress(id)?[i]:[]);
    expect(art()).toHaveLength(1);
    const origin=art()[0].rect;
    button=-1;
    const records: unknown[]=[];
    for(let n=0;n<choice;n++){
      const prevented=n===12?pointer('down',x,y):n===13?pointer('up',x,y):null;
      const f=sink.renders;
      frame();
      const m=c.ui().handMoment, images=art();
      const ink=sink.rendered!.items.flatMap(i=>i.kind!=='text'&&i.alpha>0?[i]:[]);
      const strokes=ink.filter(i=>!i.piece&&i.stroke?.color===gold.color&&i.stroke.alpha>0&&same(i.rect,slot)
        &&i.strokeW===styles.focus_ring.gold_w*layout.scale&&i.alpha*i.stroke.alpha===gold.alpha);
      const caps=ink.filter(i=>/^(cap|key)\./.test(i.piece?.part??'')).length;
      const t=(n-fly)/(land-fly), share=t*t*(3-2*t), copy=images[1];
      const alpha=calm?Math.max(0,1-n/fade):m?.parts.cards[1]?.light??1;
      if(m?.name!=='choice'||m.by!=='pick'||m.chosen!==1||m.step!==n||sink.renders!==f+1
        ||state.clock.tick!==tick||state.run.gateTick!==gate||picks().length||credits().length||saved().length
        ||state.stats.cards||JSON.stringify(gear())!==JSON.stringify(prior)||JSON.stringify(charges)!==JSON.stringify(state.charges))
        faults.push('state '+n);
      if(images.length!==Number(alpha>0)+Number(!calm&&n>=fly)||strokes.length!==Number(calm)
        ||(alpha>0&&(!images[0]||!same(images[0].rect,origin)||!near(images[0].alpha,alpha)))
        ||(!calm&&n>=fly&&(!copy||copy.alpha!==1||copy.art?.darken!==0||!coords(copy.rect).every((v,i)=>
          near(v,coords(origin)[i]+share*(coords(expectedEnd)[i]-coords(origin)[i])))))) faults.push('picture '+n);
      records.push([n,m?.step,prevented,images.map(i=>coords(i.rect)),strokes.length,caps]);
    }
    frame();
    const hud={screen:c.screen().id,tick:state.clock.tick,gate:state.run.gateTick,gear:gear(),cards:state.stats.cards,
      charges:structuredClone(state.charges),picks:picks(),credits:credits(),saved:saved(),art:art().map(i=>coords(i.rect)),face:c.faceLaid()};
    const cursor=c.replay()!.inputs.length;
    const aim={x:805,y:235};
    const target=groundOf(aim,canvas,state.view);
    const dx=target.x-state.rider.pos.x,dy=target.y-state.rider.pos.y,k=STEER_GRID/Math.hypot(dx,dy);
    const expected={side:Math.sign(dx),x:Math.round(dx*k)+0,y:Math.round(dy*k)+0};
    pointer('move',aim.x,aim.y);
    frame();
    const inputs=c.replay()!.inputs.slice(cursor);
    console.log('BOUND13780',JSON.stringify({calm,tick,gate,x,y,origin,records,hud,aim,expected,actual:c.faceLaid(),inputs,faults}));
    expect([hud.screen,hud.tick,hud.gate,hud.gear,hud.cards,hud.charges,hud.picks,hud.credits,hud.saved,hud.art])
      .toEqual(['hud',tick+1,gate+1,[...prior,[id,1]],1,charges,[{type:'pick',position:1,tick:gate}],
        [FIRST_CARD],[FIRST_CARD],[coords(expectedEnd)]]);
    expect([c.faceLaid(),state.clock.tick,state.stats.cards,state.charges,picks(),state.build.relics])
      .toEqual([expected,tick+2,1,charges,hud.picks,[]]);
    expect(inputs.filter(i=>i.type==='face')).toEqual([{type:'face',tick:gate+1,...expected}]);
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown=sink.rendered=null;
    vi.unstubAllGlobals();
  }
},RIDES_LOOP_MS);

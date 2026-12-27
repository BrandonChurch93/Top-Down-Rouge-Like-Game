// Earned keyboard pick; distinguish a lost submission from a changed input owner and verify the return to live aim.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import styles from '../../src/data/ui/styles.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { parsePaint, DIM_LAYER } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { groundOf, mouseRamp } from '../../src/app/inputs/mouse';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { words } from '../../src/ui/words';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const pair = [FIRST_CARD, CARD_TOOLS];
const width = 960, height = 540;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];

const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const same = (a: Rect, b: Rect) => coords(a).every((v, i) => near(v, coords(b)[i]));


const routes = ['keys-still','keys-mouse'] as const;
type Route = typeof routes[number];
for (const calm of [false, true]) {
  for (const route of routes) {
    describe('C12 ' + route + ' calm=' + calm, () => {
      let result: Awaited<ReturnType<typeof ride>>;
      beforeAll(async () => { result=await ride(calm,route); },RIDES_LOOP_MS);
      it('holds the pulse, flight or lit slot, lesson and single grant to HUD', () => {
        expect(result.faults).toEqual([]);
      });
      it('counts live mouse travel and records only the expected facing input', () => {
        expect(result.hudFace).toBeNull();
        expect(result.samples).toHaveLength(route==='keys-still'?2:1);
        for (const s of result.samples) {
          if (s.anchor) {
            expect([s.actual,s.faces]).toEqual([null,[]]);
          } else {
            expect(s.distance).toBeGreaterThan(s.deadPx);
            expect([s.actual,s.faces]).toEqual([s.expected,[{type:'face',tick:s.gate,...s.expected}]]);
          }
          expect(s.after).toEqual(s.wanted);
        }
      });
    });
  }
}
async function ride(calm: boolean, route: Route) {
  const gold = parsePaint(styles.focus_ring.gold)!;
  expect(COMMITTED_FAULTS).toEqual([]);
  let polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => { polls++; return []; } });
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

  const events: string[] = [];
  const key = (code: string, type = 'keydown') => {
    const e = Object.assign(new Event(type, { cancelable: true }), { code, repeat: false, shiftKey: false });
    win.dispatchEvent(e);
    events.push(type + ':' + code + ':' + e.defaultPrevented);
  };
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

  const picks = () => c.replay()!.inputs.filter(k => k.type === 'pick');
  const credits = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
  const saved = () => saves.account().first_ride.filter(k => pair.includes(k));

  const faults: string[] = [];
  const tag = route + ':' + (calm ? 'calm' : 'full');
  const check = (at: string, ok: boolean, why: string) => { if (!ok) faults.push(at + ':' + why); };
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(150);
    await saves.retry();
    await game.draw();
    frame();
    const layout = c.layout();
    expect([layout.family, layout.widthPx, layout.heightPx, layout.scale, c.window().deviceScale, c.window().touch,
      c.store.textSizePct(), c.options().reduceMotion, c.screen().id]).toEqual(['computer',960,540,0.5,1,false,150,calm,'title']);
    key('Enter'); key('Enter','keyup');
    const pulse=ticksOf(settingNumber('level_up_choice_pulse_s'));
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
      .toEqual([555,1,1,first,[['greatsword',1]],[],[],[],'keys']);
    const homes = loadedLayout('hud','hud_wave','computer',150)!.elements
      .filter(e=>/^(weapon|relic) slot [1-6]$/.test(e.name)).map(e=>{
        const [x,y,width,height] = e.box! as [number,number,number,number];
        return pinnedRect(layout,{x,y,width,height},'top_left');
      });
    expect(homes).toHaveLength(12);
    const slot = homes[1];
    const expectedEnd = { x:52, y:66, width:30, height:30 };
    let last = sink.renders, lastPoll = polls;
    const steps: number[] = [];
    const shot = (at: string) => {
      const p = sink.rendered!, m = c.ui().handMoment;
      const ink = p.items.flatMap(i=>i.kind !== 'text' && i.alpha>0?[i]:[]);
      const text = p.items.flatMap(i=>i.kind === 'text' && i.alpha*i.color.alpha>0 && i.sizePx>0?[i]:[]);
      const labels = text.filter(i=>clean(i.text)===clean(words('run.card.badge_new'))).length;
      const faces = ink.filter(i=>i.piece?.part.startsWith('card.frame.')).length;
      const plates = ink.filter(i=>i.piece?.part==='plate.lesson');
      const taught = pair.filter(k=>text.some(i=>clean(i.text)===clean(words(k))&&plates.some(b=>inside(i.rect,b.rect))));
      const caps = ink.filter(i=>/^(cap|key)\./.test(i.piece?.part??'')).map(i=>[i.piece?.part,
        text.filter(t=>inside(t.rect,i.rect)).map(t=>clean(t.text)),coords(i.rect),i.alpha,p.items.indexOf(i)]);
      const slots = ink.filter(k=>k.piece?.part==='slot.hud'||k.piece?.part==='slot.hud.final');
      const fixed = slots.length===12 && slots.every((k,i)=>same(k.rect,homes[i])&&k.alpha===1);
      const filled = ink.filter(i=>i.piece?.part==='pips'&&i.piece.state==='diamond filled'&&inside(i.rect,slot)).length;
      const dim = p.items.findIndex(i=>i.kind==='rect'&&i[DIM_LAYER]);
      const rings = ink.filter(i=>!i.piece && i.stroke?.color===gold.color && i.stroke.alpha>0 && i.strokeW>0 && same(i.rect,slot));
      const lit = rings.length===1 && rings[0].strokeW===styles.focus_ring.gold_w*layout.scale
        && rings[0].alpha*rings[0].stroke!.alpha===gold.alpha && p.items.indexOf(rings[0])>dim;
      const art = ink.filter(i=>i.art?.address===itemAddress(id));
      const details = art.map(i=>({box:coords(i.rect),alpha:i.alpha,dark:i.art?.darken,fit:i.art?.fit,order:p.items.indexOf(i),
        clear:inside(i.rect,layout.safe)&&(!i.clip||inside(i.rect,i.clip))&&!i.fade&&!i.ends&&!i.turn,
        cover:ink.filter(k=>p.items.indexOf(k)>p.items.indexOf(i)&&inside(i.rect,k.rect)&&(k.art||k.fill?.alpha===1)).length}));
      const renders = sink.renders-last, reads = polls-lastPoll;
      console.log('SW13813', JSON.stringify({tag,at,frame:sink.renders,renders,reads,polls,pulses:m?.parts.cards.map(k=>k.pulse),faceBoxes:ink.filter(i=>i.piece?.part.startsWith("card.frame.")).map(i=>coords(i.rect)),events:events.splice(0),
        tick:state.clock.tick,gate:state.run.gateTick,screen:c.screen().id,m:m?.name,step:m?.step,chosen:m?.chosen,
        flight:m?.parts.flight,slotLit:m?.parts.slotLit,owner:c.ui().lesson?.device,prompts:c.bindings().prompts,
        lost:c.ui().controllerLost,focus:c.ui().handFocus,due:at==='rest'?firstHandLesson(state,c.ui()):undefined,
        light:m?.parts.cards[1]?.light,pair:c.handSubmittedPair(),before:c.ui().handLessonBefore,
        labels,faces,taught,caps,details,fixed,w2:slots[1]?.rect,filled,lit,strokes:rings.length,dim,
        gear:gear(),relics:state.build.relics,charges:state.charges,cards:state.stats.cards,picks:picks(),seen:credits(),saved:saved()}));
      if (at.startsWith('C')||at==='hud') {
        check(at,renders===1,'renders='+renders);
        check(at,reads>0,'no gamepad poll');
      }
      last=sink.renders; lastPoll=polls;
      check(at,fixed,'moved rack');
      check(at,eq(charges,state.charges)&&state.build.relics.length===0,'charges/relics');
      if (at!=='hud') {
        check(at,labels===faces,'New='+labels+'/'+faces);
        check(at,state.clock.tick===tick&&state.stats.cards===0&&eq(gear(),prior)&&!picks().length&&!filled,'premature grant');
        check(at,!credits().length&&!saved().length,'early credit');
      }
      return {art,details,lit,filled,taught,frames:ink.filter(i=>i.piece?.part.startsWith('card.frame.')).map(i=>i.rect)};
    };
    for (let n=0;n<span;n++) {
      expect(c.ui().handMoment).toMatchObject({name:'entrance',step:n});
      frame();
    }
    expect(c.ui().handMoment?.name).toBe('rest');
    const rest=shot('rest');
    check('rest',eq(rest.taught,[FIRST_CARD]),'lesson');
    key('Digit2'); frame();
    const held=shot('held');
    expect(c.ui().handMoment?.name).toBe('rest');
    expect(held.art).toHaveLength(1);
    const origin=held.art[0].rect, gate=state.run.gateTick;
    check('held',eq(held.taught,[FIRST_CARD]),'lesson');
    key('Digit2','keyup');
    for (let n=0;n<choice;n++) {
      const at='C'+n;
      if (route==='keys-mouse'&&(n===12||n===13)) {
        const kind=n===12?'down':'up';
        const hits=sink.rendered!.controls.filter(k=>!k.unseen&&inside({x:2,y:2,width:0.01,height:0.01},k.hit));
        check(at,hits.length===0,'nonempty click');
        events.push(kind+':2,2:'+pointer(kind,2,2));
      }
      frame();
      const got=shot(at), m=c.ui().handMoment;
      if (m?.name==='choice'&&m.step!==null) steps.push(m.step);
      check(at,m?.name==='choice'&&m.step===n&&m.steps===choice&&m.by==='pick'&&m.chosen===1,'choice step');
      check(at,state.run.gateTick===gate,'gate');
      check(at,m?.parts.flight===(!calm&&n>=fly&&n<land?(n-fly)/(land-fly):null)&&m?.parts.slotLit===calm,'motion state');
      const beat=!calm&&n<pulse?n/pulse:null;
      check(at,eq(m?.parts.cards.map(k=>k.pulse),[null,beat,null]),'pulse');
      const frameBox=got.frames.find(r=>inside(origin,r));
      if (!calm || n<fade) check(at,!!frameBox && (beat!==null&&beat>0
        ? frameBox.width>held.frames[1].width : same(frameBox,held.frames[1])),'submitted pulse');
      check(at,got.lit===calm,'slot stroke');
      const alpha=calm?Math.max(0,1-n/fade):(m?.parts.cards[1]?.light??1);
      const expected=Number(alpha>0)+Number(!calm&&n>=fly);
      check(at,got.art.length===expected,'art='+got.art.length+'/'+expected);
      if (alpha>0) check(at,!!got.art[0]&&same(got.art[0].rect,origin)&&near(got.art[0].alpha,alpha),'source');
      if (!calm&&n>=fly) {
        const t=(n-fly)/(land-fly), k=t*t*(3-2*t), cue=got.details[1];
        check(at,!!cue&&cue.alpha===1&&cue.dark===0&&cue.fit==='contain'&&cue.clear&&!cue.cover&&cue.order>got.details[0].order
          &&cue.box.every((v,i)=>near(v,coords(origin)[i]+k*(coords(expectedEnd)[i]-coords(origin)[i]))),'bright trajectory');
      }
    }
    frame();
    const hud=shot('hud');
    const missing=Array.from({length:choice},(_,i)=>i).filter(i=>!steps.includes(i));
    const repeats=steps.length-new Set(steps).size;
    check('hud',c.screen().id==='hud'&&state.run.overlay===null&&c.ui().handMoment===null
      &&state.clock.tick===tick+1&&state.run.gateTick===gate+1&&state.stats.cards===1,'handoff');
    check('hud',hud.art.length===1&&same(hud.art[0].rect,expectedEnd)&&inside(hud.art[0].rect,slot)&&hud.art[0].alpha===1&&hud.filled===1,'landing');
    check('hud',eq(gear(),[...prior,[id,1]])&&picks().length===1&&picks()[0].position===1&&picks()[0].tick===gate,'pick');
    check('hud',eq(credits(),[FIRST_CARD])&&eq(saved(),[FIRST_CARD]),'credit');
    const hudFace=c.faceLaid();
    const points=route==='keys-still'?[{x:805,y:235},{x:155,y:320}]:[{x:805,y:235}];
    const samples=points.map((aim,i)=>{
      const anchor=route==='keys-still'&&i===0, prev=points[i-1]??{x:2,y:2};
      const distance=anchor?0:Math.hypot(aim.x-prev.x,aim.y-prev.y);
      const deadPx=mouseRamp(c.data).deadzoneL*canvas.width/state.view.w;
      const target=groundOf(aim,canvas,state.view), cursor=c.replay()!.inputs.length;
      const dx=target.x-state.rider.pos.x,dy=target.y-state.rider.pos.y,k=STEER_GRID/Math.hypot(dx,dy);
      const expected={side:Math.sign(dx),x:Math.round(dx*k)+0,y:Math.round(dy*k)+0};
      const prevented=pointer('move',aim.x,aim.y);
      frame();
      const faces=c.replay()!.inputs.slice(cursor).filter(i=>i.type==='face');
      const after=structuredClone([state.clock.tick,state.stats.cards,state.charges,picks(),state.build.relics,gear()]);
      const wanted=[tick+2+i,1,charges,[{type:'pick',position:1,tick:gate}],[],[...prior,[id,1]]];
      check('live'+i,eq(after,wanted),'grant or timing');
      return {anchor,aim,expected,actual:c.faceLaid(),gate:gate+1+i,faces,distance,deadPx,prevented,after,wanted};
    });
    console.log('END13813',JSON.stringify({tag,tick,gate,origin,slot,missing,repeats,pulse,hudFace,samples,faults}));
    return {hudFace,samples,faults};
  } finally {
    game.destroy();
    sink.shown=sink.rendered=null;
    vi.unstubAllGlobals();
  }
}

// 12470: a slide retires the tap before lift. A due zero-step draw
// must keep just the three tags. Stage boundary as in 12257: inspect
// submitted compositions, not GPU pixels or a cached screen.
import { words } from '../../src/ui/words';
import { itemAddress } from '../../src/ui/item-art';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { PANE } from '../../src/ui/binders/hand-detail';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import type { Rect } from '../../src/ui/window-rule';

const sink = vi.hoisted(() => ({ renders: 0, waits: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange() {} },
    gl: { isContextLost: () => false },
  }),
  finish() { sink.waits++; },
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

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const deal = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const flat = (r: Rect) => [r.x, r.y, r.width, r.height];


function snapshot({ items, controls }: Composed, safe: Rect) {
  const clear = (i: Composed['items'][number]) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const slots = pieces('slot.hud');
  expect(slots.every(i => clear(i) && i.alpha === 1)).toBe(true);
  const wordsOf = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = wordsOf('run.card.badge_new');
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:') && c.name !== PANE).map(c => {
    const b = c.drawn;
    const visible = labels.filter(i => clear(i) && i.color.alpha === 1 && !i.fade && !i.ends && (i.fit ?? 1) >= 1
      && i.rect.x >= b.x && i.rect.x + i.rect.width <= b.x + b.width
      && i.rect.y < b.y && i.rect.y + i.rect.height > b.y);
    const rim = visible.filter(i => i.alpha === 1);
    return { name: c.name, box: flat(b), rim: rim.length, visible:visible.length, interior: labels.filter(i => inside(i.rect, b)).length };
  });
  return {
    slots: slots.map(i => flat(i.rect)), faces, labels: labels.map(i => flat(i.rect)),
    rank: pieces('pips').filter(i => slots[1] && inside(i.rect,slots[1].rect) && clear(i)).map(i=>i.piece?.state),
    shields: items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress('iron_bulwark') && i.alpha > 0
      ? [{box: flat(i.rect), alpha:i.alpha, bright: i.alpha===1 && !i.art.darken && i.art.fit==='contain' && clear(i)}] : []),
    printed: pair.flatMap(key => wordsOf(key).map(() => key)),
  };
}

it.each(['mixed slide', 'mixed lift only', 'touch slide', 'slide cancel', 'early slide', 'slide back', 'second touch',
  'quick paid flight'])('first Reroll: %s', async route => {
  const pct = 125;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 3800;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  // Number the first land wait 295. The zero frame is 296. Use absolute
  // picture times, not rounded increments: 997 and 998 share a gate.
  let picture: number | null = null;
  let phase = 0;
  const frame = () => {
    const n = sink.renders, waits = sink.waits;
    if (picture === null) time += 1000 / 60;
    else {
      picture++;
      const at = picture * 1000 / 60 + phase;
      if (!(at > time)) throw new Error('Nonmonotone fixture clock');
      time = at;
    }
    next(time);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
    if (sink.waits !== waits) {
      if (picture !== null) throw new Error('Ride clock restarted');
      picture = 295;
    }
  };
  const find = (id: string, enabled = true) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id && t.name !== PANE);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };

  const log = (at: string, data: unknown) => console.log('slide12470', JSON.stringify({route,at,data}));
  type Point = [number, number];
  let pointerId = 0;
  const emit = (type: string, [clientX,clientY]: Point) => {
    const held = type === 'pointerdown' || type === 'pointermove';
    const ev = Object.assign(new Event(type, {cancelable: type !== 'pointerleave'}), {
      clientX,clientY,pointerId,pointerType:'touch',isPrimary:true,buttons:held ? 1 : 0,
      button:type === 'pointerdown' || type === 'pointerup' ? 0 : -1,
    });
    Object.defineProperty(ev, 'timeStamp', {value:time + (type === 'pointerleave' ? .7 : .5)});
    (type === 'pointerdown' ? canvas : type === 'pointerleave' ? doc.documentElement : win).dispatchEvent(ev);
  };
  const down = (p: Point) => { pointerId++; emit('pointerdown',p); };
  const up = (p: Point) => { emit('pointerup',p); emit('pointerleave',p); };
  const center = (b: Rect): Point => [b.x+b.width/2,b.y+b.height/2];
  const target = (id: string) => {
    const p=center(find(id).hit);
    log('target',{id,p});
    return p;
  };
  const settle = async () => { await game.draw(); for(let i=0;i<3;i++) frame(); };
  const tap = async (id: string) => { const p=target(id); down(p); frame(); up(p); await settle(); };
  try {
    await game.draw();
    frame();
    expect([c.screen().id,c.state(),c.store.textSizePct(),c.layout().family,c.window().touch,c.window().deviceScale,
      c.layout().widthPx,c.layout().heightPx,c.store.cardInputDelayS()])
      .toEqual(['title',null,100,'ipad',true,1,1024,768,.35]);

    for(let i=0;i<3;i++) frame();
    await tap('settings');
    await tap('menu.settings.group_display');
    down([305,602]); frame();
    for(let i=1;i<=6;i++){ emit('pointermove',[305,602-i*42]); frame(); }
    up([305,350]);
    await settle();
    await tap('setting:text_size_pct:more');
    await tap('back');
    expect([c.screen().id,c.store.textSizePct(),c.options().cardInputDelayS]).toEqual(['title',pct,.35]);
    if (route !== 'touch slide') for (const type of ['keydown','keyup']) {
      let reads=0;
      const e=Object.assign(new Event(type,{cancelable:true}),{
        key:'a',keyCode:65,which:65,repeat:false,altKey:false,ctrlKey:false,metaKey:false,shiftKey:false,
      });
      Object.defineProperties(e,{code:{get(){ reads++; return 'KeyA'; }},timeStamp:{value:time+(type==='keydown'?.25:.75)}});
      win.dispatchEvent(e);
      log(type,{reads,screen:c.screen().id,prevented:e.defaultPrevented});
      expect(reads).toBeGreaterThan(0);
      expect(c.screen().id).toBe('title');
    }
    frame();
    const ride=target('menu.title.ride');
    down(ride); frame(); up(ride);
    for(let n=0;n<handLimit();n++){
      if(c.asking() || game.world().entering) await game.draw();
      frame();
      if(picture === 995) break;
      if(c.state()?.run.pause || c.state()?.run.end) throw new Error('ride interrupted');
    }
    const state=c.state()!, h=state?.run.overlay;
    if(h?.kind!=='hand') throw new Error('no earned hand');
    const gate = () => state.run.gateTick;
    const tool = target('run.card.tool_reroll');
    const pure = route === 'touch slide';
    // The paired touch offer uses a different enabled tool strip.
    if (pure) expect(flat(find('run.card.tool_reroll').hit)).toEqual([48.5,649.438,56,60.5]);
    else expect(flat(find('run.card.tool_reroll').hit)).toEqual([358,665,56,60.5]);
    expect([picture,gate(),state.clock.tick,h.handNo,h.level,h.op,h.cards.map(k=>k.item),
      h.cards.map(k=>k.isNew),state.charges.reroll,tool,c.store.textSizePct(),c.store.setting('frame_cap')])
      .toEqual([995,671,621,1,2,1,deal,[true,true,true],1,pure ? [76.5,679.688] : [386,695.25],125,60]);
    const blank = (x:number):Point => {
      const y=695.25;
      expect(sink.rendered!.controls.filter(({unseen,hit:b})=>!unseen && x>=b.x && x<b.x+b.width
        && y>=b.y && y<b.y+b.height).map(t=>t.id),'blank at '+x).toEqual([]);
      return [x,y];
    };
    const owned = () => [state.run.overlay,state.charges,state.stats.cards,state.build.weapons,state.build.relics];
    const original = structuredClone(owned());
    const homes = [104,154].flatMap(y=>Array.from({length:6},(_,i)=>[10+48*i,y,44,44]));
    const errors: unknown[] = [];
    let paints = 0;
    const lessons = () => [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => pair.includes(k)));
    const inspect = (at:string, expected?:number) => {
      paints++;
      const page=snapshot(sink.rendered!,c.layout().safe);
      const actions=c.replay()!.inputs.filter(a=>['pick','reroll','skip','banish','hold'].includes(a.type));
      const marks=page.faces.map(f=>[f.rim,f.interior]);
      const detail=c.ui().handDetail ?? null;
      const trace={at,picture,G:gate(),T:state.clock.tick,marks,count:page.labels.length};
      log(at,{...trace,time,submit:sink.renders,pointerId,detail,op:h.op,charges:state.charges,actions,
        device:c.ui().lesson?.device,paired:c.handSubmittedPair(),...page});
      if(expected!==undefined) expect.soft(gate(),at).toBe(expected);
      expect([c.state()===state,owned(),actions,state.clock.tick,c.ui().handMoment?.name,detail],at)
        .toEqual([true,original,[],621,'rest',null]);
      expect([page.slots,page.faces.map(f=>f.name)],at).toEqual([homes,deal.map(n=>'card '+n)]);
      expect([page.printed,c.handSubmittedPair(),c.ui().lesson?.device,lessons()],at)
        .toEqual([pure ? pair : [FIRST_CARD],pure,'touch',[[],[]]]);
      if(page.labels.length!==3 || marks.some(([rim,body])=>rim!==1 || body!==0)) errors.push(trace);
    };
    inspect('ready',671);
    down(tool);
    if (route === 'early slide') emit('pointermove',blank(325));
    frame(); inspect('down',673);
    frame(); inspect('held',674);
    const slide = route !== 'mixed lift only';
    if(slide && route !== 'early slide') emit('pointermove',blank(325));
    frame(); inspect('first blank or held',674);
    if(slide) emit('pointermove',blank(230));
    frame(); inspect('second blank or held',676);
    if (route === 'second touch') {
      // The foreign contact interrupts proof. It must not replace the
      // retired tap, even if the first finger returns to the tool.
      for (const type of ['pointerdown','pointercancel']) {
        win.dispatchEvent(Object.assign(new Event(type), { pointerId:pointerId+1, pointerType:'touch',
          isPrimary:false, clientX:tool[0], clientY:tool[1], button:0, buttons:type==='pointerdown'?1:0 }));
      }
      up(tool);
      for (let i=0; i<40; i++) {
        frame();
        expect([owned(),c.replay()!.inputs.filter(a=>['pick','reroll','skip','banish','hold'].includes(a.type)),
          state.clock.tick,c.ui().handMoment?.name,c.ui().handDetail ?? null,lessons()])
          .toEqual([original,[],621,'rest',null,[[],[]]]);
      }
      expect(errors,'three rim tags before interruption').toEqual([]);
      return;
    }
    if (route === 'slide cancel') emit('pointercancel',blank(230));
    else if (route === 'slide back') { emit('pointermove',tool); up(tool); }
    else up(blank(230));
    frame(); inspect('lift',677);
    for(let n=0;n<40 && gate()<710;n++) { frame(); inspect('after '+n); }
    expect(gate()).toBe(710);
    if (route === 'quick paid flight') {
      expect([paints,picture]).toEqual([39,1033]);
      // Only after the complete drag witness: keep each new choice step
      // on a separate submit, clear of the clock's rounding boundary.
      phase = .25;
      const before = () => [state.stats.cards,state.build.weapons,state.build.relics];
      const frozen = structuredClone(before()), count = state.stats.cards;
      const actions = () => c.replay()!.inputs.filter(a=>['pick','reroll','skip','banish','hold'].includes(a.type));
      const debit = gate(), spent = [{type:'reroll',tick:debit}], balance = {...state.charges,reroll:0};
      const shield = [38,342.5,88,84], goal = [62,108,36,36];
      const take = () => snapshot(sink.rendered!,c.layout().safe);
      const quick = (p:Point) => {
        const submits = sink.renders;
        down(p); up(p);
        expect(sink.renders).toBe(submits);
      };
      expect(target('run.card.tool_reroll')).toEqual(tool);
      quick(tool);
      expect([gate(),actions(),owned()]).toEqual([debit,[],original]);
      for(let n=0;n<=33;n++) {
        frame();
        const m=c.ui().handMoment, page=take();
        expect([m?.name,m?.step,h.op,h.cards.map(v=>v.item),state.charges,actions(),before(),state.clock.tick,lessons()])
          .toEqual([n<15?'swap':n<33?'settle':'rest',n<15?n:n<33?n-15:null,2,
            ['iron_bulwark','longbow','spiked_flail'],balance,spent,frozen,621,[[],[]]]);
        expect([page.slots,page.rank,page.labels.length,page.faces.map(f=>[n<15?f.visible:f.rim,f.interior]),c.handSubmittedPair()])
          .toEqual([homes,[],3,[[1,0],[1,0],[1,0]],false]);
      }
      const paid=take(), card=target('card:0'), pick=gate();
      log('paid',{pick,debit,card,paid});
      expect([paid.printed,paid.shields,find('card:0').name,card])
        .toEqual([[FIRST_CARD],[{box:shield,alpha:1,bright:true}],'card iron_bulwark',[182,487]]);
      quick(card);
      expect([actions(),gate(),before()]).toEqual([spent,pick,frozen]);
      for(let n=0;n<24;n++) {
        frame();
        const page=take(), m=c.ui().handMoment;
        log('choice',{n,G:gate(),T:state.clock.tick,shields:page.shields,rank:page.rank,actions:actions()});
        expect([m?.name,m?.step,m?.steps,m?.by,m?.chosen,gate(),state.clock.tick,actions(),before(),state.charges,
          lessons(),page.slots,page.rank,c.handSubmittedPair()])
          .toEqual(['choice',n,24,'pick',0,pick,621,spent,frozen,balance,[[],[]],homes,[],false]);
        // The portrait fades in place. Count the second piece even at
        // step 8 when both rectangles coincide.
        expect(page.shields).toHaveLength(n<8?1:2);
        expect(page.shields[0]!.box).toEqual(shield);
        expect(page.shields[0]!.alpha).toBeCloseTo(Math.min(1,(24-n)/12),8);
        if(n>=8) {
          const flight=page.shields[1]!, t=(n-8)/15, u=t*t*(3-2*t);
          expect(flight.bright).toBe(true);
          goal.forEach((v,i)=>expect(flight.box[i]).toBeCloseTo(shield[i]!*(1-u)+v*u,5));
        }
      }
      frame();
      const hud=take();
      await saves.retry();
      log('grant',{G:gate(),T:state.clock.tick,actions:actions(),lessons:lessons(),hud});
      expect([c.screen().id,gate(),state.clock.tick,state.run.overlay,c.ui().handMoment,state.stats.cards,
        state.build.weapons.length,state.build.relics.length,state.charges,actions(),lessons(),c.handSubmittedPair()])
        .toEqual(['hud',pick+1,622,null,null,count+1,2,0,balance,[...spent,{type:'pick',position:0,tick:pick}],
          [[FIRST_CARD],[FIRST_CARD]],false]);
      expect(state.build.weapons[1]).toMatchObject({item:'iron_bulwark',rank:1});
      expect([hud.slots,hud.rank,hud.shields]).toEqual([homes,['diamond filled',...Array(4).fill('diamond empty')],
        [{box:goal,alpha:1,bright:true}]]);
    }
    if (route === 'mixed slide' || route === 'slide cancel') {
      // Only a new down and accepted lift may spend, exactly once.
      const again = target('run.card.tool_reroll');
      expect(again).toEqual(tool);
      down(again);
      frame();
      inspect('fresh press');
      const debit = gate();
      up(again);
      for (let i=0; i<40; i++) {
        frame();
        const actions = c.replay()!.inputs.filter(a=>['pick','reroll','skip','banish','hold'].includes(a.type));
        if (h.op === 1) {
          expect([actions,state.charges.reroll,gate()]).toEqual([[],1,debit]);
        } else {
          expect([actions,state.charges.reroll,h.op,h.cards.map(k=>k.item)])
            .toEqual([[{type:'reroll',tick:debit}],0,2,['iron_bulwark','longbow','spiked_flail']]);
        }
        expect([state.clock.tick,lessons()]).toEqual([621,[[],[]]]);
      }
      const paid = snapshot(sink.rendered!,c.layout().safe);
      expect([h.op,paid.labels.length,paid.faces.map(f=>[f.rim,f.interior]),paid.printed,c.handSubmittedPair()])
        .toEqual([2,3,[[1,0],[1,0],[1,0]],[FIRST_CARD],false]);
    }
    expect(errors,'one full rim New and no body New per fresh card').toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});

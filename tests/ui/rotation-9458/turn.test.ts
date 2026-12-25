// The live hand crosses families without earning or choosing another card.
// This is the ready-kit synchronous path. No DOM, textures, or synthetic entrance.
import '../fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../../src/app/core';
import { formsOf } from '../../../src/app/forms';
import { settingNumber } from '../../../src/data/index';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { clerestoryRoute } from '../../../src/app/hand-clerestory-route';
import { filigree } from '../../../src/app/hand-filigree';
import { tabletRoute, tabletTouch } from '../../../src/app/hand-terrace';
import type { HandFrame } from '../../../src/app/hand-submit';
import { TapWatch } from '../../../src/app/inputs/tap';
import { underBanner } from '../../../src/app/leave-banner';
import { overRide, withPaintings } from '../../../src/app/title-art';
import { iconWidth } from '../../../src/ui/beside';
import { clockText, healthVars } from '../../../src/ui/bind';
import { roomUnderBanner } from '../../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD } from '../../../src/ui/binders/teach_captions';
import { bound } from '../../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../../src/ui/compose';
import { HAND_STANDARD } from '../../../src/ui/flow';
import { itemAddress } from '../../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, wellOf } from '../../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { type Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { handLimit, SEED } from '../../app/helpers';

const pct = 150, forms = formsOf(), lessons = [FIRST_CARD, CARD_TOOLS];
const landscape = { name: null, width: 1024, height: 768, touch: true, deviceScale: 1,
  insets: { top: 0, right: 0, bottom: 0, left: 0 } };
const portrait = { ...landscape, width: 768, height: 1024 };
const native = {...portrait,width:1179,height:2556,deviceScale:3};
const ids = ['card:0','card:1','card:2','run.card.tool_reroll','run.card.tool_hold','run.card.tool_banish','run.card.tool_skip'];
const cards = ['knight_lance','blight_curse','relic_trolls_heart'];
type Shot = { page: Composed; frame: HandFrame | null; key: string; source: LayoutFile; laid: LayoutFile };
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu,' ').trim();
const text = (p: Shot) => p.page.items.filter((i): i is Extract<Item,{kind:'text'}> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0);
const ink = (p: Shot, label: string) => text(p).filter(i => clean((i.told ?? [i.text]).join(' ')) === clean(label));
const parts = (p: Shot, name: string) => p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === name);
const lesson = (p: Shot) => lessons.filter(k => ink(p, words(k)).length);
const hand = (c: Core) => {
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('not a live hand');
  return h;
};

beforeAll(async () => {
  await widths();
  for (const family of ['ipad','upright_phone'] as const) {
    await loadLayout('title','first_ride',family,pct);
    await forms.hold(family,pct);
    expect(forms.state(family,pct)).toBe('held');
    expect(loadedLayout('hud','hud_wave',family,pct)).toBeTruthy();
  }
  expect(COMMITTED_FAULTS).toEqual([]);
});

function display(core: Core) {
  let current: Shot | undefined, fingerLast = false, serial = 0;
  let touch: ReturnType<typeof tabletTouch> = null;
  const taps = new TapWatch();
  const command = () => ({ lastDevice: 'pointer' as const, fingerLast, touch, rest: null, taps, mixed: false });
  const live = () => ({ input: command(), page: current?.page ?? null, frame: current?.frame ?? null, stale: false });
  const tablet = tabletRoute(core, live);
  const upright = clerestoryRoute(core, () => ({ ...live(), ...command(), key: current?.key ?? '',
    onHand: current?.source.screen_id === HAND_STANDARD.id }));
  function paint(visible = true) {
    const screen = core.screen(), state = core.state(), facts = core.ui(), lay = core.layout();
    const get = (id:string, m:string) => loadedLayout(id,m,lay.family,pct);
    const sibling = (m:string) => get(screen.id,m);
    const file = sibling(screen.moment!);
    if (!file) throw new Error('Unheld: '+ JSON.stringify(screen));
    const room = roomUnderBanner(screen.id,file,screen.moment,core.banner(),sibling);
    const view = core.view(), flashing = core.flashing();
    const original = bound(screen.id,room.file,state,facts,!core.fixed(),room.sibling,view,flashing);
    const cut = (p:string) => !!COMMITTED.parts[p];
    const dress = (f:LayoutFile) => {
      const covered = underBanner(screen.id,core.saveStands(),f,get)!;
      return state ? overRide(covered) : withPaintings(covered,cut);
    };
    const ordinary = dress(original);
    const keyOf = (host:LayoutFile) => JSON.stringify([screen,false,lay,pct,{},core.saveStands(),host === file ? 0 : host.elements]);
    const options: ComposeOptions = { words,nameOf,scroll:{},overScene: !!state,cut,shut:core.shut,
      deviceScale: core.window().deviceScale, well: (id,r) => wellOf(COMMITTED,id,r),
      iconWidth: (id,h) => iconWidth(COMMITTED,id,h) };
    const composePage = (f:LayoutFile) => compose(f,lay,options);
    const onHand = screen.id === HAND_STANDARD.id;
    const draw = { core,room,state,facts,view,flashing,command,page: current?.page ?? null,frame:current?.frame ?? null };
    const offer = onHand && upright.largeDeal() ? upright.plan({ ...draw, original,ordinary,dress,keyOf,composePage,
      ready: forms.state(lay.family,pct) === 'held', kitHolds: () => COMMITTED_FAULTS.length === 0, lackingKey:null }) : null;
    if (offer?.kind === 'wait') throw new Error('kit unexpectedly waiting');
    if (offer?.kind === 'reuse') return current!;
    const install = offer?.kind === 'install' ? offer : null;
    const choice = onHand && lay.family === 'ipad' ? filigree(ordinary,draw,keyOf,options) : null;
    const fitted = choice?.fitted;
    const laid = install?.laid ?? fitted?.laid ?? choice?.ordinary ?? ordinary;
    const seal = fitted?.seal ?? (!offer && onHand ? core.prepareHand(room.file,laid) : null);
    const page = install?.next ?? composePage(laid);
    const frame = install?.receipt ?? seal?.(page) ?? null;
    if (fitted) expect(frame).toBeTruthy();
    current = { page, frame, source:room.file, laid, key:install?.key ?? fitted?.key ?? keyOf(laid) };
    upright.installed(page);
    const sent: Composed[] = [];
    const surface = { visible: () => visible && current?.page === page && lay === core.layout(),
      render(p:Composed) { sent.push(p); return p; } };
    if (frame) {
      expect(frame.current(room.file,page)).toBe(true);
      tablet.submit(frame,page,surface);
    } else { surface.render(page); tablet.leave(); }
    if (visible) { expect(sent).toHaveLength(1); expect(sent[0]).toBe(page); }
    return current;
  }
  function press(id:string) {
    const s = paint(), t = s.page.controls.find(t => t.enabled && !t.unseen && t.id === id)!;
    expect(t, id).toBeTruthy();
    const point = { x:t.hit.x+t.hit.width/2,y:t.hit.y+t.hit.height/2 };
    const e = { pointerId:++serial,pointerType:'touch',isPrimary:true };
    expect(core.pressed(point)).toBe(true);
    expect(tablet.down(e,point)).toBeUndefined();
    core.setRideDevice('touch');
    fingerLast = true;
    touch = tabletTouch(core,e,s.page,s.frame,point);
    const hit = [...paint().page.controls].reverse().find(a => a.enabled && !a.unseen && point.x >= a.hit.x
      && point.x < a.hit.x+a.hit.width && point.y >= a.hit.y && point.y < a.hit.y+a.hit.height);
    expect(hit?.id).toBe(id);
    expect(core.act(id)).not.toBe('none');
  }
  function takeOpen() {
    const id = 'card:0', row = current!.page.controls.find(t=>t.id===id && t.enabled && !t.unseen)!;
    const at = { x:row.hit.x+row.hit.width/2, y:row.hit.y+row.hit.height/2 };
    expect(core.pressed(at)).toBe(true);
    expect(core.handRest(row)).toBe(true);
    const pointer = ++serial, screen = core.screen();
    taps.begin({ pointer,id,screen:screen.id+'/'+screen.moment,...at,along:(at.x-row.drawn.x)/row.drawn.width });
    const tap = releaseHand(core,taps,{pointer,id,enabled:row.enabled},pointer,true,0,q =>
      current!.page.controls.find(t=>t.enabled && !t.unseen && q.x>=t.hit.x && q.y>=t.hit.y
        && q.x<t.hit.x+t.hit.width && q.y<t.hit.y+t.hit.height) ?? null,at);
    expect(tap?.id).toBe(id);
    expect(core.act(id,tap!.along)).toBe('input');
  }
  return { paint, press, takeOpen, large:upright.largeDeal };
}

async function ride(win = landscape) {
  const saves = createSaves({door:memoryDoor(new Map())});
  expect(await saves.open()).toMatchObject({status:'saved',local:'new'});
  const c = createCore({seed:SEED, window:win, handMoment:true, saves,
    forms(f,n,now) { if (now) void forms.hold(f,n,true); return forms.state(f,n); } });
  c.setTextSize(pct);
  const app = display(c);
  app.press('menu.title.ride');
  const s = c.state()!;
  function until(done:()=>boolean) {
    const limit = handLimit();
    for (let n=0;n<limit && !done() && !s.run.end;n++) c.step();
    expect(done()).toBe(true);
  }
  until(() => s.run.overlay?.kind === 'hand');
  expect(hand(c).cards.map(a => a.item)).toEqual(cards);
  const settle = () => until(() => c.ui().handMoment?.name === 'rest' && s.run.gateTick >= hand(c).inputFrom);
  const seen = () => [c.ui().lessonsSeen ?? [],saves.account().first_ride].map(row => row.filter(k => lessons.includes(k)));
  const close = async (expected:string[]) => {
    expect(seen()).toEqual([[],[]]);
    app.takeOpen();
    until(()=>s.run.overlay?.kind!=='hand');
    expect(c.replay()!.inputs.filter(a=>a.type==='pick')).toHaveLength(1);
    expect((await saves.retry()).saved).toBe(true);
    expect(seen()).toEqual([expected,expected]);
  };
  return { c,s,app,until,settle,seen,close };
}

async function turned() {
  const r = await ride();
  const {c,s,app,until,settle,seen} = r;
  expect(c.layout().family).toBe('ipad');
  expect(c.ui().handMoment?.name).toBe('entrance');
  app.paint();
  settle();
  const from = app.paint();
  console.info('BEFORE',JSON.stringify([s.clock.tick,s.rider.hp,s.stats.kills,s.gold.collected,s.charges,s.xp.level,s.xp.current,
    lesson(from),!!from.frame,c.ui().handOpen,s.build.weapons,from.page.controls.map(t=>t.id)]));
  expect(lesson(from)).toEqual([FIRST_CARD]);
  expect([s.clock.tick,s.rider.hp,s.stats.kills,s.gold.collected,s.xp.level,s.xp.current,c.ui().handOpen])
    .toEqual([621,45,18,0,2,0,0]);
  expect(s.charges).toMatchObject({reroll:1,banish:1,hold:1});
  expect(s.build.weapons[0]).toMatchObject({item:'greatsword',rank:1});
  expect(from.frame).toBeTruthy();
  expect(seen()).toEqual([[],[]]);
  const snapshot = () => JSON.stringify([s.clock.tick,s.rider.hp,s.stats.kills,s.gold.collected,s.charges,s.xp,s.build,
    hand(c).cards,hand(c).handNo,hand(c).op,c.ui().handOpen]);
  const before = snapshot(), begin = c.replay()!.inputs.length;
  c.setWindow(portrait);
  until(() => c.screen().id === 'pause');
  expect(c.turnsLaid()).toBe(1);
  expect(c.layout().family).toBe('upright_phone');
  expect(from.frame!.current(from.source,from.page)).toBe(false);
  app.paint();
  // The unasked-pause guard counts pictured time, not simulation steps.
  for(let n=0;n<2+Math.ceil(60*settingNumber('card_input_delay_s'));n++) c.frame(1/60);
  app.press('run.pause.resume');
  until(() => c.screen().id === HAND_STANDARD.id);
  expect(c.ui().handMoment?.name).toBe('rest');
  const guard = hand(c).inputFrom - s.run.gateTick;
  expect(guard).toBeGreaterThan(0);
  app.paint();
  settle();
  const p = app.paint();
  const actions = c.replay()!.inputs.slice(begin).map(a => a.type);
  console.info('AFTER',JSON.stringify({actions,guard,large:app.large(),frame:!!p.frame,seen:seen(),lesson:lesson(p),
    controls:p.page.controls.map(t=>[t.id,t.enabled,t.hit]),words:text(p).map(t=>t.text),layout:c.layout()}));
  expect(snapshot()).toEqual(before);
  expect(seen()).toEqual([[],[]]);
  expect(actions).toEqual(['freeze','view','thaw','pause','resume']);
  expect(hand(c).cards.map(a=>a.item)).toEqual(cards);
  return {...r,p};
}

it('earned H1 T150 touch: tablet submission, one layout pause and one Resume keep the portrait hand',async () => {
  const {c,p} = await turned();
  const safe = c.layout().safe;
  const controls = p.page.controls.filter(t => t.enabled && !t.unseen);
  expect.soft(controls.map(t=>t.id).sort(),'7 live actions').toEqual([...ids].sort());
  for (const t of controls) {
    expect.soft(inside(t.hit,safe) && t.hit.width>=48 && t.hit.height>=48,t.id+' safe hit').toBe(true);
    expect.soft(controls.every(u=>t===u || !overlaps(t.hit,u.hit)),t.id+' exclusive hit').toBe(true);
  }
  const fresh = ink(p,words('run.card.badge_new'));
  for (const [n,id] of cards.entries()) {
    const target = controls.find(t=>t.id==='card:'+n);
    expect.soft(ink(p,nameOf(id)).some(i=>target && inside(i.rect,target.drawn)),id+' label').toBe(true);
    expect.soft(fresh.filter(i=>target && overlaps(i.rect,target.drawn)).length,id+' one New').toBe(1);
  }
  expect.soft(fresh.length,'no extra New in detail').toBe(cards.length);
  expect.soft(parts(p,'badge.count').length + parts(p,'badge.count.wide').length,'four badges').toBe(4);
  expect.soft(ink(p,'1').filter(i=>controls.slice(3).some(t=>overlaps(t.drawn,i.rect))).length,'three charges').toBe(3);
  expect.soft(ink(p,'+1 XP').length,'Skip yield').toBe(1);
  readouts(c,p);
});

function readouts(c:Core,p:Shot) {
  const s = c.state()!, safe = c.layout().safe;
  const controls = p.page.controls.filter(t=>t.enabled && !t.unseen);
  expect.soft(ink(p,words('run.hud.clock',{clock:clockText(s.clock.wave)})).length,'clock out').toBe(0);
  const dim = p.page.items.findIndex(i=>i.kind==='rect' && i.rect.width===c.window().width && i.rect.height===c.window().height
    && !!i.fill && i.fill.alpha>0 && i.fill.alpha<1);
  expect.soft(dim,'dim layer').toBeGreaterThanOrEqual(0);
  const under = (items:Item[]) => items.length===1 && p.page.items.indexOf(items[0])<dim && inside(items[0].rect,safe);
  for (const [key,label] of [['health',words('run.hud.health',healthVars(s.rider))],
    ['gold',words('run.hud.gold',{gold:String(s.gold.collected)})],['kills',words('run.hud.kills',{kills:String(s.stats.kills)})]]) {
    expect.soft(under(ink(p,label).filter(i=>p.page.items.indexOf(i)<dim)),key+' dim current value').toBe(true);
  }
  expect.soft(under(parts(p,'bar.health.track')),'health bar dim').toBe(true);
  expect.soft(under(parts(p,'button.iconbox.pause')),'Pause dim').toBe(true);
  expect.soft(under(parts(p,'bar.xp.track')),'XP dim').toBe(true);
  const slots = parts(p,'slot.hud');
  expect.soft(slots.length,'12 slots').toBe(12);
  expect.soft(new Set(slots.filter(i=>p.page.items.indexOf(i)>dim && inside(i.rect,safe)
    && controls.every(t=>!overlaps(i.rect,t.drawn))).map(i=>JSON.stringify(i.rect))).size,'lit, distinct, clear').toBe(12);
  expect.soft(p.page.items.filter(i=>i.kind==='rect' && i.alpha>0 && i.art?.address===itemAddress('greatsword')
    && slots.some(slot=>inside(i.rect,slot.rect))).length,'one equipped Greatsword').toBe(1);
  const plate = parts(p,'plate.lesson');
  expect.soft(lesson(p),'H1 stays until close').toEqual([FIRST_CARD]);
  expect.soft(plate.length===1 && inside(plate[0].rect,safe) && controls.every(t=>!overlaps(t.hit,plate[0].rect))
    && ink(p,words(FIRST_CARD)).length===1 && inside(ink(p,words(FIRST_CARD))[0].rect,plate[0].rect),'clear first lesson').toBe(true);
}

it('a previously submitted tablet tip retains credit once at closure, not on Resume',async () => {
  const {close} = await turned();
  await close([FIRST_CARD]);
});

it('positive control: the same native portrait deal with observed entrance shows the readouts',async () => {
  const {app,settle,c,seen} = await ride(native);
  app.paint();
  settle();
  const p = app.paint();
  expect(p.frame).toBeTruthy();
  expect(seen()).toEqual([[],[]]);
  readouts(c,p);
});

it('native portrait H1 cold lookup after the gate cannot mint teaching credit',async () => {
  const {c,app,settle,seen,close} = await ride(native);
  settle();
  expect(app.large()).toBe(true);
  const p = app.paint();
  expect([lesson(p),p.frame,seen()]).toEqual([[],null,[[],[]]]);
  expect(c.replay()!.inputs.some(i=>i.type==='pick')).toBe(false);
  await close([]);
});

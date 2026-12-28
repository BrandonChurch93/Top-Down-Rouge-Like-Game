import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { STRONGER_PICTURE } from '../../../../src/world/bodies/big/big';
import { foxBody, FOX_PART } from '../../../../src/world/bodies/big/fox';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { runnerKit } from '../../../../src/sim/boss/runner';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { landOf } from '../../../../src/world/bodies/big/plan';

const body = foxBody();
const cart = runnerKit(buildData(), landOf(body.id)).cart;
const frames = JSON.parse(readFileSync(`assets-src/${FOX_PART}/part.json`, 'utf8')).frames as {name:string}[];
const held = new Set(frames.map(f => FOX_PART + '/' + f.name));
const extra = /\/(edge-)?(cart|crown)-1$/;
function draws(now: number, over: Partial<WorldItem> = {}, absent = false) {
  const item = {kind:'enemy', id:0, x:0, y:0, size:body.radiusL, angle:0, facing:1, look:body.id, form:'boss',
    flags:0, speed:1, state:'run', picture:STRONGER_PICTURE, ...over} as WorldItem;
  const calls: {name:string;x:number;y:number;w:number;rot:number}[] = [];
  const paint = bigPainter(body, name => held.has(name) && !(absent && extra.test(name)) ?
    {wL:1,hL:1,ax:0.5,ay:0.5} : null);
  paint(item, { now, picture(name:string,x:number,y:number,w:number,_h:number,rot:number) {
    calls.push({name,x,y,w,rot});
  }, shapeOf() {} } as unknown as WorldSink);
  return calls;
}
describe('Fox picture two: EN10-3 take 2', () => {
  it('keeps every original draw; only the stronger body hitches the cart and wears the crown', () => {
    for (const facing of [1,-1] as const) {
      const plain = draws(0,{facing,picture:undefined});
      expect(plain.some(i => extra.test(i.name))).toBe(false);
      expect(draws(0,{facing,picture:1})).toEqual(plain);
      expect(draws(0,{facing},true)).toEqual(plain);
      const strong = draws(0,{facing});
      expect(strong.filter(i => !extra.test(i.name))).toEqual(plain);
      expect(strong.filter(i => extra.test(i.name)).map(i => i.name.split('/')[1])).toEqual(
        ['cart-1','edge-cart-1','crown-1','edge-crown-1']);
      expect(strong[0]!.x * facing).toBeLessThan(0);
      expect(strong[2]!.y).toBeLessThan(strong[0]!.y);
    }
  });
  it('shows three tell poses, the sweep and three recovery poses over the gallop on the card clock', () => {
    const poses: string[] = [];
    for (const [state,seconds,count] of [['tell',cart.tellS,3],['strike',cart.strikeS,1],['recovery',cart.recoveryS,3]] as const) {
      const until = ticksOf(seconds), seen = new Set<string>();
      for (let now=0;now<until;now++) {
        const calls = draws(now,{state,card:'R4',stateSince:0,until});
        const hitch = calls.find(i => i.name.endsWith('/cart-1'))!;
        expect(Math.sign(hitch.w)).toBe(state === 'recovery' ? 1 : -1);
        expect(calls.some(i => i.name.includes('/move-'))).toBe(true);
        seen.add(JSON.stringify([hitch.x,hitch.y,hitch.rot]));
      }
      expect(seen.size).toBe(count);
      poses.push(...seen);
    }
    expect(new Set(poses).size).toBe(7);
  });
  it('does not animate through a held recovery', () => {
    const row = {state:'recovery',card:'R4',speed:0,flags:FLAG.stunned};
    const hold = (now:number) => draws(now,{...row,stateSince:now-1,until:now+9}).filter(i => extra.test(i.name));
    expect(hold(10)).toHaveLength(4);
    expect(hold(10)).toEqual(hold(30));
  });
  it('spends the first-loop extra tell on the wound-up last key', () => {
    const normal = ticksOf(cart.tellS), until = normal + body.clips.times.extraTell;
    const hitch = (now:number,end:number) => draws(now,{state:'tell',card:'R4',stateSince:0,until:end})
      .find(i => i.name.endsWith('/cart-1'))!;
    expect(until).toBeGreaterThan(normal);
    for (let t=0;t<until;t++) expect(hitch(t,until)).toEqual(hitch(Math.min(t,normal-1),normal));
  });
});

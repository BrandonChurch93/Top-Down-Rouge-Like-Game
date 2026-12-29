// node tests/app/background-touch-check.mjs
// Playwright's normal focus emulation keeps both tabs visible. Attach to
// disposable Chromium without overrides to exercise actual blur + hide.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'background-touch',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;', 'await game.ready; window.game = game;');
    },
    transformIndexHtml: { order: 'pre', handler(html) {
      return html.replace('/src/app/main.ts', '/tools/local-play/player.mjs');
    } },
  }],
});
const profile = mkdtempSync(tmpdir() + '/dk-visibility-');
let browser, child;
try {
  await site.listen();
  child = spawn(findBrowser().path, [
    '--headless', '--no-sandbox', '--user-data-dir=' + profile, '--remote-debugging-port=0',
    '--no-first-run', '--disable-background-networking', '--mute-audio', '--enable-unsafe-swiftshader', 'about:blank',
  ]);
  const endpoint = await new Promise((resolve, reject) => {
    child.stderr.on('data', data => {
      const match = /DevTools listening on (ws:\/\/\S+)/.exec(String(data));
      if (match) resolve(match[1]);
    });
    child.once('error', reject);
    child.once('exit', () => reject(Error('Chromium exited')));
  });
  browser=await chromium.connectOverCDP(endpoint,{noDefaults:true});
  const context=browser.contexts()[0];
  const page=context.pages()[0];
  const cdp = await page.context().newCDPSession(page);
  const other = await page.context().newPage();
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:true});
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await page.bringToFront();
  await page.goto(site.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({ state: 'detached' });
  await page.evaluate(() => {
    window.trace=[];
    for(const kind of ['pointerdown','pointerup','pointercancel','lostpointercapture','pointermove','blur'])
      window.addEventListener(kind,e=>trace.push([kind,e.pointerId,e.buttons]));
    document.addEventListener('visibilitychange',()=>trace.push(document.visibilityState));
    game.pressControl('menu.title.ride');
  });
  await page.waitForFunction(()=>game.screen().id==='hud');
  const touchPoints=[{id:1,x:230,y:540}];
  const send=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  await send('touchStart');
  touchPoints.push({id:2,x:970,y:490});
  await send('touchStart');
  touchPoints[0].x+=120;touchPoints[1].y-=110;
  await send('touchMove');
  await page.waitForFunction(()=>{
    const s=game.core.state(),w=s.build.weapons.find(w=>w.item==='greatsword');
    return s.rider.steer.x>0 && s.rider.faceToldDir?.y===-1 && w.own.faced?.at(-1)===-Math.PI/2;
  },null,{timeout:5000});
  const sample=()=>page.evaluate(async()=>{
    for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);
    const s=game.core.state();return {screen:game.screen().id,tick:s.clock.tick,steer:s.rider.steer.x,aim:s.rider.faceToldDir?.y??0,trace};
  });
  await other.bringToFront();
  assert.equal(await page.evaluate(() => document.visibilityState), 'hidden');
  await page.bringToFront();
  await page.waitForFunction(()=>game.screen().id==='pause'&&game.controls().some(k=>k.id==='run.pause.resume'&&k.enabled),null,{timeout:4000});
  // A separate Resume tap leaves the two browser contacts down.
  await page.evaluate(()=>{
    const k=game.controls().find(k=>k.id==='run.pause.resume'),el=document.querySelector('#stage'),r=el.getBoundingClientRect();
    for(const type of ['pointerdown','pointerup'])el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,
      pointerId:42,pointerType:'touch',button:0,buttons:type==='pointerdown'?1:0,
      clientX:r.left+(k.x+k.width/2)*r.width/el.width,clientY:r.top+(k.y+k.height/2)*r.height/el.height}));
  });
  await page.waitForFunction(()=>game.screen().id==='hud',null,{timeout:4000});
  const neutral=await sample();
  touchPoints[0].x=110;touchPoints[1].y=610;
  await send('touchMove');
  const after=await sample();
  assert.deepEqual(neutral.trace.filter(e => typeof e === 'string'), ['hidden', 'visible']);
  const original = neutral.trace.filter(e => e[0] === 'pointerdown').slice(0, 2).map(e => e[1]);
  for (const id of original) {
    assert.ok(!after.trace.some(([type, pointer]) => pointer === id &&
      ['pointerup', 'pointercancel', 'lostpointercapture'].includes(type)));
    assert.ok(after.trace.slice(neutral.trace.length).some(([type, pointer, buttons]) =>
      type === 'pointermove' && pointer === id && buttons === 1));
  }
  assert.deepEqual([neutral.steer, neutral.aim], [0, 0]);
  assert.ok(after.steer < 0 && after.aim === 1);
} finally {
  await browser?.close();
  if(child && child.exitCode===null&&child.signalCode===null) await new Promise(resolve=>{child.once('exit',resolve);child.kill();});
  rmSync(profile,{recursive:true,force:true,maxRetries:3});
  await site.close();
}

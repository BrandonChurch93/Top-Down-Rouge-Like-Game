// Run in the repo root after a Vite production build on the named revision.
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { windowsAsked } from '../../../tools/lib/game-page.mjs';
import { openRules, readReplay } from '../../../tools/lib/replay-run.mjs';
import { headlessHashes, writeWindow } from '../../../tools/views.mjs';
const head = execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
const name = ({'1ac669f1':'before','4d0306ee':'after'})[head.slice(0,8)];
if (!name) throw Error('Use the base or candidate revision');
const out = 'work/reports/p3-change-proof-16880';
mkdirSync(out,{recursive:true});
const path = 'replays/la1-1-all-seed-0.json';
const { replay } = readReplay(path);
const tick = replay.inputs.find(i => i.prompt === 'chestChoice').tick;
const rules = await openRules();
rules.sim.refuseReplay(replay,rules.data);
const [window] = windowsAsked(['wide']);
const job = {replay:{path,replay},anyWindow:false,file:name+'.png',
  entry:{name,kind:'still',view:{tick,clock:'step',window:window.name}}};
const site = await serveDist();
try {
  const { browser,version,drawing } = await launch();
  try {
    const hz = rules.data.stepHz;
    const [result] = await writeWindow(browser,site.url,window,[job],hz,hz,out,false,headlessHashes(rules));
    console.log({head,version,drawing,result});
    if (result.fault || result.screen?.id !== 'evolve_fuse_choice' || !result.ownWindow) throw Error('Not a native change choice');
  } finally { await browser.close(); }
} finally { await site.close(); }

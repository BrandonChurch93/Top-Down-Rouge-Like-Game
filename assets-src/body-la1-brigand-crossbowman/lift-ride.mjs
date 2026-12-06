// A RIDE OF MY OWN IN WHICH ONE BRIGAND CROSSBOWMAN WALKS, WINDS UP, STRIKES AND RECOVERS WHOLE IN THE WINDOW (the
// lead's word of Dec 5, 2026, 11:31 AM MT on the lift of his keys: `the games own stills, not figures laid on a
// still: walk into windup into strike into recovery, tick by tick, the wide window and the upright phone at 100 and
// 300 percent, so that a step of lightness at a change of clip is seen or seen absent`).
// The ride is beside-ride.mjs's, rule for rule (the rules alone are ridden, the stick never touched, a hand of cards
// answered by its first card, a chest collected on the first step the rules take it, the app's view handed to the
// rules, the rules' test switch keptAlive, the ride made twice and the two replays equal byte for byte); what it
// writes beside the replay is another thing: <out>.facts.json holds, for every step, every living regular
// Crossbowman (his id, his place, his state by the rules' own word EnemyAct.state, his health) and the view; and
// `run`, the first stretch of steps in which ONE of them is whole in the window, clear of its edges, on every step
// from WALK_STEPS steps of `move` through his whole `tell`, `strike` and `recover` to AFTER_STEPS steps of the
// `move` after it, his health the same from end to end (no hit lands on him, so no flash is in the stills).
//   node assets-src/body-la1-brigand-crossbowman/lift-ride.mjs --level LA1.2 --window wide --kept --out out/work/bodies-q4/lift/ride-wide.json
// The named values below are this tool's own picks, in L or in steps, no number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { args, at } from '../../tools/lib.mjs';
import { openTs } from '../../tools/load-ts.mjs';
import { rideViewOf } from '../../src/world/rider/dev/ride-view.mjs';

const a = args();
if (typeof a.level !== 'string' || typeof a.out !== 'string') {
  console.error('beside ride: --level <LA<n>.<m>> and --out <file> are needed');
  process.exit(1);
}
const from = typeof a.replay === 'string' ? a.replay : 'replays/la1-1-all-seed-0.json';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const limit = typeof a.limit === 'string' ? Number(a.limit) : 14000;
const BODY = 'enemy_la1_brigand_crossbowman';
const WALK_STEPS = 12;           // steps of his walk before the tell begins
const AFTER_STEPS = 12;          // steps of his walk after the recovery ends
const SIDE_L = 1.6;              // clear of the window's left and right edge
const HEAD_L = 1.6;              // clear of what hangs from the window's top: head room over his ground point
const FOOT_L = 0.8;              // clear of the window's lower edge

const ts = await openTs();
try {
  const levels = await ts.load('bots/levels-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const { stepHz } = await ts.load('src/sim/contract/ticks.ts');
  const bar = await ts.load('bots/bar-view.ts');
  const io = { read: (file) => fs.readFileSync(at(file), 'utf8') };
  const file = JSON.parse(io.read(from));
  const data = sim.buildData();
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();

  const rideOnce = (keep) => {
    const { window, start: view, teller: tell } = rideViewOf({ levels, bar, sim, hudTop, rule }, io, data, a.level, windowName);
    const start = { ...structuredClone(file.start), level: a.level, firstRun: false, view, ...(a.kept ? { keptAlive: true } : {}) };
    const made = sim.createSim(start, file.seed, window.capRow, sim.buildModules(), { data, buildCommit: commit });
    const state = made.state;
    const facts = { level: a.level, window: windowName, keptAlive: Boolean(a.kept), from, seed: file.seed, capRow: window.capRow, view, hz: stepHz(),
      walkSteps: WALK_STEPS, afterSteps: AFTER_STEPS, riderHitSteps: [], sideL: SIDE_L, headL: HEAD_L, footL: FOOT_L, steps: 0, run: null };
    const rows = new Map();   // a Crossbowman's id: a row a step while he lives
    const alive = (e) => !e.gone && e.hp > 0;
    const inside = (p, v, foot) => Math.abs(p.x - v.x) <= v.w / 2 - SIDE_L && p.y >= v.y - v.h / 2 + foot + HEAD_L && p.y <= v.y + v.h / 2 - FOOT_L;
    let played = 0, promptStep = null, riderHp = state.rider.hp;
    while (played < limit && state.run.end === null) {
      const overlay = state.run.overlay;
      const due = overlay !== null && state.run.gateTick >= overlay.inputFrom;
      if (overlay !== null && overlay.kind === 'revive') { promptStep = played; break; }
      // the steps the knight's health fell at: the scene shakes the whole picture from each (src/scenes/level/model.ts, the
      // shake). A standing knight is hit more often than a run is long (tried: no run is free of it), so the sheet reads the
      // shake from the stills and says it; these steps are written so that it can be laid against them.
      if (state.rider.hp < riderHp) facts.riderHitSteps.push(played);
      riderHp = state.rider.hp;
      if (keep) {
        const v = { x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h, zoom: state.view.zoom };
        const foot = sim.hudFoot(state) * state.view.zoom;
        for (const e of state.enemies) {
          if (e.body !== BODY || e.form !== 'regular' || !alive(e)) continue;
          if (!rows.has(e.id)) rows.set(e.id, []);
          rows.get(e.id).push({ step: played, tick: state.clock.tick, x: e.pos.x, y: e.pos.y, st: e.act?.state ?? 'move', hp: e.hp, facing: e.facing ?? null,
            ok: overlay === null && inside(e.pos, v, foot), view: v, rider: { x: state.rider.pos.x, y: state.rider.pos.y } });
        }
      }
      const told = tell?.(state) ?? null;   // the app's word of the next bar's view, before the step (bots/play.ts)
      const given = told === null ? [] : [told];
      if (due && overlay.kind === 'hand') given.push({ type: 'pick', position: 0 });
      else if (due && overlay.kind === 'chest') given.push({ type: 'prompt', prompt: 'chestCollect' });
      made.step(given);
      played += 1;
    }
    facts.steps = played; facts.endTick = state.clock.tick; facts.promptStep = promptStep; facts.end = state.run.end;
    // the first whole run: move (WALK_STEPS), tell, strike, recover, move (AFTER_STEPS), step after step, whole in the window, never hit
    const ORDER = ['move', 'tell', 'strike', 'recover', 'move'];
    for (const [id, list] of [...rows.entries()].sort((p, q) => p[0] - q[0])) {
      if (facts.run !== null && facts.run.rows[0].step <= list[0].step) continue;
      for (let i = 1; i < list.length; i += 1) {
        if (!(list[i].st === 'tell' && list[i - 1].st === 'move') || i < WALK_STEPS) continue;
        let j = i, stage = 1;
        const changes = [{ step: list[i].step, st: 'tell' }];
        while (j + 1 < list.length && stage < ORDER.length) {
          const next = list[j + 1];
          if (next.step !== list[j].step + 1) break;
          if (next.st !== ORDER[stage]) { if (next.st !== ORDER[stage + 1]) break; stage += 1; changes.push({ step: next.step, st: next.st }); }
          j += 1;
          if (stage === ORDER.length - 1 && next.step - changes[changes.length - 1].step + 1 >= AFTER_STEPS) { stage = ORDER.length; }
        }
        if (stage !== ORDER.length) continue;
        const cut = list.slice(i - WALK_STEPS, j + 1);
        if (cut.some((r, k) => !r.ok || r.hp !== cut[0].hp || (k > 0 && r.step !== cut[k - 1].step + 1))) continue;
        if (facts.run === null || cut[0].step < facts.run.rows[0].step) facts.run = { id, changes, rows: cut };
        break;
      }
    }
    // what was seen, for the ride's own line: how many of them lived, and each one's states in order with their steps
    facts.seen = [...rows.entries()].map(([id, list]) => {
      const runs = [];
      for (const r of list) { const last = runs[runs.length - 1]; if (last && last.st === r.st && last.ok === r.ok) last.n += 1; else runs.push({ st: r.st, ok: r.ok, from: r.step, n: 1, hp: r.hp }); }
      return { id, from: list[0].step, steps: list.length, runs };
    });
    return { text: `${JSON.stringify(made.replay())}\n`, facts };
  };
  const first = rideOnce(true), second = rideOnce(false);
  if (first.text !== second.text) throw new Error('the second ride is not the first: the replays differ');
  const facts = first.facts;
  facts.secondRideEqual = true;
  facts.replaySha256 = createHash('sha256').update(first.text).digest('hex');
  fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
  fs.writeFileSync(at(a.out), first.text);
  fs.writeFileSync(at(a.out.replace(/\.json$/, '.facts.json')), `${JSON.stringify(facts)}\n`);
  const run = facts.run;
  console.log(`lift ride: ${a.level}, ${windowName}: ${facts.steps} steps; ${run === null ? 'NO whole run of walk, tell, strike and recovery in the window' : `Crossbowman ${run.id}: steps ${run.rows[0].step} to ${run.rows[run.rows.length - 1].step} (${run.changes.map((c) => `${c.st} from ${c.step}`).join(', ')})`}`);
  if (run === null) process.exitCode = 1;
} finally {
  await ts.close();
}

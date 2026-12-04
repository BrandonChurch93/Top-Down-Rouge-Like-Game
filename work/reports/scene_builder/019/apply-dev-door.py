# Lays the dev page's door for a replay file into a scratch tree's src/scenes/level/dev/dev.ts (never committed).
import sys
p = sys.argv[1] + '/src/scenes/level/dev/dev.ts'
s = open(p).read()
door = '''/** The dev door of addendum 019's stills: a replay file of the app (sim.replay()) played from its start, the scene ticked with every step's events as the app ticks it. */
type FileOfARun = ReturnType<Sim['replay']>;
let fileInputs: Map<number, NonNullable<Parameters<Sim['step']>[0]>[number][]> = new Map();
let fileMarks: FileOfARun['checkpoints'] = [];
let filePlayed = 0;
function playOn(steps: number): Record<string, number | string | boolean> {
  if (!run) throw new Error('No file is being played: call sceneDev.playFile first');
  while (filePlayed < steps) {
    const report = run.step(fileInputs.get(filePlayed) ?? []);
    scene.tick(run.state, report.events);
    filePlayed += 1;
  }
  // The ride is the file's: every checkpoint made so far has the file's tick, cause and hash.
  const made = run.replay().checkpoints;
  let same = 0;
  for (let i = 0; i < made.length; i++) {
    const a = made[i]!;
    const b = fileMarks[i];
    if (b && a.gateTick === b.gateTick && a.tick === b.tick && a.why === b.why && a.hash === b.hash) same += 1;
  }
  const st = run.state;
  const v = st.view;
  const k = Math.max(width / v.w, height / v.h);
  const ring = st.boss?.ring;
  return {
    played: filePlayed, tick: st.clock.tick, checkpointsMade: made.length, checkpointsSame: same, checkpointsOfTheFile: fileMarks.length,
    boss: st.boss ? st.boss.stage : 'none', bossId: st.boss ? String((st.boss as unknown as { id?: unknown; boss?: unknown }).boss ?? (st.boss as unknown as { id?: unknown }).id ?? '') : '',
    ringLocked: Boolean(ring?.locked), ringX: ring ? ring.x : 0, ringY: ring ? ring.y : 0, ringR: ring ? ring.r : 0,
    knightX: st.rider.pos.x, knightY: st.rider.pos.y, viewX: v.x, viewY: v.y, viewW: v.w, viewH: v.h, zoom: v.zoom, baseHudTopL: v.base.hudTop, stripL: v.base.hudTop * v.zoom,
    pxPerL: k, stripPx: v.base.hudTop * v.zoom * k, overlay: st.run.overlay ? st.run.overlay.kind : 'none', runEnd: st.run.end ? st.run.end.route : 'none', hp: st.rider.hp,
    enemies: st.enemies.length, hazards: st.hazards.length,
  };
}
function playFile(file: FileOfARun, steps: number): Record<string, number | string | boolean> {
  run = createSim(file.start, file.seed, file.capRow, buildModules(), { buildCommit: file.buildCommit });
  scene.reset();
  shown = run.state;
  fileInputs = new Map();
  for (const input of file.inputs) {
    const list = fileInputs.get(input.tick);
    if (list) list.push(input);
    else fileInputs.set(input.tick, [input]);
  }
  fileMarks = file.checkpoints;
  filePlayed = 0;
  return playOn(steps);
}

'''
anchor = '/** Start a run of the real rules'
assert anchor in s and 'function playFile' not in s
s = s.replace(anchor, door + anchor, 1)
anchor = '  startRun,\n'
assert anchor in s
s = s.replace(anchor, '  playFile,\n  playOn,\n' + anchor, 1)
open(p, 'w').write(s)
print('door laid in', p)

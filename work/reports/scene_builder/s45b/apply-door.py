# Lays the dev door of SCENE 45b's sheet into the working tree (NEVER committed; taken out by
# `git checkout -- src/scenes/level/kinds.ts src/scenes/level/model.ts src/scenes/level/dev/dev.ts`):
#  - kinds.ts: GIVE_WAY, a switch of the page's own; model.ts reads it at two places, so that ONE page shows
#    the same state as R93 laid it (no solid gives way, the dead under every solid, the knight over every
#    solid) and as SCENE 45b lays it;
#  - dev.ts: loadGiveShow (the show for the stills), loadGiveCap (the cap row's crowd with `n` solids),
#    callsOf (the draw calls of one picture).
import sys
root = sys.argv[1]
p = root + '/src/scenes/level/kinds.ts'
s = open(p).read()
assert 'GIVE_WAY' not in s
s += '\n/** SCRATCH (the sheet\'s door): whether a standing solid gives way. */\nexport const GIVE_WAY = { on: true };\n'
open(p, 'w').write(s)

p = root + '/src/scenes/level/model.ts'
s = open(p).read()
old = '''    for (const st of standing) {
      // (c) The knight behind it.
'''
assert s.count(old) == 1
s = s.replace(old, '''    for (const st of standing) {
      if (!GIVE_WAY.on) continue;
      // (c) The knight behind it.
''')
old = '''    const standing = this.standing;
    for (let k = standing.length - 1; k >= 0; k--) {
      const st = standing[k]!;
      if ((aloft || st.anchor <= y)'''
assert s.count(old) == 1
s = s.replace(old, '''    const standing = this.standing;
    if (!GIVE_WAY.on) return -1;
    for (let k = standing.length - 1; k >= 0; k--) {
      const st = standing[k]!;
      if ((aloft || st.anchor <= y)''')
old = "import { BodyMoments, POSE_ALOFT,"
assert s.count(old) == 1
s = s.replace(old, "import { GIVE_WAY } from './kinds';\n" + old)
open(p, 'w').write(s)

p = root + '/src/scenes/level/dev/dev.ts'
s = open(p).read()
door = '''/** SCENE 45b's doors (scratch only). */
const giveCalls = { n: 0, idx: 0, hooked: false };
function listFacts(state: State): { list: string[]; thin: number[]; afterRider: number[] } {
  const twin = new SceneModel();
  twin.tick(state, []);
  const all = twin.list(state, 0);
  const rider = all.findIndex((it) => it.kind === 'rider');
  return {
    list: all.filter((it) => it.kind === 'solid' || it.kind === 'enemy' || it.kind === 'hazard' || it.kind === 'rider').map((it) => `${it.kind} ${it.id}${it.deadAt !== undefined ? ' dead' : ''}${it.seenThrough !== undefined ? ' seenThrough ' + it.seenThrough : ''}`),
    thin: all.filter((it) => it.kind === 'solid' && it.seenThrough !== undefined).map((it) => it.id),
    afterRider: all.filter((it, i) => it.kind === 'solid' && i > rider).map((it) => it.id),
  };
}
function loadGiveCap(row: string, n: number, on: boolean): Record<string, number> {
  GIVE_WAY.on = on;
  load('cap', row, 0);
  const state = need();
  const v = state.view;
  const solids = [];
  for (let i = 0; i < n; i++) {
    const x = (hashUnit(i, 31) - 0.5) * v.w * 0.9;
    const y = (hashUnit(i, 32) - 0.5) * v.h * 0.9;
    const cls = SOLID_CLASSES[i % SOLID_CLASSES.length]!;
    solids.push({ id: i + 1, class: cls, shape: cls === 'long' ? solidCapsule(x, y, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), hashUnit(i, 33) * Math.PI) : solidCircle(x, y, settingNumber(cls === 'medium' ? 'prop_medium_radius_L' : 'prop_small_radius_L')) });
  }
  state.field.solids = solids;
  scene.reset();
  scene.tick(state, []);
  const f = listFacts(state);
  return { enemies: state.enemies.length, solids: solids.length, seenThrough: f.thin.length, afterRider: f.afterRider.length, pillarCount: settingNumber('courtyard_pillar_count'), openFieldInView: settingNumber('prop_density_per_100L2') * v.w * v.h / 100, viewW: v.w, viewH: v.h };
}
/**
 * The show: one solid of each class in a row across the view, a body right north and one right south of
 * each (edge on edge, as near as the rules let a ground body stand), a danger mark whose far half lies
 * behind the pillar's picture. `knightNorthOf`: the knight right north of that solid. `dead`: the bodies
 * south of the solids die, and the picture is `dead` ticks later. `noNorth`: the solids with no body
 * north of them (the page's places and counts, no number of the game).
 */
function loadGiveShow(row: string, on: boolean, knightNorthOf: number, dead: number, noNorth: number[]): Record<string, unknown> {
  GIVE_WAY.on = on;
  load('demo', row, 0);
  const state = need();
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  state.shapes = [];
  state.field.gems = []; state.field.coins = []; state.field.pickups = []; state.field.chests = []; state.field.props = [];
  const small = settingNumber('prop_small_radius_L');
  const medium = settingNumber('prop_medium_radius_L');
  const at = (i: number) => v.w * (-0.36 + 0.24 * i);
  const y0 = v.h * 0.12;
  state.field.solids = [
    { id: 1, class: 'small', shape: solidCircle(at(0), y0, small) },
    { id: 2, class: 'medium', shape: solidCircle(at(1), y0, medium) },
    { id: 3, class: 'long', shape: solidCapsule(at(2), y0, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), 0) },
    { id: 4, class: 'pillar', shape: solidCircle(at(3), y0, small) },
  ];
  const placed: Record<string, unknown>[] = [];
  const south: number[] = [];
  state.field.solids.forEach((so, i) => {
    const r = so.shape.r;
    const spec = PHASE_1_BODIES[i % 2]!;
    const n = placeBody(state, spec, so.shape.x, so.shape.y - r);
    n.pos.y -= n.radius;
    n.prev = { ...n.pos };
    const s = placeBody(state, spec, so.shape.x, so.shape.y + r);
    s.pos.y += s.radius;
    s.prev = { ...s.pos };
    south.push(s.id);
    if (noNorth.includes(so.id)) state.enemies = state.enemies.filter((e) => e.id !== n.id);
    placed.push({ solid: so.id, class: so.class, x: so.shape.x, y: so.shape.y, r, north: noNorth.includes(so.id) ? null : n.id, northY: n.pos.y, south: s.id, southY: s.pos.y, body: n.body, bodyR: n.radius });
  });
  const p = state.field.solids[3]!.shape;
  addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'the sheet mark', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: p.x, y: p.y - p.r * 2, r: p.r * 3 }, liveAt: state.clock.tick * 2, endAt: state.clock.tick * 4, once: true, own: {} });
  const by = state.field.solids.find((so) => so.id === knightNorthOf);
  if (by) {
    state.rider.pos = { x: by.shape.x, y: by.shape.y - by.shape.r - riderRadius() };
    state.rider.prev = { ...state.rider.pos };
  }
  scene.reset();
  scene.tick(state, []);
  if (dead > 0) {
    state.clock.tick++;
    const events = state.enemies.filter((e) => south.includes(e.id)).map((e) => ({ type: 'enemyKilled' as const, tick: state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...e.pos } }));
    state.enemies = state.enemies.filter((e) => !south.includes(e.id));
    scene.tick(state, events);
    for (let i = 1; i < dead; i++) { state.clock.tick++; scene.tick(state, []); }
  }
  return { placed, view: { w: v.w, h: v.h, x: v.x, y: v.y }, knight: { ...state.rider.pos }, ...(dead > 0 ? {} : listFacts(state)) };
}
function hookCalls(): void {
  if (giveCalls.hooked) return;
  giveCalls.hooked = true;
  const gl = stage.gl as WebGL2RenderingContext;
  const de = gl.drawElements.bind(gl);
  gl.drawElements = (m, c, t, o) => { giveCalls.n++; giveCalls.idx += c; de(m, c, t, o); };
  const da = gl.drawArrays.bind(gl);
  gl.drawArrays = (m, f, c) => { giveCalls.n++; giveCalls.idx += c; da(m, f, c); };
  const dei = gl.drawElementsInstanced.bind(gl);
  gl.drawElementsInstanced = (m, c, t, o, n) => { giveCalls.n++; giveCalls.idx += c * n; dei(m, c, t, o, n); };
  const dai = gl.drawArraysInstanced.bind(gl);
  gl.drawArraysInstanced = (m, f, c, n) => { giveCalls.n++; giveCalls.idx += c * n; dai(m, f, c, n); };
}
/** The draw calls of one picture of the state in hand (the second of two, the first warms the pool). */
function callsOf(): { calls: number; indices: number } {
  hookCalls();
  scene.draw(need(), 0); stage.renderer.render(top); finish(stage);
  giveCalls.n = 0; giveCalls.idx = 0;
  scene.draw(need(), 0); stage.renderer.render(top); finish(stage);
  return { calls: giveCalls.n, indices: giveCalls.idx };
}

'''
anchor = '/** Start a run of the real rules'
assert anchor in s and 'function loadGiveCap' not in s
s = s.replace(anchor, door + anchor, 1)
anchor = '  startRun,\n'
assert anchor in s
s = s.replace(anchor, '  loadGiveCap,\n  loadGiveShow,\n  callsOf,\n' + anchor, 1)
def need_import(name, old, new):
    global s
    head = s.split("/** SCENE 45b's doors")[0]
    if name in head:
        return
    assert old in s, old
    s = s.replace(old, new, 1)
need_import('proseNumber', "import { settingNumber } from '../../../data/index';", "import { proseNumber, settingNumber } from '../../../data/index';")
need_import('PHASE_1_BODIES', "import { capScene, demoScene, devMarkTicks } from './demo-state';", "import { PHASE_1_BODIES, capScene, demoScene, devMarkTicks, placeBody } from './demo-state';")
need_import('SceneModel', "import { shownRing } from '../model';", "import { SceneModel, shownRing } from '../model';")
need_import('hashUnit', "import { createStage, finish } from '../../../core/renderer';", "import { createStage, finish } from '../../../core/renderer';\nimport { hashUnit } from '../../../core/rng';")
need_import('GIVE_WAY', "import type { DrawItem } from '../kinds';", "import type { DrawItem } from '../kinds';\nimport { GIVE_WAY, SOLID_CLASSES } from '../kinds';")
open(p, 'w').write(s)
print('door laid')

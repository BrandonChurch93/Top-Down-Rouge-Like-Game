// SOUND.md:697,1610; LA2-blackwood-weald.md:190. One uncurling patch,
// not a second warning for the invisible site hold (ENEMIES-behaviours.md:523).
// Use giant-rule-tell-real.test.ts's standing ride, not its all-circles oracle.
import { expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import type { LevelId, SimEvent } from '../../src/sim/index';
import { SNAG_GIANT, SNAG_RULE, snagTimes } from '../../src/sim/enemies/lands/la2';
import { SoundCounter } from '../../src/sound/index';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, rideBegun } from './read';

nothingRiddenAtTheRead();

const SEED = 1;
const FIGHT_S = 90;
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;

function firstGiant() {
  for (const land of levels) for (const lv of land.levels) {
    const fight = lv.fights.findIndex((f) => (f.cardName ?? f.who) === SNAG_GIANT);
    if (fight >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight };
  }
  throw new Error(`No fight of ${SNAG_GIANT}`);
}

it('one Briar Snags tell, B114 and wildcard A055 per slow patch; none for the hidden site hold', () => {
  rideBegun();
  const { level, fight } = firstGiant();
  const data = buildData();
  const start = { ...firstRideStart(data), level, firstRun: false };
  const sim = createSim(start, SEED, 'computer', buildModules());
  const { state, ctx } = sim;
  const fights = data.level(level).fights;
  const at = ctx.ticks(fights[fight]!.atS);
  state.fightsDone = fights.map((_, i) => i).filter((i) => i < fight);
  state.clock.wave = at - 1;
  const counter = new SoundCounter(start);
  counter.begin();
  const seen = new Set<number>();
  const patches: Beat[] = [], stores: Beat[] = [], heard: Beat[] = [];
  const fired: Record<string, number[]> = { B114: [], A055: [] };
  const cap = ctx.ticks(FIGHT_S);
  const times = snagTimes();
  let fought = 0;
  for (let i = 0; i < 2 * cap + at && fought < cap; i++) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step([{ type: 'steer', x: 0, y: 0 }]).events;
    for (const e of events) {
      if (e.type === 'attackBeat' && e.attack === SNAG_RULE) heard.push(e);
      for (const cue of counter.event(e)) {
        if (cue === 'B114' || cue === 'A055') fired[cue]!.push(e.type === 'attackBeat' ? e.hazard : -1);
      }
    }
    const boss = state.boss;
    if (boss?.stage !== 'fight') continue;
    const body = state.enemies.find((e) => e.id === boss.enemyId && !e.gone);
    if (!body) continue;
    fought++;
    for (const h of state.hazards) {
      if (h.owner !== 'enemies' || h.ownerId !== body.id || h.attack !== SNAG_RULE || seen.has(h.id)) continue;
      seen.add(h.id);
      if (h.shape.kind !== 'circle') throw new Error('Non-circular snag');
      const tick = state.clock.tick;
      const { x, y, r } = h.shape;
      const tell: Beat = { tick, type: 'attackBeat', body: body.body, id: body.id, hazard: h.id,
        attack: SNAG_RULE, beat: 'tell', class: 'none', pos: { x, y }, liveAt: h.liveAt };
      expect(h.phase).toBe('tell');
      if (h.effect === 'slow') {
        expect(h.mark?.kind).toBe('patch');
        expect(r).toBeGreaterThan(0);
        expect(h.liveAt).toBe(tick + ctx.ticks(times.tell));
        expect(h.endAt).toBe(h.liveAt + ctx.ticks(times.live));
        patches.push(tell);
      } else {
        // lands/shared.ts:207–225. Public shape and times, not the maker's bag.
        expect([h.effect, r, h.liveAt]).toEqual(['none', 0, h.endAt]);
        stores.push(tell);
      }
    }
  }
  expect(fought).toBe(cap);
  expect(patches.length).toBeGreaterThan(0);
  expect(stores.length).toBeGreaterThan(0);
  const place = ({ tick, id, pos, liveAt }: Beat) => ({ tick, id, pos, liveAt });
  expect(stores.map(place)).toEqual(patches.map((p) => ({
    ...place(p), liveAt: p.liveAt! + ctx.ticks(times.live) + ctx.ticks(times.rest),
  })));
  const ids = (beats: Beat[]) => beats.map((e) => e.hazard);
  expect(new Set([...ids(patches), ...ids(stores)]).size).toBe(patches.length + stores.length);
  const counts = counter.counts();
  const totals = { B114: counts['B114'] ?? 0, A055: counts['A055'] ?? 0 };
  console.log(JSON.stringify({ level, fought, patches: ids(patches), stores: ids(stores), heard: ids(heard),
    fired, totals, first: heard.slice(0, 2) }));
  expect({ heard, fired, totals }).toEqual({
    heard: patches, fired: { B114: ids(patches), A055: ids(patches) },
    totals: { B114: patches.length, A055: patches.length },
  });
}, SOUND_TEST_LIMIT_MS);

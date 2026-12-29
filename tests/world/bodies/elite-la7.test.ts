import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { eliteLA7 } from '../../../src/world/bodies/elite-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { makeEliteBed, PLAYS, start } from '../../sim/enemies/elites/bed';
import { item, recorder } from '../marks/raster';

it('keeps the standing Countess volley open between two rim pairs instead of snapping the Snare', () => {
  const look = 'enemy_la7_armillary_countess';
  for (const move of ['Armillary Ring-Volley', 'Fairy Ring Snare']) {
    const play = PLAYS.find(p => p.heading.startsWith(move + ','))!;
    const bed = makeEliteBed('Armillary Countess');
    const rider = play.rider(k => eliteNumber(play.heading, k));
    bed.rider(-rider.x, rider.y);
    start(bed, play.heading);
    for (const phase of ['tell', 'strike']) {
      const act = bed.e.act!;
      expect(act.state).toBe(phase);
      const { sink, parts } = recorder(0, act.until - 1);
      const body = item('enemy', { look, form: 'namedElite', state: act.state, card: act.card,
        stateSince: act.since, until: act.until, flags: 0, facing: -1 });
      eliteLA7(body, sink, 'field-la7/' + look, 243/2, 320, -243, 320, 0);
      const motes = parts.filter(p => p.colour === 0xed3852);
      const snap = parts.filter(p => p.shape === 'diamond');
      if (move === 'Armillary Ring-Volley') {
        expect(motes).toHaveLength(4);
        expect(snap).toHaveLength(0);
        for (const side of [-1, 1]) for (const row of [-1, 1]) {
          // Mirrored orb centre (42,82), with a 32-pixel outer hoop.
          expect(motes.some(p => (p.x-42)*side > 18 && (p.y-82)*row > 10 &&
            Math.abs(Math.hypot(p.x-42, p.y-82)-32) < 3)).toBe(true);
        }
      } else {
        expect(motes).toHaveLength(0);
        expect(snap).toHaveLength(1);
        expect(snap[0]!.x).toBeCloseTo(42);
        expect(snap[0]!.y).toBeGreaterThan(82);
      }
      if (phase === 'tell') while (bed.state.clock.tick < act.until) bed.step();
    }
  }
});

it('distinguishes a locked spear from a rotating wrist chain on the standing Huntsman', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const look = 'enemy_la7_huntsman_of_the_glade', key = 'field-la7/' + look, sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  onTestFinished(() => { showSheet(pack, sheet, false); });
  for (const move of ['Glamour Spear-Vault', 'Chain-Snare Orbit']) {
    const play = PLAYS.find(p => p.heading.startsWith(move + ','))!;
    const bed = makeEliteBed('Huntsman of the Glade');
    const distance = play.rider(k => eliteNumber(play.heading, k)).x;
    bed.rider(-.8*distance, .6*distance);
    start(bed, play.heading);
    const vault = move === 'Glamour Spear-Vault';
    for (const state of ['tell', 'strike']) {
      const act = bed.e.act!;
      expect(act.state).toBe(state);
      const angle = Math.atan2(act.dir.y, act.dir.x);
      const draw = (p: number) => {
        const { sink, parts } = recorder(0, act.since + p*(act.until-act.since));
        const body = item('enemy', { look, form: 'namedElite', state: act.state, card: act.card, angle,
          stateSince: act.since, until: act.until, flags: 0, facing: -1, size: .43 });
        let root = { x: NaN, y: NaN };
        let equipment = 0;
        sink.picture = (frame, x, y, w, h, rot) => {
          if (frame !== key) return;
          equipment = parts.length; // Vault feathers are behind the body.
          const dx = ((vault ? 289 : 242)/297-.5)*w, dy = ((vault ? 258 : 211)/320-1)*h;
          root = { x: x + dx*Math.cos(rot) - dy*Math.sin(rot), y: y + dx*Math.sin(rot) + dy*Math.cos(rot) };
        };
        fieldPainter(look)!(body, sink);
        const cue = parts.slice(equipment).filter(part => part.colour === 0x0b0913 && part.shape === (vault ? 'diamond' : 'disc'));
        expect(cue.length).toBeGreaterThan(0);
        const first = cue[0]!, offset = vault ? first.sx/2 : 0;
        expect(first.x-offset*Math.cos(first.rot)).toBeCloseTo(root.x);
        expect(first.y-offset*Math.sin(first.rot)).toBeCloseTo(root.y);
        if (vault) expect(first.rot).toBeCloseTo(angle);
        return first.rot;
      };
      const a = draw(.4), b = draw(.5);
      if (!vault) expect(Math.sin(b-a)).toBeGreaterThan(0);
      if (state === 'tell') while (bed.state.clock.tick < act.until) bed.step();
    }
  }
});

it('reads all four live Glade elite locks without painting the decoy or filling the split', () => {
  for (const [move, body] of [
    ['Glamour Spear-Vault', 'huntsman_of_the_glade'],
    ['Chain-Snare Orbit', 'huntsman_of_the_glade'],
    ['Fairy Ring Snare', 'armillary_countess'],
    ['Armillary Ring-Volley', 'armillary_countess'],
  ] as const) {
    const play = PLAYS.find(p => p.heading.startsWith(move + ','))!;
    const bed = makeEliteBed(play.heading.split(', ')[1]!);
    const rider = play.rider(k => eliteNumber(play.heading, k));
    bed.rider(-rider.x, rider.y);
    start(bed, play.heading);
    for (const state of ['tell', 'strike'] as const) {
      const act = bed.e.act!;
      expect(act.state).toBe(state);
      const angle = Math.atan2(act.dir.y, act.dir.x);
      const draw = (t: number, flags = 0, pale?: number) => {
        const { sink, parts } = recorder(0, act.since + t * (act.until - act.since));
        const enemy = item('enemy', { form: 'namedElite', state: act.state, card: act.card, angle,
          stateSince: act.since, until: act.until, flags, pale, facing: -1 });
        const tier = flags & FLAG.veteran ? '-veteran' : '';
        eliteLA7(enemy, sink, 'field-la7' + tier + '/enemy_la7_' + body + '_' + state,
          2, 3, body === 'armillary_countess' ? -1.37 : -1.67, 1.8, 0.13);
        return parts;
      };
      const parts = draw(0.9);
      expect(parts.length).toBeGreaterThan(0);
      expect(draw(0.9, 0, 1)).toHaveLength(0);
      expect(draw(0, FLAG.reduceMotion)).toEqual(draw(0.9, FLAG.reduceMotion));
      if (move === 'Glamour Spear-Vault') {
        expect(parts.find(p => p.shape === 'diamond')!.rot).toBeCloseTo(Math.PI);
      } else if (move === 'Chain-Snare Orbit') {
        expect(parts.every(p => p.shape === 'disc')).toBe(true);
      } else if (move === 'Fairy Ring Snare') {
        const xs = parts.map(p => p.x), ys = parts.map(p => p.y);
        expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(2 * (Math.max(...ys) - Math.min(...ys)));
      } else {
        for (const flags of [0, FLAG.veteran]) {
          const lights = draw(0.9, flags).filter(p => p.colour === 0xed3852);
          expect(lights).toHaveLength(4);
          const centre = lights.reduce((sum, p) => sum + p.x, 0) / 4;
          expect(lights.filter(p => p.x + p.sx < centre)).toHaveLength(2);
          expect(lights.filter(p => p.x - p.sx > centre)).toHaveLength(2);
        }
      }
      if (state === 'tell') while (bed.state.clock.tick < act.until) bed.step();
    }
  }
}, 15000);

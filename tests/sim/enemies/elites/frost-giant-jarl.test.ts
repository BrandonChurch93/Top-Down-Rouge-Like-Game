// Frost Giant Jarl (game-plan/ENEMIES-elites.md l.296): one test a card. It reads, it lays its tell, it hurts where
// the plan says, it ends. The bed and the proof are ./bed.ts; every place below is made of the card's own
// numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { half, prove } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('Frost Giant Jarl (ENEMIES-elites.md l.296)', () => {
  it('Glacial Cleave: a core disk, a band that grows from it, then three splinters', () => {
    prove({
      heading: 'Glacial Cleave, Frost Giant Jarl',
      rider: (n) => ({ x: half(n('range_L')), y: 0 }),
      marks: (_n, card) => card.acts[0]!.marks.filter((m) => m.from === 'tell').length,
      hits: (n) => [{ x: n('ahead_L'), y: 0 }, { x: n('ahead_L') + half(n('core_L') + n('reach_L')), y: 0 }, { x: n('ahead_L') - half(n('core_L') + n('reach_L')), y: 0 }],
      misses: (n) => [{ x: n('ahead_L') + n('reach_L') + n('reach_L'), y: 0 }],
      after: (bed, seen, n) => {
        expect(seen.laid.map((l) => l.form)).toEqual(['disk', 'band', 'shot', 'shot', 'shot']);
        expect(seen.laid.map((l) => l.cls)).toEqual(['Heavy', 'Heavy', 'Graze', 'Graze', 'Graze']);
        expect(seen.laid.map((l) => l.group)).toEqual([1, 1, 2, 2, 2]);
        // The band goes live as the core's beat ends and grows for its own time; the splinters are laid as the strike ends.
        expect(seen.laid[1]!.liveAt).toBe(seen.laid[0]!.endAt);
        expect(seen.laid[1]!.endAt - seen.laid[1]!.liveAt).toBe(bed.ctx.ticks(n('grow_s')));
        expect(seen.laid[2]!.at - seen.laid[0]!.liveAt).toBe(bed.ctx.ticks(n('strike_s')));
        expect(seen.laid[2]!.liveAt - seen.laid[2]!.at).toBe(bed.ctx.ticks(n('splinterTell_s')));
      },
    });
  });
  it('Frost-Wake Drag: a cone at his feet', () => {
    prove({
      heading: 'Frost-Wake Drag, Frost Giant Jarl',
      rider: (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }),
      marks: () => 1,
      hits: (n) => [{ x: half(n('reach_L')), y: 0 }],
      misses: (n) => [{ x: -half(n('reach_L')), y: 0 }, { x: 0, y: n('reach_L') }],
      after: (bed, seen, n) => {
        expect(seen.laid[0]!.form).toBe('cone');
        void bed; void n;
      },
    });
  });
});

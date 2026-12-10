// THE ONE DOOR OF THE WAY FORWARD IS THE CONTRACT'S (round T51; kit/addenda/036, rules 2 and 5; the contract
// builder's want of Dec 6, 2026, 12:24 AM MT: "facingDir goes and every forward weapon reads wayForward(state);
// nothing of yours then reads rider.faceTold or rider.dir").
//
// The plan (game-plan/GAME-PLAN-systems.md l.92): "Facing is the last direction ridden; he keeps it while
// standing still. Forward weapons use it." and l.93, the told facing. The rule of both lines is one function of
// the contract, wayForward(state) (src/sim/contract/state.ts): "No reader keeps a copy of this rule." A copy in
// the weapons' folder would stand still when the contract's rule moves (as the told DIRECTION of T51 did), so
// the folder's code is read here, file by file: no line of code in src/sim/weapons reads the rider's own words
// of the facing, and the old door's name is gone.
//
// What a test of the fights cannot hold, this holds: a copy that agrees with the rule today is still a copy.
// What the weapons DO with the way forward is held by facing_lines, facing_turned, facing_wings and aim_proof.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helper';

/** This file reads carried files: a named limit of its own (the rule of T37), not vitest's. */
const FILE_MS = 60_000;

const FOLDER = join(ROOT, 'src', 'sim', 'weapons');
/** The rider's own words of the facing (src/sim/contract/types.ts, Rider): read by the contract's function alone. */
const RIDERS_WORDS = ['dir', 'faceTold', 'faceToldDir', 'facing'] as const;
/** The folder's old door (frame.ts until T51). */
const OLD_DOOR = 'facingDir';

/** The lines of code of a file: no line of a comment, and no comment at a line's end. */
function codeOf(file: string): { line: number; text: string }[] {
  const out: { line: number; text: string }[] = [];
  let inBlock = false;
  readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
    let text = raw;
    if (inBlock) {
      const end = text.indexOf('*/');
      if (end < 0) return;
      text = text.slice(end + '*/'.length);
      inBlock = false;
    }
    for (let open = text.indexOf('/*'); open >= 0; open = text.indexOf('/*')) {
      const end = text.indexOf('*/', open);
      if (end < 0) { text = text.slice(0, open); inBlock = true; break; }
      text = text.slice(0, open) + text.slice(end + '*/'.length);
    }
    const tail = text.search(/(^|\s)\/\//);
    if (tail >= 0) text = text.slice(0, tail);
    if (text.trim() !== '') out.push({ line: i + 1, text });
  });
  return out;
}

describe('the way forward has one door, the contract\'s (T51; SYS l.92, l.93; kit/addenda/036)', () => {
  const files = readdirSync(FOLDER, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts')).sort();

  it('the folder is read: it holds its frame and its weapons', { timeout: FILE_MS }, () => {
    expect(files).toContain('frame.ts');
    expect(files.length).toBeGreaterThan(RIDERS_WORDS.length);
  });

  it('no line of code in src/sim/weapons reads rider.dir, rider.faceTold, rider.faceToldDir or the side his picture shows, and facingDir is gone', { timeout: FILE_MS }, () => {
    const words = new RegExp(`\\.\\s*(${RIDERS_WORDS.join('|')})\\b|\\b${OLD_DOOR}\\b`);
    const found: string[] = [];
    for (const f of files) {
      for (const c of codeOf(join(FOLDER, f))) {
        if (words.test(c.text)) found.push(`${f} l.${c.line}: ${c.text.trim()}`);
      }
    }
    expect(found).toEqual([]);
  });

  it('the forward weapons take the contract\'s own function, by its name, through the frame', { timeout: FILE_MS }, () => {
    const frame = codeOf(join(FOLDER, 'frame.ts')).map((c) => c.text).join('\n');
    expect(frame).toMatch(/import \{[^}]*\bwayForward\b[^}]*\} from '\.\.\/contract\/index'/);
    expect(frame).toMatch(/export \{ wayForward \}/);
    expect(frame).not.toMatch(/function wayForward\b/);
  });
});

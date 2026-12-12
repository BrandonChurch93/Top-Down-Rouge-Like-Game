// THE TURN OF THE STILLS TOOL (KIT 150): no more than TURNS runs of tests/world/kit/stills.mjs draw at one time on
// a seat. SINCE KIT 173 THAT IS ONE (the keeper's row O3308; the lead's pr136 and pr137 of Dec 12, 2026): two runs
// at one time did not paint every px alike (MEASURED Dec 11, 2026, in the stills of row O1615's test: 22 px of a
// button one step of one channel apart in 3 of 8 stills of one window; the cause is UNKNOWN), so a file that asks
// two runs at once (`Promise.all`) has the second wait for the first, and no file's run draws beside another's.
// What follows is KIT 150's own account, of the time when two drew at once.
//
// A run is a server of the source and a browser of its own; the files of tests/world/kit that draw before
// their tests each ask two runs at one time, and one list rides those files at once. Eight runs on a seat of 4
// cores and 8 GB ended a run of the lay test's with 1 (MEASURED Dec 10, 2026; assets-src/ui-kit/red/, KIT 150).
//
// HOW: a folder under out/work/ (ignored by git), a turn a folder `turn-<n>` in it that holds one file named by
// its holder's process number. A turn is TAKEN BY ONE RENAME of a folder made ready beside it, so two runs never
// hold one turn: a rename onto a folder that holds a file fails. A run that finds every turn held looks again
// after WAIT_MS. A TURN WHOSE HOLDER IS GONE IS FREE: its file is removed by its own name, and the empty folder is
// then any run's to take. A turn is GIVEN BACK when the run ends, however it ends (the process's `exit`): the
// holder's own file by its name, then the folder if it is empty. Nothing of another holder is ever removed.
// Nothing here draws, and nothing drawn waits on it: the wait is before the page is served.
import { mkdirSync, readdirSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../../../tools/lib.mjs';

/** How many runs of the tool draw at one time on a seat: ONE since KIT 173 (it was two until then: the two a file
 * asks for, its stills with their words and without). Held by ui_kit.stills_turn.test.ts: two draws asked at one
 * time are never two alive. */
export const TURNS = 1;
/** The seat's folder of turns. */
export const TURN_DIR = join(ROOT, 'out', 'work', 'stills-turn');
/** How long a run that found every turn held waits before it looks again, in ms. */
const WAIT_MS = 500;

/** Whether a process of that number lives on this seat (a signal of nothing: ESRCH says no). */
const lives = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code !== 'ESRCH'; } };

/**
 * Takes a turn; answers when it is held, with `slot` (its folder) and `release` (gives it back; twice does no
 * harm). `dir`, `turns`, `pid`, `waitMs` and `alive` are the seat's own unless a test names others; `atExit` false
 * leaves the giving back to the caller.
 */
export async function takeTurn({ dir = TURN_DIR, turns = TURNS, pid = process.pid, waitMs = WAIT_MS, alive = lives, atExit = true } = {}) {
  mkdirSync(dir, { recursive: true });
  const ready = join(dir, `ready-${pid}-${process.pid}`);
  const own = String(pid);
  for (;;) {
    for (let n = 0; n < turns; n++) {
      const slot = join(dir, `turn-${n}`);
      // A holder that is gone holds nothing: its file goes by its own name, the folder stays for the rename.
      let holders = [];
      try { holders = readdirSync(slot); } catch (e) { if (e.code !== 'ENOENT') throw e; }
      for (const holder of holders) if (/^\d+$/.test(holder) && !alive(Number(holder))) rmSync(join(slot, holder), { force: true });
      rmSync(ready, { recursive: true, force: true });
      mkdirSync(ready);
      writeFileSync(join(ready, own), own);
      try {
        renameSync(ready, slot);
      } catch (e) {
        // Held: the folder holds its holder's file (ENOTEMPTY; EEXIST on some file systems).
        if (e.code !== 'ENOTEMPTY' && e.code !== 'EEXIST') throw e;
        continue;
      }
      const release = () => {
        rmSync(join(slot, own), { force: true });
        try { rmdirSync(slot); } catch (e) { if (e.code !== 'ENOTEMPTY' && e.code !== 'EEXIST' && e.code !== 'ENOENT') throw e; }
      };
      if (atExit) process.once('exit', release);
      return { slot, release };
    }
    rmSync(ready, { recursive: true, force: true });
    await new Promise((done) => setTimeout(done, waitMs));
  }
}

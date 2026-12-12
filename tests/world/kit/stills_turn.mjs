// THE TURN OF THE STILLS TOOL (KIT 150): no more than TURNS runs of tests/world/kit/stills.mjs draw at one time on
// a seat. A run is a server of the source and a browser of its own; the files of tests/world/kit that draw before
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

/** How many runs of the tool draw at one time on a seat: the two a file asks for (its stills with their words
 * and without), the load the lay test has always ridden alone. */
export const TURNS = 2;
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

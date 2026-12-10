"""
WHERE THE KNIGHT'S OWN WEAPONS STRIKE: THE TRIAL CODE OF ONE SHEET (the lead's order of Dec 6, 2026, 9:28 AM MT). NOTHING BUILT.

  python3 assets-src/fx-greatsword/reach_code.py lay     the trial into the working tree (git apply reach-trial.patch)
  python3 assets-src/fx-greatsword/reach_code.py build   the trial out of it again (git apply -R), the build as HEAD holds it
  python3 assets-src/fx-greatsword/reach_code.py is      says which of the two the tree is

The patch holds src/world/effects/reach.ts (the picks and the switches), the lines of weapons.ts, index.ts, starters.ts and hatchets.ts that read
them, and the dev page's part (dev.ts: the twin of the Greatsword's sector on the ground, the door `reach`). It is the tree of the commit 0ab759ed (before it 36ba617c, without the fill's second strength)
("TRIAL, NOT A HAND-IN"), which the weapons builder's script weighs; the commits after it hold the build. A trial is laid for the dev page's stills
alone (src/world/effects/dev/still.mjs, --reach ... --reachstate trial|thin|over): never measured as the build, never handed in.
"""
import os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PATCH = 'assets-src/fx-greatsword/reach-trial.patch'
TRIAL_FILE = 'src/world/effects/reach.ts'


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True)


def main():
    how = sys.argv[1] if len(sys.argv) > 1 else 'is'
    laid = os.path.exists(os.path.join(ROOT, TRIAL_FILE))
    if how == 'is':
        print('the TRIAL is laid' if laid else 'the build (no trial)')
        return
    if how not in ('lay', 'build'):
        sys.exit('reach_code.py lay|build|is')
    if (how == 'lay') == laid:
        print('already so: ' + ('the TRIAL is laid' if laid else 'the build (no trial)'))
        return
    r = git('apply', *([] if how == 'lay' else ['-R']), PATCH)
    if r.returncode != 0:
        sys.exit(f'reach_code.py: the patch does not go {"on" if how == "lay" else "off"}: {r.stderr.strip()}')
    print('laid: the TRIAL' if how == 'lay' else 'taken out: the build')


if __name__ == '__main__':
    main()

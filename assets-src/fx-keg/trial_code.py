"""
DEAD FUSE: THE TRIAL CODE OF THE SHEET OF DEC 6, 2026, 9:11 AM MT (assets-src/fx-keg/trial_sheet.py). NOTHING BUILT.

  python3 assets-src/fx-keg/trial_code.py <b|c|all|build>

Lays a TRIAL into the working tree's src/world/effects/deadfuse.ts from the build as HEAD holds it (`git show HEAD:...`), for the dev page's stills
alone; `build` restores the file to HEAD's, byte for byte. A trial is never committed and never measured as the build: trial_sheet.py dies where
the word TRIAL stands in the painter. Every number below is a PICK of the trial, named in trial_code.json for the sheet's head.

  b   the lead's words: "each puff laid twice (the second later, larger, weaker) and turning a little, so the lump opens as it thins, and the
      puffs rising from under the flash over the first two steps"
  c   "the grit as three to five small solid specks that fly and fade, no dashed line"

MEASURED on the trial `all` (Dec 6, 2026, 9:18 AM MT): tsc 0; tests/world/effects/deadfuse.test.ts, the bound "no picture of it is drawn larger than
its file" (the elite's pop, the sharpest window, the level's start view, every tick): passed with the second puff 1.35 larger; 11 of the file's 22
clauses fail on the trial, as they should (they hold the build).
"""
import subprocess
import sys
ROOT = __import__('pathlib').Path(__file__).resolve().parents[2]
keep = subprocess.run(['git', 'show', 'HEAD:src/world/effects/deadfuse.ts'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
dst = str(ROOT / 'src/world/effects/deadfuse.ts')
st = sys.argv[1]
if st == 'build':
    open(dst, 'w').write(keep); print('restored'); sys.exit(0)
B, C = st in ('b', 'all'), st in ('c', 'all')
s = keep
if B:
    old = """    for (const puff of popPuffs(p.id)) {
      const w = r * DEAD_FUSE.puffSize * DEAD_FUSE.puffWide * puff.size * grown;
      sink.picture(DEAD_FUSE_PUFF, p.at.x + Math.cos(puff.way) * d, p.at.y + Math.sin(puff.way) * d * DEAD_FUSE.flashFlat - up, w, (w * f.hL) / f.wL, puff.turn, WHITE, alpha, 0.5, 0.5);
    }
"""
    new = """    // TRIAL B (the working tree alone): each puff laid twice and turning, rising from under the flash
    const T = { rise: 2, late: 1.5, larger: 1.35, coreFrom: 0.75, coreTo: 0.3, spin: 0.5 };
    const life = clamp01(p.ago / (strike + recover));
    const risen = clamp01(p.ago / T.rise);
    const whole = alpha * risen;                                  // the two together are never stronger than the build's one
    const core = whole * mix(T.coreFrom, T.coreTo, rec);          // the first, the lump: it gives way as the recovery goes
    const soft = core >= 1 ? 0 : 1 - (1 - whole) / (1 - core);    // the second: what is left of the whole
    const agoLate = Math.max(0, p.ago - T.late);
    const spentLate = clamp01(agoLate / strike);
    const outLate = 1 - (1 - spentLate) * (1 - spentLate);
    const recLate = clamp01((agoLate - strike) / recover);
    const dLate = r * (mix(DEAD_FUSE.puffFrom, DEAD_FUSE.puffTo, outLate) + DEAD_FUSE.puffDrift * recLate);
    const puffsNow = popPuffs(p.id);
    for (const puff of puffsNow) {
      const w = r * DEAD_FUSE.puffSize * DEAD_FUSE.puffWide * puff.size * grown * T.larger;
      const way = puff.turn < 0 ? 1 : -1;
      if (soft > 0) sink.picture(DEAD_FUSE_PUFF, p.at.x + Math.cos(puff.way) * dLate, p.at.y + Math.sin(puff.way) * dLate * DEAD_FUSE.flashFlat - up, w, (w * f.hL) / f.wL, puff.turn + Math.PI / 2 + way * T.spin * life, WHITE, soft, 0.5, 0.5);
    }
    for (const puff of puffsNow) {
      const w = r * DEAD_FUSE.puffSize * DEAD_FUSE.puffWide * puff.size * grown;
      const way = puff.turn < 0 ? -1 : 1;
      if (core > 0) sink.picture(DEAD_FUSE_PUFF, p.at.x + Math.cos(puff.way) * d, p.at.y + Math.sin(puff.way) * d * DEAD_FUSE.flashFlat - up, w, (w * f.hL) / f.wL, puff.turn + way * T.spin * life, WHITE, core, 0.5, 0.5);
    }
"""
    assert old in s; s = s.replace(old, new)
if C:
    old = """    for (const grit of popGrits(p.id)) {
      const d = r * mix(DEAD_FUSE.gritFrom, DEAD_FUSE.gritTo, out) * grit.far;
      const own = grit.mirror ? -DEAD_FUSE_CUT.gritRot : DEAD_FUSE_CUT.gritRot;
      sink.picture(DEAD_FUSE_GRIT, p.at.x + Math.cos(grit.way) * d, p.at.y + Math.sin(grit.way) * d * DEAD_FUSE.flashFlat, g.wL * s, (grit.mirror ? -g.hL : g.hL) * s, grit.way - own, WHITE, alpha, DEAD_FUSE_CUT.gritMid[0], DEAD_FUSE_CUT.gritMid[1]);
    }
"""
    new = """    // TRIAL C (the working tree alone): the grit as three to five small solid specks that fly and fade; no picture, no dashed line
    const K = { least: 3, colour: 0x41342b, size: 0.02, sizeMost: 1.4, hop: 0.07, long: 0.6 };
    void s;
    const specks = popGrits(p.id);
    const n = K.least + Math.floor(shareOf(countOf(p.id), 50) * (specks.length - K.least + 1));
    for (let i = 0; i < Math.min(n, specks.length); i++) {
      const grit = specks[i]!;
      const d = r * mix(DEAD_FUSE.gritFrom, DEAD_FUSE.gritTo, out) * grit.far;
      const big = r * K.size * mix(1, K.sizeMost, shareOf(countOf(p.id), 60 + i));
      const hop = r * K.hop * Math.sin(Math.PI * spent);
      sink.add('disc', p.at.x + Math.cos(grit.way) * d, p.at.y + Math.sin(grit.way) * d * DEAD_FUSE.flashFlat - hop, big * (1 + K.long * (1 - spent)), big * DEAD_FUSE.flashFlat, Math.atan2(Math.sin(grit.way) * DEAD_FUSE.flashFlat, Math.cos(grit.way)), K.colour, alpha);
    }
"""
    assert old in s; s = s.replace(old, new)
open(dst, 'w').write(s); print('laid', st)

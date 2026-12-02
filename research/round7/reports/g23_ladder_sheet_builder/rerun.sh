#!/bin/bash
# Rebuild the whole G23 depth-ladder sheet (about 1.5 minutes). Writes only inside this folder.
set -e
cd "$(dirname "$0")"
mkdir -p work
python3 src/ladder_cells.py > work/run.log     # 144 cells -> work/cells.pkl
python3 src/assemble.py                        # pages/, key.csv, QUESTIONS-naive.txt, ladder_*.png
python3 src/proof.py > work/proof_run.log      # proof.csv, work/proof_summary.json
grep -m1 worst work/proof_run.log

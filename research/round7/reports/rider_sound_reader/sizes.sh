#!/bin/sh
# Sizes in bytes and line counts of the files read. Run: sh sizes.sh > SIZES.txt
cd /tmp/lead_cite/tree/game-plan && wc -c -l GAME-PLAN-systems.md GAME-PLAN-exact-rules.md BALANCE-feel.md BALANCE-build.md SPINE.md BALANCE.md | head -c 900
wc -c -l /tmp/dk_integrate/research/round2/sound_asset_list.md /home/user/workspace/dk_decisions/round7/lead/sound/BRIEF.md /home/user/workspace/dk_decisions/round7/lead/sound/READER-SHEET.md | head -c 600

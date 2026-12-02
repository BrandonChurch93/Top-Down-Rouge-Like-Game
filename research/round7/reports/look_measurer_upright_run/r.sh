#!/bin/bash
# r.sh KEY x0 y0 x1 y1 name  -> crops/<name>.png
cd /home/user/workspace/dk_decisions/round7/look_measurer_upright_run
P=$(python3 -c "from refs import REFS;print(REFS['$1'])")
W=$(python3 -c "from PIL import Image;print(Image.open('''$P''').size[0])")
nice python3 /home/user/workspace/dk_decisions/round7/lead/g2/look/ruler.py "$P" $2 $3 $4 $5 crops/$6.png --ptw 393 --max ${7:-900000}

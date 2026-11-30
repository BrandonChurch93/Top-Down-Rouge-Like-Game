import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R5 = "game/references/drafts/round-5/clean"
OUT = "r6/clean"
os.makedirs(OUT, exist_ok=True)
os.makedirs("r6/prompts", exist_ok=True)

# First inspect UI52-3_m1 around y=1200..1310 to get exact bottom frame coords
im3 = Image.open(f"{R5}/Rouge lite Game - Round 5 UI52-3_m1 take 2 - Clean - 852x1846.webp").convert("RGB")
crop3 = im3.crop((0, 1200, 852, 1310))
d = ImageDraw.Draw(crop3)
for y in range(0, 110, 10):
    d.line([(0, y), (852, y)], fill=(0, 220, 255), width=1)
    d.text((6, y+1), str(1200+y), fill=(255, 255, 0))
crop3.save("/tmp/chk_ui52_3_bottom.jpg", quality=92)

# Also build clean mutation cut-out reference sheets for UI84 m2:
# 1) Landscape pair (for UI84-1_m2, UI84-2_m2, UI84-4_m2)
# 2) Portrait 852x1846 pair (for UI84-3_m2 so all passed images match upright phone aspect!)
mu66 = Image.open("game/references/drafts/round-4/clean/Rouge lite Game - Round 4 MU6-6 take 2 - Clean - 1450x1085.png").convert("RGB")
mu53 = Image.open("game/references/drafts/round-4/clean/Rouge lite Game - Round 4 MU5-3 - Clean - 1448x1086.png").convert("RGB")

# Crop tightly around the horse + mutation feature
c66 = mu66.crop((140, 140, 1220, 960))
c53 = mu53.crop((140, 140, 1340, 960))
font = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 34)

land = Image.new("RGB", (1440, 660), (14, 14, 16))
land.paste(c66.resize((680, 516), Image.LANCZOS), (20, 90))
land.paste(c53.resize((680, 464), Image.LANCZOS), (740, 116))
dl = ImageDraw.Draw(land)
dl.text((40, 24), "MU6-6 take 2: Radiant Glory (golden halo & wings)", fill=(255, 215, 110), font=font)
dl.text((760, 24), "MU5-3: Ironclad (steel barding & chainmail)", fill=(210, 220, 235), font=font)
land.save("r6/code/UI84_cutouts_land.png")

port = Image.new("RGB", (852, 1846), (14, 14, 16))
port.paste(c66.resize((780, 592), Image.LANCZOS), (36, 180))
port.paste(c53.resize((780, 533), Image.LANCZOS), (36, 980))
dp = ImageDraw.Draw(port)
f_sm = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 28)
dp.text((36, 120), "MU6-6 take 2: Radiant Glory (golden halo & wings)", fill=(255, 215, 110), font=f_sm)
dp.text((36, 920), "MU5-3: Ironclad (steel barding & chainmail)", fill=(210, 220, 235), font=f_sm)
port.save("r6/code/UI84_cutouts_portrait.png")

# Also build an 852x1846 reference canvas from UI52-3_m2 take 2 (794x1981) ONLY? No, keep original UI52-3_m2 take 2
# Wait: check exact dimensions of UI52-3_m1 take 2 (852x1846) and UI52-3_m2 take 2 (794x1981)!
print("Created cutout sheets + /tmp/chk_ui52_3_bottom.jpg")

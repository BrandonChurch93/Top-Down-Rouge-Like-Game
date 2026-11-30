#!/usr/bin/env python3
"""Build a plain 3x3 board of the 9 achievement reward catalogue looks for UI79."""
from PIL import Image, ImageDraw, ImageFont

W = "/home/user/workspace"
co2 = Image.open(f"{W}/game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO2 - Clean - 1672x941.png").convert("RGB")
# Crop the top row of CO2 cleanly into 3 looks: CO2-1 (left), CO2-2 (mid), CO2-3 (right)
co2_1 = co2.crop((0, 0, 560, 480))
co2_2 = co2.crop((560, 0, 1080, 480))
co2_3 = co2.crop((1080, 0, 1672, 480))

def load_r4(code):
    return Image.open(f"{W}/game/references/drafts/round-4/clean/Rouge lite Game - Round 4 {code} - Clean - 1515x1038.png").convert("RGB")

looks = [
    ("1. Dawnbringer -> Crowned Marshal (CO2-3)", co2_3),
    ("2. Rider of Every Beast -> Gravewarden (CO10-3)", load_r4("CO10-3")),
    ("3. Unbroken Oath -> Obsidian Ember dye (CO13-5)", load_r4("CO13-5")),
    ("4. Forge Master -> Crown of Swords (CO2-2)", co2_2),
    ("5. Bound in Union -> Sunward Paladin (CO10-2)", load_r4("CO10-2")),
    ("6. Unscathed -> Winged Helm (CO2-1)", co2_1),
    ("7. All Six Ablaze -> Dragonslayer (CO10-1)", load_r4("CO10-1")),
    ("8. Slayer of Hosts -> Galaxy dye (CO13-1)", load_r4("CO13-1")),
    ("9. Keeper of the Bestiary -> Many-coloured dye (CO13-3)", load_r4("CO13-3")),
]

CW, CH = 500, 360
PAD = 16
LH = 36
canvas = Image.new("RGB", (3*CW + 4*PAD, 3*(CH+LH) + 4*PAD), (0, 0, 0))
draw = ImageDraw.Draw(canvas)
font = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 18)

for i, (lbl, im) in enumerate(looks):
    r, c = divmod(i, 3)
    x = PAD + c*(CW+PAD)
    y = PAD + r*(CH+LH+PAD)
    # Fit im into CW x CH preserving aspect on pure black
    im_copy = im.copy()
    im_copy.thumbnail((CW, CH), Image.LANCZOS)
    ox = x + (CW - im_copy.size[0]) // 2
    oy = y + (CH - im_copy.size[1]) // 2
    canvas.paste(im_copy, (ox, oy))
    draw.text((x + 6, y + CH + 6), lbl, fill=(255, 230, 140), font=font)

out = f"{W}/r6/code/UI79_looks_board.png"
canvas.save(out)
print("Wrote", out, canvas.size)

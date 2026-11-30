import os
from PIL import Image, ImageDraw, ImageFont

os.makedirs("r6/code", exist_ok=True)
R5 = "game/references/drafts/round-5/clean"
R4 = "game/references/drafts/round-4/clean"
font = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 26)
f_sm = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 20)

# 1) Armour cut-outs (CO9-1 take 2 Tourney Champion + CO9-5 Old Legion)
a1 = Image.open(f"{R4}/Rouge lite Game - Round 4 CO9-1 take 2 - Clean - 1515x1038.png").convert("RGB").crop((180, 120, 1340, 940))
a2 = Image.open(f"{R4}/Rouge lite Game - Round 4 CO9-5 - Clean - 1515x1038.png").convert("RGB").crop((180, 120, 1340, 940))
arm = Image.new("RGB", (1440, 620), (14, 14, 16))
arm.paste(a1.resize((680, 480), Image.LANCZOS), (20, 95))
arm.paste(a2.resize((680, 480), Image.LANCZOS), (740, 95))
d = ImageDraw.Draw(arm)
d.text((30, 30), "CO9-1 take 2: Tourney Champion (700)", fill=(255, 215, 110), font=font)
d.text((750, 30), "CO9-5: Old Legion (800)", fill=(255, 215, 110), font=font)
arm.save("r6/code/UI75_armour_cutouts.png")

# 2) Dyes cut-outs (CO11-1 Azure & gold + CO12-2 Patterned Damascus steel)
d1 = Image.open(f"{R4}/Rouge lite Game - Round 4 CO11-1 - Clean - 1515x1038.png").convert("RGB").crop((180, 120, 1340, 940))
d2 = Image.open(f"{R4}/Rouge lite Game - Round 4 CO12-2 - Clean - 1515x1038.png").convert("RGB").crop((180, 120, 1340, 940))
dye = Image.new("RGB", (1440, 620), (14, 14, 16))
dye.paste(d1.resize((680, 480), Image.LANCZOS), (20, 95))
dye.paste(d2.resize((680, 480), Image.LANCZOS), (740, 95))
dd = ImageDraw.Draw(dye)
dd.text((30, 30), "CO11-1: Azure and gold (250)", fill=(130, 210, 255), font=font)
dd.text((750, 30), "CO12-2: Patterned Damascus steel (400)", fill=(215, 220, 230), font=font)
dye.save("r6/code/UI75_dyes_cutouts.png")

# 3) Weapons cut-outs from Round 3 WE3 Icons + WE3
we = Image.open("game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE3 Icons - Clean - 1672x941.png").convert("RGB")
we.resize((1200, 675), Image.LANCZOS).save("r6/code/UI75_weapons_cutouts.png")

# 4) Exact-proportion portrait 852x1846 guide for UI75-3_m2 (Armour anchor)
# Spec: 393x852 pt -> scale k = 852/393 = 2.1679 px/pt
# Tabs: 115x48 pt -> 249x104 px at x=35/301/568, y=251/373 (gap 17 px = 8 pt)
# Header: y=55..215 (Back >=108x108 px, STORE title, wallet 4,825)
# Compact preview plinth: y=500..940
# 2x2 stock grid: y=960..1530 (Tourney Champion 700 selected, Old Legion 800, Borderland Keep lock, Crowned Marshal lock)
# Fixed bottom dock: y=1555..1795 (selected name 'Tourney Champion' + BUY 700 button y=1617..1745 = 128 px = 59 pt!)
u3 = Image.open(f"{R5}/Rouge lite Game - Round 5 UI40-3_m2 - Clean - 794x1981.webp").convert("RGB")
u47 = Image.open(f"{R5}/Rouge lite Game - Round 5 UI47-1 - Clean - 1670x941.webp").convert("RGB")

p3 = Image.new("RGB", (852, 1846), (18, 15, 13))
dp3 = ImageDraw.Draw(p3)
# Header bar guide
dp3.rectangle([24, 52, 828, 198], outline=(200, 155, 65), width=3)
dp3.rectangle([34, 70, 148, 182], outline=(100, 220, 255), width=3) # Back >= 50pt
dp3.text((290, 98), "STORE", fill=(245, 205, 110), font=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 48))
dp3.text((620, 108), "4,825", fill=(245, 215, 130), font=font)
# 3x2 tabs (250x106 px each = 115x49 pt!)
tabs = ["WEAPONS", "ARMOUR", "DYES", "BANNERS", "CARD FRAMES", "HORSE CLOTH"]
xs = [34, 301, 568]; ys = [226, 352]
for i, t in enumerate(tabs):
    r, c = divmod(i, 3)
    x0, y0 = xs[c], ys[r]
    fill = (195, 125, 28) if t == "ARMOUR" else (34, 28, 24)
    dp3.rectangle([x0, y0, x0+250, y0+106], fill=fill, outline=(225, 180, 85), width=3)
    dp3.text((x0+18, y0+38), t, fill=(255, 248, 225) if t!="ARMOUR" else (25, 16, 8), font=f_sm)
# Paste cropped Tourney Champion preview from UI40-3_m2 (no old chrome)
prev3 = u3.crop((70, 390, 725, 895)).resize((560, 430), Image.LANCZOS)
p3.paste(prev3, (146, 482))
dp3.rectangle([34, 476, 818, 924], outline=(185, 145, 65), width=3)
# Paste cropped 2x2 stock art from UI40-3_m2
stock3 = u3.crop((35, 1100, 760, 1920)).resize((784, 590), Image.LANCZOS)
p3.paste(stock3, (34, 944))
# Fixed bottom dock (selected name + BUY 700 >= 56 pt)
dp3.rectangle([34, 1554, 818, 1796], fill=(28, 22, 18), outline=(215, 170, 75), width=3)
dp3.text((235, 1564), "Tourney Champion", fill=(245, 210, 120), font=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 34))
dp3.rectangle([48, 1624, 804, 1756], fill=(225, 152, 36), outline=(255, 225, 130), width=4)
dp3.text((315, 1666), "BUY  700", fill=(28, 18, 8), font=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 44))
p3.save("r6/code/UI75-3_m2_canvas.png")

# Also pad UI47-1 finish swatch & Armour cutouts to 852x1846 so upright phone call gets ONLY 852x1846 images!
p3_ref = Image.new("RGB", (852, 1846), (16, 14, 12))
p3_ref.paste(u47.resize((812, 457), Image.LANCZOS), (20, 40))
p3_ref.paste(a1.resize((780, 550), Image.LANCZOS), (36, 560))
p3_ref.paste(a2.resize((780, 550), Image.LANCZOS), (36, 1180))
dr = ImageDraw.Draw(p3_ref)
dr.text((36, 515), "CO9-1 take 2: Tourney Champion", fill=(255, 215, 110), font=font)
dr.text((36, 1135), "CO9-5: Old Legion", fill=(255, 215, 110), font=font)
p3_ref.save("r6/code/UI75-3_m2_refs_852x1846.png")

# 5) Exact-proportion sideways 1846x852 guide for UI75-4_m2 (Armour anchor)
# Spec: 852x393 pt -> scale k = 1846/852 = 2.1667 px/pt
# Header: y=14..132 (Back 112x108 px = 51x50 pt!)
# 6-tab row: x=120..1726, y=147..255 (108 px = 50 pt tall, 6 equal tabs 252 px wide + 18 px gaps!)
# Preview LEFT: x=120..710, y=272..656; Selected name + BUY 700 below preview: y=670..798 (128 px = 59 pt!)
# 2x2 Stock RIGHT: x=734..1726, y=272..810
u4 = Image.open(f"{R5}/Rouge lite Game - Round 5 UI40-4_m2 - Clean - 1846x852.webp").convert("RGB")
p4 = Image.new("RGB", (1846, 852), (18, 15, 13))
dp4 = ImageDraw.Draw(p4)
dp4.rectangle([100, 12, 1746, 128], outline=(200, 155, 65), width=3)
dp4.rectangle([118, 18, 232, 124], outline=(100, 220, 255), width=3) # Back >= 50pt
dp4.text((835, 38), "STORE", fill=(245, 205, 110), font=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 46))
dp4.text((1540, 48), "4,825", fill=(245, 215, 130), font=font)
for i, t in enumerate(tabs):
    x0 = 118 + i * 271
    fill = (195, 125, 28) if t == "ARMOUR" else (34, 28, 24)
    dp4.rectangle([x0, 144, x0+254, 254], fill=fill, outline=(225, 180, 85), width=3)
    dp4.text((x0+16, 186), t, fill=(255, 248, 225) if t!="ARMOUR" else (25, 16, 8), font=f_sm)
# Preview left
prev4 = u4.crop((45, 195, 675, 680)).resize((580, 395), Image.LANCZOS)
p4.paste(prev4, (124, 274))
dp4.rectangle([118, 270, 710, 818], outline=(185, 145, 65), width=3)
dp4.text((225, 632), "Tourney Champion", fill=(245, 210, 120), font=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 32))
dp4.rectangle([136, 684, 692, 804], fill=(225, 152, 36), outline=(255, 225, 130), width=4)
dp4.text((310, 720), "BUY  700", fill=(28, 18, 8), font=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf", 42))
# 2x2 Stock right
stock4 = u4.crop((710, 190, 1795, 815)).resize((992, 548), Image.LANCZOS)
p4.paste(stock4, (734, 270))
p4.save("r6/code/UI75-4_m2_canvas.png")

print("Built all UI75 ref boards + m2 layout canvases!")

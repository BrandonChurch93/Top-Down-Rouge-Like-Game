# A quick look only (lead's own mock, not the compose tool): three Codex tabs on the upright phone, four ways.
from PIL import Image, ImageDraw, ImageFont
K = 3  # px per pt
FONT = '/home/user/workspace/dk_compose/fonts/Vollkorn-wght.ttf'
def font(pt):
    f = ImageFont.truetype(FONT, round(pt*K))
    try: f.set_variation_by_axes([700])
    except Exception as e: pass
    return f
sel = Image.open('/home/user/workspace/dk_compose/parts/tab.selected.webp').convert('RGBA')
uns = Image.open('/home/user/workspace/dk_compose/parts/tab.unselected.webp').convert('RGBA')
def plate(src, w_pt, h_pt=52, rivets=True):
    W, H = round(w_pt*K), round(h_pt*K)
    s = H / src.height
    im = src.resize((round(src.width*s), H), Image.LANCZOS)
    cap = round(im.width*0.11)   # cap incl. rivet
    if not rivets:
        cap = round(im.width*0.035)  # only the bevel
    out = Image.new('RGBA', (W, H), (0,0,0,0))
    left = im.crop((0,0,cap,H)); right = im.crop((im.width-cap,0,im.width,H))
    mid = im.crop((round(im.width*0.3),0,round(im.width*0.7),H)).resize((max(1,W-2*cap),H), Image.BILINEAR)
    out.paste(left,(0,0)); out.paste(mid,(cap,0)); out.paste(right,(W-cap,0))
    return out
def tab(d, canvas, x, y, w, label, pt, selected):
    p = plate(sel if selected else uns, w, rivets=not selected and False)
    canvas.alpha_composite(p, (round(x*K), round(y*K)))
    f = font(pt); l,t,r,b = f.getbbox(label); tw = (r-l)/K
    tx = x + (w - tw)/2; cy = y + 26
    col = (40,24,8,255) if selected else (232,224,205,255)
    d.text((round(tx*K)-l, round(cy*K)), label, font=f, fill=col, anchor='lm')
    return tw
def width(label, pt):
    f = font(pt); l,t,r,b = f.getbbox(label); return (r-l)/K
labels = ['ARMOURY','BESTIARY','ACHIEVEMENTS']
W, H = 393*K, 150*K
def new():
    c = Image.new('RGBA', (W, H), (24,22,22,255)); return c, ImageDraw.Draw(c)
outs = []
# A: one row, 13 pt, equal padding
for name, pt in (('A one row, 13 pt', 13), ('D one row, 15 pt, padding 11.5', 15)):
    c, d = new(); ws = [width(l, pt) for l in labels]; p = (361 - 16 - sum(ws))/6; x = 16
    for i,(l,w) in enumerate(zip(labels, ws)):
        tab(d, c, x, 20, w+2*p, l, pt, i==1); x += w+2*p+8
    d.text((16*K, 90*K), f'{name}: padding {p:.1f} pt, widths ' + ', '.join(f'{w+2*p:.1f}' for w in ws), font=font(9), fill=(200,200,200,255))
    outs.append(c)
# B: 2 + 1, 15 pt
c, d = new(); cw = (361-8)/2
tab(d, c, 16, 10, cw, labels[0], 15, False); tab(d, c, 16+cw+8, 10, cw, labels[1], 15, True); tab(d, c, 16, 70, 361, labels[2], 15, False)
d.text((16*K, 130*K), 'B two rows, 15 pt: two cells of 176.5, then one of 361', font=font(9), fill=(200,200,200,255)); outs.append(c)
# C: 2 x 2 with a hole
c, d = new()
tab(d, c, 16, 10, cw, labels[0], 15, False); tab(d, c, 16+cw+8, 10, cw, labels[1], 15, True); tab(d, c, 16, 70, cw, labels[2], 15, False)
d.text((16*K, 130*K), 'C two by two, 15 pt, fourth cell empty', font=font(9), fill=(200,200,200,255)); outs.append(c)
# E: one row 14 pt
c, d = new(); pt=14; ws = [width(l, pt) for l in labels]; p = (361 - 16 - sum(ws))/6; x = 16
for i,(l,w) in enumerate(zip(labels, ws)):
    tab(d, c, x, 20, w+2*p, l, pt, i==1); x += w+2*p+8
d.text((16*K, 90*K), f'E one row, 14 pt: padding {p:.1f} pt', font=font(9), fill=(200,200,200,255)); outs.append(c)
sheet = Image.new('RGBA', (W, H*len(outs)+10*(len(outs)-1)), (60,60,60,255))
for i,c in enumerate(outs): sheet.alpha_composite(c, (0, i*(H+10)))
sheet.convert('RGB').save('/tmp/mock/tabs_mock.png'); print(sheet.size, [round(width(l,15),1) for l in labels], [round(width(l,13),1) for l in labels])

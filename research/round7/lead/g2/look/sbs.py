"""sbs.py: one sheet with a painted reference and a composed picture side by side at one scale.

    python3 sbs.py "<reference picture>" "<composed picture>" <shape> out.jpg [--label "text"]

shape: upright_phone, sideways_phone, ipad, computer. Upright: reference left, composed right. The other three:
reference on top, composed under it. Both are scaled to the same pt box (the reference by its width for wide shapes,
by its height for the upright phone), so a thing that is the same size in pt is the same size on the sheet.
The sheet is a JPEG under 1,100,000 pixels (it can be opened). A magenta line parts the two.
Use the 100% picture of the composed screen. Keep sheets beside your pictures: out/<screen>/look/<moment>_<shape>.jpg
"""
import sys, argparse
from PIL import Image, ImageDraw

PT = {'upright_phone': (393, 852), 'sideways_phone': (852, 393), 'ipad': (1024, 768), 'computer': (1920, 1080)}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('reference'); ap.add_argument('composed'); ap.add_argument('shape', choices=list(PT)); ap.add_argument('out')
    ap.add_argument('--label', default=''); ap.add_argument('--max', type=int, default=1100000)
    a = ap.parse_args()
    ref = Image.open(a.reference).convert('RGB'); comp = Image.open(a.composed).convert('RGB'); ptw, pth = PT[a.shape]
    s = (a.max / (2 * ptw * pth)) ** 0.5; W, H = int(ptw * s), int(pth * s)
    b = comp.resize((W, H), Image.LANCZOS)
    if a.shape == 'upright_phone':
        r = ref.resize((max(1, int(ref.size[0] * H / ref.size[1])), H), Image.LANCZOS)
        sheet = Image.new('RGB', (r.size[0] + 8 + W, H), (255, 0, 255)); sheet.paste(r, (0, 0)); sheet.paste(b, (r.size[0] + 8, 0))
    else:
        r = ref.resize((W, max(1, int(ref.size[1] * W / ref.size[0]))), Image.LANCZOS)
        sheet = Image.new('RGB', (W, r.size[1] + 8 + H), (255, 0, 255)); sheet.paste(r, (0, 0)); sheet.paste(b, (0, r.size[1] + 8))
    if a.label:
        d = ImageDraw.Draw(sheet); d.rectangle([0, 0, 8 + 7 * len(a.label), 16], fill=(0, 0, 0)); d.text((4, 2), a.label, fill=(255, 255, 255))
    sheet.save(a.out, quality=85); print(a.out, sheet.size, f'{s:.3f} px per pt')

if __name__ == '__main__': main()

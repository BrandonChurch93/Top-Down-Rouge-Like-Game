"""rc.py: helper of look_measurer_computer. Calls the lead's ruler.py (--ptw 1920) for a named reference and
shrinks the PNG to 256 colours so the folder stays small. Also makes whole-picture overviews with a 100 px grid.
    python3 rc.py ov KEY                       -> crops/KEY_overview.png
    python3 rc.py KEY x0 y0 x1 y1 element [max] -> crops/KEY_element.png
"""
import sys, subprocess, os, glob
from PIL import Image, ImageDraw, ImageFont
R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
HERE = os.path.dirname(os.path.abspath(__file__))
def find(key):
    special = {'UI71-1_m1': '/tmp/land_view_ref/UI71-1_m1.webp', 'R5victory': '/tmp/ref/v_comp.webp', 'R5defeat_m2': '/tmp/ref/d_comp_m2.webp',
               'R5defeat_m3': '/tmp/ref/d_comp_m3.webp', 'R5defeat_r4': '/tmp/ref/d_r4.png', 'R5pr': '/tmp/ref/pr_comp.webp', 'R5r': '/tmp/ref/r_comp.webp',
               'UI85-1_m1': '/tmp/ref/6_UI85-1_m1_-_1672x941.webp', 'UI85-1_m2': '/tmp/ref/6_UI85-1_m2_-_1672x941.webp',
               'UI86-1_m1': '/tmp/ref/6_UI86-1_m1_c_-_1717x916.webp', 'R5UI29-1_m1': '/tmp/ref/5_UI29-1_m1_-_1672x941.webp', 'R5UI53-1_m3': '/tmp/ref/5_UI53-1_m3_-_1717x916.webp'}
    if key in special: return special[key]
    c = [f for f in glob.glob(R6 + '*Round 6 ' + key + '*') if os.path.basename(f).split('Round 6 ')[1].split(' ')[0].replace('_c', '') == key.replace('_c', '')]
    def take(f):
        b = os.path.basename(f); return int(b.split(' take ')[1].split(' ')[0]) if ' take ' in b else 1
    c.sort(key=take); return c[-1]
def main():
    if sys.argv[1] == 'ov':
        for key in sys.argv[2:]:
            f = find(key); im = Image.open(f).convert('RGB'); s = 0.72
            sm = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.LANCZOS); d = ImageDraw.Draw(sm, 'RGBA')
            ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
            for x in range(0, im.size[0], 100):
                d.line([(x * s, 0), (x * s, sm.size[1])], fill=(255, 0, 255, 110)); d.text((x * s + 2, 2), str(x), fill=(255, 255, 0), font=ft, stroke_width=2, stroke_fill=(0, 0, 0))
            for y in range(0, im.size[1], 100):
                d.line([(0, y * s), (sm.size[0], y * s)], fill=(255, 0, 255, 110)); d.text((2, y * s + 2), str(y), fill=(255, 255, 0), font=ft, stroke_width=2, stroke_fill=(0, 0, 0))
            out = f'{HERE}/crops/{key}_overview.png'; sm.quantize(160).save(out, optimize=True); print(out, os.path.basename(f), im.size)
        return
    key, x0, y0, x1, y1, el = sys.argv[1:7]; mx = sys.argv[7] if len(sys.argv) > 7 else '1000000'
    f = find(key); out = f'{HERE}/crops/{key}_{el}.png'
    w, h = int(float(x1)) - int(float(x0)), int(float(y1)) - int(float(y0)); z = max(1, int((int(mx) / (w * h)) ** 0.5))
    while (w * z + 92) * (h * z + 92) > int(mx) and z > 1: z -= 1
    while (w * z + 92 > 1540 or h * z + 92 > 1540) and z > 1: z -= 1      # the viewer shrinks wider pictures: keep 1 to 1
    mx = str(min(int(mx), max(w * h * z * z, (w * z + 92) * (h * z + 92)) + 1))
    r = subprocess.run(['nice', 'python3', '/home/user/workspace/dk_decisions/round7/lead/g2/look/ruler.py', f, x0, y0, x1, y1, out, '--ptw', '1920', '--max', mx], capture_output=True, text=True)
    print(r.stdout.strip(), r.stderr.strip()[-300:])
    Image.open(out).quantize(200, dither=Image.Dither.NONE).save(out, optimize=True); print(os.path.getsize(out) // 1024, 'KB')
main()

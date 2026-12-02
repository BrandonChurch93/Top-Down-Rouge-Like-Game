from six_common import *
codes = ['MO7-1', 'MO2-2', 'MO9-3', 'MO5-3', 'MO14-2', 'MO12-3']
R = rigs(codes)
for c, (rgb, a) in R.items():
    print(c, mp.MOUNTS[c][0], 'size', a.shape[::-1]); grid_picture(rgb, a).save(f'grid_{c}.png')
# job 2: antlers and head of both takes at native size
r = {'MO15-1': mp.load_rig(REPO, 'MO15-1'), 'MO16-1': mp.transparent_rig(Image.open(HART).convert('RGBA'))}
ims = []
for c, g in r.items():
    h, w = g.shape[:2]; crop = Image.fromarray(g, 'RGBA').crop((int(w * .47), 0, w, int(h * .52)))
    bg = Image.new('RGBA', crop.size, (104, 107, 112, 255)); bg.alpha_composite(crop); ims.append(bg.convert('RGB'))
s = Image.new('RGB', (ims[0].width + ims[1].width + 20, max(i.height for i in ims)), (24, 26, 30)); s.paste(ims[0], (0, 0)); s.paste(ims[1], (ims[0].width + 20, 0)); s.save('antlers_native_first_left_second_right.jpg', quality=92)
# body crop (saddle, rider leg, flank, hind) native
ims = []
for c, g in r.items():
    h, w = g.shape[:2]; crop = Image.fromarray(g, 'RGBA').crop((int(w * .2), int(h * .35), int(w * .78), h))
    bg = Image.new('RGBA', crop.size, (104, 107, 112, 255)); bg.alpha_composite(crop); ims.append(bg.convert('RGB'))
s = Image.new('RGB', (ims[0].width + ims[1].width + 20, max(i.height for i in ims)), (24, 26, 30)); s.paste(ims[0], (0, 0)); s.paste(ims[1], (ims[0].width + 20, 0)); s.save('body_native_first_left_second_right.jpg', quality=90)

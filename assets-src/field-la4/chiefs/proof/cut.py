"""Build LA4 neutral keys from approved EN24 and matching round-five paintings."""
from pathlib import Path
from PIL import Image
import numpy as np
import cv2

out = Path(__file__).resolve().parents[1]
root = out.parents[2]
def sheet(key):
    return Image.open(next((root / 'references/approved').glob(f'* - {key} - *'))).convert('RGBA')

def trim(im):
    return im.crop(im.getbbox())

def keep(im, count=1):
    a = np.asarray(im.getchannel('A'))
    _, labels, stats, _ = cv2.connectedComponentsWithStats((a > 48).astype('uint8'))
    selected = np.argsort(stats[1:,4])[::-1][:count] + 1
    mask = cv2.dilate(np.isin(labels,selected).astype('uint8'), np.ones((3,3),'uint8'))
    im.putalpha(Image.fromarray(a*mask))
    return trim(im)

def save(name, im):
    im = trim(im)
    im.thumbnail((512,512), Image.Resampling.LANCZOS)
    im = trim(im)
    im.save(out / ('enemy_la4_'+name+'.png'), optimize=True)

def preview():
    field = sheet('LA4')
    for i,path in enumerate(sorted(out.glob('enemy_la4_*.png'))):
        sprite = Image.open(path)
        stem = path.stem[10:]
        across = {'obsidian_scarab_guard':1.1, 'sun_priestess':1.1, 'pharaoh_of_dust':2,
                  'gold_thief_on_a_sand_strider':1.8, 'great_roc':2.4}.get(stem,1.6)
        # SC4 shows the mounted knight about 130 px long across the 1672 px frame.
        span = round(across * 130)
        sprite.thumbnail((span, span),Image.Resampling.LANCZOS)
        x,y = 495 + 365*(i%3) - 60*(i//3), 310 + 260*(i//3)
        field.alpha_composite(sprite,(x-sprite.width//2, y-sprite.height))
    field.crop((145,50,1440,910)).convert('RGB').save(out/'proof'/'field.jpg', quality=93, subsampling=0)

if __name__ == '__main__':
    en = sheet('EN24')
    save('pharaoh_of_dust', keep(en.crop((945,417,1460,941)),3))
    save('sun_priestess', keep(en.crop((1000,0,1390,416))))
    save('obsidian_scarab_guard', keep(en.crop((250,75,890,412))))
    save('giant_dune_scorpion', keep(en.crop((150,412,870,940))))
    for name,key in {
        'jackal_sun_archer':'EN50-1',
        'cinder_dung_roller':'EN50-2',
        'great_roc':'EN50-3 take 2',
        'sand_khan_of_the_jackals':'EN51-1',
        'gold_thief_on_a_sand_strider':'EN51-2',
    }.items():
        path = next((root/'references/drafts/round-5/clean').glob(f'* {key} - Clean - *.webp'))
        save(name, keep(Image.open(path).convert('RGBA')))
    preview()

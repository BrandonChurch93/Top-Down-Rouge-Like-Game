"""Cut the nine LA7 chiefs from the round-five paintings. Run at repo root."""
from pathlib import Path
import io
import json
import subprocess
import cv2
import numpy as np
from PIL import Image, ImageFilter, ImageOps

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[2]
SOURCE = 'references/drafts/round-5/clean'
KEYS = {
    '35-1': 'the_gloaming_queen',
    '32-1': 'huntsman_of_the_glade',
    '32-2': 'armillary_countess',
    '33-1 take 2': 'briar_boggart',
    '33-2 take 2': 'lantern_courtier',
    '33-3 take 2': 'spore_duchess',
    '34-1': 'deaths_head_moth',
    '34-2': 'hollow_herald',
    '34-3': 'hob_horse_thief',
}


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)


def cut(painting, key):
    rgb = np.array(painting.convert('RGBA'))
    # Keep the contiguous painted figure, not compression flecks in empty space.
    alpha = rgb[:, :, 3]
    _, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 8).astype('uint8'))
    keep = labels == (1 + stats[1:, cv2.CC_STAT_AREA].argmax())
    alpha[~keep] = 0
    alpha[alpha > 249] = 255
    sprite = Image.fromarray(rgb)
    sprite = sprite.crop(sprite.getbbox())
    if key == '34-2':
        # Counterbalance the raised standard with a slight backward lean;
        # anchor both stilts about the horizontal midpoint without blank padding.
        sprite = sprite.rotate(11, Image.Resampling.BICUBIC, expand=True)
        sprite = sprite.crop(sprite.getbbox())
    # Downsample in premultiplied colour. Black keyline underneath, never a
    # white matte. Preserve negative space in bows, antlers and the armillary.
    sprite.thumbnail((504, 504), Image.Resampling.LANCZOS)
    sprite = ImageOps.expand(sprite, border=4)
    a = sprite.getchannel('A')
    rim = a.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.48))
    ink = Image.new('RGBA', sprite.size)
    ink.putalpha(rim)
    ink.alpha_composite(sprite)
    result = np.array(ink)
    result[result[:, :, 3] < 5] = 0
    out = Image.fromarray(result)
    return ImageOps.expand(out.crop(out.getbbox()), border=1)


def main():
    paths = git('ls-tree', '-r', '--name-only', 'HEAD', SOURCE).decode().splitlines()
    data = json.loads((ROOT/'src/data/catalogue.json').read_text())
    ids = ['enemy_la7_' + name for name in KEYS.values()]
    bestiary = next(g['order'] for g in data['groups'].values()
                    if isinstance(g, dict) and ids[0] in g.get('order', []))
    assert set(ids) == set(bestiary[10:12] + bestiary[15:])
    land = Image.open(next((ROOT/'references/approved').glob('* - LA7 - *'))).convert('RGBA')
    for i, (id_, key) in enumerate(zip(ids, KEYS)):
        path, = [p for p in paths if f' EN{key} - Clean - ' in p]
        art = Image.open(io.BytesIO(git('show', 'HEAD:' + path)))
        out = OUT / (id_ + '.png')
        cut(art, key).save(out, optimize=True)
        sprite = Image.open(out)
        assert sprite.mode == 'RGBA' and max(sprite.size) <= 512
        assert sprite.getbbox() == (1, 1, sprite.width-1, sprite.height-1)
        print(id_, sprite.size)
        size = [218, 115, 115, 155, 159, 172, 175, 167, 154][i]
        sprite.thumbnail((size, size), Image.Resampling.LANCZOS)
        x, y = [(830,450),(568,417),(1088,417),(318,537),(1304,537),
                (489,695),(717,675),(978,695),(1214,691)][i]
        land.alpha_composite(sprite, (x-sprite.width//2, y-sprite.height))
    (OUT/'proof').mkdir(exist_ok=True)
    land.crop((195,199,1435,726)).convert('RGB').save(OUT/'proof'/'glade.webp', quality=90)


if __name__ == '__main__':
    main()

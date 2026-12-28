"""After cut-keys.py, before make-part.py and derive.py. EN10-3, take 2, two carried objects."""
from pathlib import Path
from hashlib import sha256
from shutil import copyfile
import json
from PIL import Image, ImageDraw, ImageChops

here = Path(__file__).resolve().parent
source, = (here.parents[1] / 'references/approved').glob('* EN10 - *.png')
digest = 'c6971467115c176a4b438e63c69f2bc8f571c15537328cda859586df610e7bbf'
assert sha256(source.read_bytes()).hexdigest() == digest
sheet = 'original/EN10-take-2.png'
copyfile(source, here / sheet)
plate = Image.open(source).convert('RGBA').crop((1080,430,1640,880))
index = here / 'keys/index.json'
book = json.loads(index.read_text())

def cut(name, path, pin):
    # Respect the existing alpha including the gaps between wheel spokes.
    # The cut through the hitch goes under the boar.
    alpha = Image.new('L',plate.size)
    ImageDraw.Draw(alpha).polygon(path,255)
    img = plate.copy()
    # pipeline/art/lib/image.mjs cleanAlpha drops alpha <= 12. Do not include
    # those invisible pixels in the measured top or in the hit shape.
    img.putalpha(ImageChops.multiply(plate.getchannel('A'),alpha).point(lambda a: a if a > 12 else 0))
    canvas = Image.new('RGBA',(1200,1000))
    canvas.alpha_composite(img,(600-pin[0],600-pin[1]))
    canvas.save(here / f'keys/{name}.png', optimize=True)
    book['keys'][name] = dict(sheet=sheet,sheetSha256=digest,anchor=[600,600],coins=[])

cut('cart-1',[(47,287),(62,242),(66,220),(61,196),(69,190),(66,158),(76,148),
    (78,130),(91,113),(108,107),(132,94),(152,98),(152,79),(160,70),(181,60),
    (178,25),(209,19),(228,31),(232,43),(254,44),(275,34),(286,44),(280,57),
    (295,68),(291,82),(299,89),(265,117),(268,131),(263,153),(270,166),
    (256,185),(239,201),(219,218),(211,237),(249,231),(266,222),(290,213),
    (282,252),(258,271),(235,281),(222,303),(208,309),(206,323),(179,328),
    (174,361),(138,392),(67,382),(46,343)],(263,228))
cut('crown-1',[(296,18),(309,17),(317,23),(319,12),(328,7),(336,10),
    (344,23),(350,27),(355,18),(369,18),(371,35),(365,51),(348,49),
    (322,54),(304,59),(299,42),(294,34)],(334,65))
index.write_text(json.dumps(book,indent=1,ensure_ascii=False))

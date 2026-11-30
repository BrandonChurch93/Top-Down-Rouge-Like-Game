import numpy as np
from PIL import Image, ImageDraw
for n,W in [('button.iron',160),('button.gold',200)]:
    im=Image.open(f'references/kit/parts/{n}.png').convert('RGBA'); w,h=im.size
    bg=Image.new('RGBA',im.size,(128,128,128,255)); bg.alpha_composite(im)
    for side,box in [('L',(0,0,W,h)),('R',(w-W,0,w,h))]:
        c=bg.crop(box).resize((W*3,h*3),Image.NEAREST)
        out=Image.new('RGB',(W*3,h*3+30),'white'); out.paste(c,(0,0)); d=ImageDraw.Draw(out)
        for x in range(0,W+1,10):
            px = x if side=='L' else W-x
            d.line([(px*3,h*3),(px*3,h*3+(14 if x%50==0 else 6))],fill='black')
            if x%50==0: d.text((px*3+2,h*3+14),str(x),fill='black')
        out.save(f'meas/{n}_{side}.png')

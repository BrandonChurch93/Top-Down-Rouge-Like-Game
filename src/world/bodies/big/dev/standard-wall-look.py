# A LOOK, made of the part's own keys and the wall's own stakes by this script, NOT by the game: the Warchief's
# toppled standard where it is planted near the ring's wall and falls toward it (the floor reader's case of
# Dec 6, 2026, 5:38 PM MT). Four panels: laid whole as today; cut at the stakes' foot line at two distances; and
# not cut, the planted key tipped until the pole rests on the stakes' tips. The ground, the red line (the solid
# edge) and the white circle (the standard's own circle) are marks of the look. The two distances are the floor
# reader's, of his rides, read here as from the solid edge.
#   python3 src/world/bodies/big/dev/standard-wall-look.py <out.jpg>
import json, math, os, re, sys
from PIL import Image, ImageDraw, ImageFont
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','..','..')+'/'; P=W+'assets-src/body-la1-warchief-standard/'; WL=W+'assets-src/walls-la1/'
S=130.0                                   # px a L of this look
part=json.load(open(P+'part.json')); KPX=part['size']['px']/part['size']['L']; AX,AY=part['anchor']
SET=json.load(open(W+'src/data/settings.json')); VIEWS=json.load(open(W+'src/data/views.json'))
# the wall's part is cut at the courtyard's px (its part.json: size.setting), the standard's circle and the band are the data's
wall=json.load(open(WL+'part.json')); WPX=wall['size']['px']/SET[wall['size']['setting']]['value']
stakes=[(Image.open(WL+f['file']).convert('RGBA'),f['anchor']) for f in wall['frames'] if f['name'].startswith('ring_stake_')]
R=SET['warchief.standard_radius_L']['value']; BAND=VIEWS['prose']['boss_arena_band_L']['value']
# where a stake's foot stands in the band: the floors' own share (src/world/floors/look.ts, RING_WALL.footInBand)
FOOT=BAND*float(re.search(r'footInBand:\s*([0-9.]+)',open(W+'src/world/floors/look.ts').read()).group(1))
# how tall a stake stands over its foot: the first stake's own anchor
STAKE=stakes[0][1][1]/WPX
PW,PH=int(4.9*S),int(4.0*S)                # the panel of the look, in the look's own px
def key(name):
    return Image.open(P+f'keys/{name}.png').convert('RGBA')
def lay(dst, im, ax, ay, x, y, scale, rot=0.0, crop_to=None):
    # scale, turn about the anchor (clockwise by rot radians on the screen), paste with the anchor at (x,y)
    w,h=int(round(im.width*scale)),int(round(im.height*scale)); im=im.resize((w,h),Image.LANCZOS); ax*=scale; ay*=scale
    if rot!=0.0:
        big=Image.new('RGBA',(3*w,3*h),(0,0,0,0)); big.paste(im,(w+int(w/2-ax)-w//2+0, h+int(h/2-ay)-h//2+0))
        # put the anchor on the middle of big, then turn about the middle
        big=Image.new('RGBA',(4*max(w,h),4*max(w,h)),(0,0,0,0)); c=2*max(w,h); big.paste(im,(int(round(c-ax)),int(round(c-ay))))
        im=big.rotate(-math.degrees(rot),resample=Image.BICUBIC,center=(c,c)); ax=ay=c
    layer=Image.new('RGBA',dst.size,(0,0,0,0)); layer.paste(im,(int(round(x-ax)),int(round(y-ay))))
    if crop_to is not None:
        d=ImageDraw.Draw(layer); d.rectangle([crop_to,0,dst.width,dst.height],fill=(0,0,0,0))
    dst.alpha_composite(layer)
def panel(room, how):
    im=Image.new('RGBA',(PW,PH),(86,80,62,255)); d=ImageDraw.Draw(im)
    wx=1.9*S                                  # the solid edge
    y0=3.2*S; px=wx-room*S                    # the standard's place
    d.rectangle([wx,0,wx+BAND*S,PH],fill=(66,60,46,255))          # the band
    d.rectangle([wx+BAND*S,0,PW,PH],fill=(78,74,58,255))          # the ground outside
    d.line([wx,0,wx,PH],fill=(150,60,50,255),width=1)             # the solid edge, a mark of this look
    d.ellipse([px-R*S,y0-R*S*0.5,px+R*S,y0+R*S*0.5],outline=(230,230,230,255))   # the item's circle, a mark of this look
    fx=wx+FOOT*S
    def wall_run(a,b):
        k=int(a/(0.14*0.9*S))
        y=k*0.14*0.9*S
        while y<b:
            st,anc=stakes[(k*7+3)%len(stakes)]
            lay(im,st,anc[0],anc[1],fx,y,S/WPX); y+=0.14*0.9*S; k+=1
    foot=px+R*S
    if how=='lean':
        wall_run(0,PH+STAKE*S)                # the pole lies over the stakes
        theta=math.atan(((fx-foot)/S)/STAKE)
        lay(im,key('stand-1'),AX,AY,foot,y0,S/KPX,rot=theta)
        note=f'turned {math.degrees(theta):.0f} degrees'
    else:
        wall_run(0,y0)                        # stakes that stand higher on the screen lie under the pole
        lay(im,key('lie-1'),AX,AY,foot,y0,S/KPX,crop_to=(int(round(fx)) if how=='cut' else None))
        wall_run(y0,PH+STAKE*S)
        note=''
    return im.convert('RGB'),note
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
FAR,NEAR=0.77,0.60                        # the floor reader's two distances of his rides (his line of Dec 6, 2026, 5:38 PM MT)
left=lambda room: f'{room-R+FOOT:.2f}'
rows=[(FAR,'whole',['1. TODAY: the toppled key laid whole, out through the wall.',f'The standard stands {FAR:.2f} L from the solid edge (the red line).']),
      (FAR,'cut',[f'2. CUT at the foot line of the stakes, the standard {FAR:.2f} L',f'from the solid edge: {left(FAR)} L of bare pole is left.']),
      (NEAR,'cut',[f'3. CUT at the foot line of the stakes, the standard {NEAR:.2f} L',f'from the solid edge: {left(NEAR)} L of bare pole is left.']),
      (FAR,'lean',['4. NOT CUT: the planted key tipped until the pole rests on',f'the tips of the stakes ({FAR:.2f} L from the solid edge),'])]
LBL=50; M=8
FT=52
sheet=Image.new('RGB',(2*PW+3*M,2*(PH+LBL)+3*M+FT),(24,24,24)); d=ImageDraw.Draw(sheet)
for i,(room,how,text) in enumerate(rows):
    im,note=panel(room,how); x=M+(i%2)*(PW+M); y=M+(i//2)*(PH+LBL+M)
    d.text((x+2,y+4),text[0],fill=(235,235,235),font=font); d.text((x+2,y+25),text[1]+(' '+note+'.' if note else ''),fill=(235,235,235),font=font); sheet.paste(im,(x,y+LBL))
d.text((M+2,sheet.height-FT+2),'A LOOK made by a script of the standard\'s own keys (lie-1, stand-1) and the wall\'s own stakes, at 130 px a L. NOT made by the game: the ground,',fill=(200,200,200),font=font)
d.text((M+2,sheet.height-FT+24),'the red line and the white circle (the standard\'s own circle) are marks of this look. The two distances are the floor reader\'s, of his rides.',fill=(200,200,200),font=font)
print(sheet.size, PW, PH, 'stake L', round(STAKE,3))
sheet.save(sys.argv[1],quality=92)

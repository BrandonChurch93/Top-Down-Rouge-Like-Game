"""Placement-only input boards for UI74, never deliverable screen takes."""
import json, math, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W=Path('/home/user/workspace'); R=W/'r6'; O=R/'refs/UI74'
A=Path('/home/user/.perplexity/attachments/4aa2848fbfc64b809b81b3c0c4befe12')
O.mkdir(exist_ok=True,parents=True)
TAB=('ARMOUR','DYES','BANNERS','CARD FRAMES','HORSE CLOTH')
F='/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
FG='#f4e8ce'; LIGHT='#f3d697'; BASE='#211b19'; LINE='#928478'; BRONZE='#b38d45'
CAT=re.findall(r'^\| armour_[^|]+\| ([^|]+) \|', (W/'game/game-plan/GAME-PLAN-catalogue.md').read_text(),re.M)
assert len(CAT)==19 and CAT[9]=='Tourney Champion' and CAT[10]=='Lion Knight' and CAT[18]=='Gravewarden'

DEV={
 1:dict(size=(1672,941),top=(450,20,1222,151),back=(28,38,223,130),tabs=(660,164,1642,263),preview=(24,178,639,915),grid=(660,280,1642,916),form=(4,3),ratio='16:9',font=25,
  sword='Widescreen computer, full preview left and four by three stock grid right.'),
 2:dict(size=(1448,1086),top=(370,22,1078,147),back=(28,34,213,143),tabs=(25,163,1423,282),preview=(24,300,518,1056),grid=(540,300,1425,1056),form=(4,3),ratio='4:3',font=26,
  sword='4:3 iPad split layout; exactly 12 visible catalogue cards, four columns by three rows.'),
 3:dict(size=(794,1981),top=(207,152,758,270),back=(25,154,182,276),tabs=(28,767,766,1018),preview=(26,288,768,751),grid=(27,1037,767,1638),action=(27,1655,767,1827),form=(3,4),ratio='9:16',font=31,
  sword='Upright phone, preview above the stock grid and fixed action bar below. Five tabs wrap in rows 3+2; visible catalogue grid is three by four.'),
 4:dict(size=(1846,852),top=(531,13,1316,139),back=(24,15,248,140),tabs=(600,150,1819,281),preview=(23,156,576,830),grid=(597,293,1823,685),action=(598,699,1824,832),form=(6,2),ratio='16:9',font=29,
  sword='Sideways phone, native 1846×852 composition, preview left and grid right. Six columns by two rows.'),
}

def panel(d,b,fill=BASE,stroke=LINE,w=4):
    d.rounded_rectangle(b,radius=10,fill=fill,outline=stroke,width=w)

def label(d,b,s,size,fill=FG):
    x0,y0,x1,y1=b
    d.text(((x0+x1)//2,(y0+y1)//2),s,font=ImageFont.truetype(F,size),fill=fill,anchor='mm')

def chunks(b,n,margin=11):
    x0,y0,x1,y1=b; w=(x1-x0-(n-1)*margin)/n
    return [(round(x0+i*(w+margin)),y0,round(x0+i*(w+margin)+w),y1) for i in range(n)]

def save_crops():
    k=Image.open(A/'UI17-1_clean_1671x941.png').convert('RGB')
    sw=Image.new('RGB',(570,395),'#1d1916')
    for region,at in [((45,48,137,337),(15,24)),((150,355,660,383),(28,322)),((793,207,902,323),(138,25)),((1070,203,1620,333),(12,161))]:
        sw.paste(k.crop(region),at)
    sw.save(O/'UI17-1_iron-tab-and-greatsword-detail.png')
    r=Image.open(A/'KN1-1_clean_1672x941.png').convert('RGBA').crop((30,224,833,795))
    alpha=r.getchannel('A'); d=ImageDraw.Draw(alpha)
    # Reference cropping only. Exclude the length of the wrong lance from the pass-in.
    d.polygon([(510,147),(802,147),(802,215),(514,215),(506,199)],fill=0)
    r.putalpha(alpha);r.save(O/'KN1-1_mounted-rider-detail.png')
    c=Image.open(A/'CO9-1_t2_clean_1515x1038.png').convert('RGBA')
    c.crop((548,12,899,319)).save(O/'CO9-1_t2_tourney-guard-detail.png')

def menu(i,m,take=1):
    z=DEV[i].copy(); w,h=z['size']; s=z['font']; fade='#1d1916'; fill='#2d2520'; active='#c7913e'
    if take==2 and i==3:
        z.update(back=(25,148,195,321),top=(208,154,758,296),preview=(26,329,768,730),tabs=(28,741,766,1063),grid=(27,1077,767,1663),action=(27,1671,767,1831))
    original=Image.open(A/f'UI39-{i}_t1.webp').convert('RGB')
    im=Image.new('RGB',(w,h),fade);d=ImageDraw.Draw(im)
    band=(130,1852) if i==3 else (0,h)
    # Follow the old screen's layout and reuse only a blank outer-environment sample.
    bg=original.crop((0,1,min(550,w),17)).resize((w,band[1]-band[0]),Image.Resampling.BICUBIC)
    im.paste(Image.blend(bg,Image.new('RGB',bg.size,fade),.83),(0,band[0])); d=ImageDraw.Draw(im)
    panel(d,z['top'],stroke=BRONZE,w=5); label(d,z['top'],'OUTFITTER',s+26,LIGHT)
    panel(d,z['back'],fill=fill);label(d,z['back'],'‹  BACK',s+(10 if take==2 else 2))
    x0,y0,x1,y1=z['tabs']
    ts=chunks(z['tabs'],5) if i!=3 else chunks((x0,y0,x1,y0+(155 if take==2 else 119)),3)+chunks((x0+65,y0+(167 if take==2 else 128),x1-65,y1),2)
    for j,(b,t) in enumerate(zip(ts,TAB)):
        panel(d,b,fill=active if j==0 else fill,stroke=BRONZE if j==0 else LINE)
        label(d,b,t,s+2,'#20170e' if j==0 else FG)
    x0,y0,x1,y1=z['preview']; pw=x1-x0
    panel(d,z['preview'],fill='#302822',stroke=BRONZE,w=6)
    bar=100 if i==1 else 129 if i==4 else 121 if i==3 else 86
    plate=(x0+bar+27,y1-109 if i in (3,4) else y1-193,x1-bar-27,y1-28 if i in (3,4) else y1-117)
    # The desaturated block tells the generator where to draw the rider; it is not body art.
    d.rounded_rectangle((x0+22,y0+18,x1-22,plate[1]-59),radius=19,fill='#615d54')
    d.ellipse((x0+pw*.17,plate[1]-85,x1-pw*.17,plate[1]-27),fill='#39302a',outline=BRONZE,width=4)
    panel(d,plate,fill='#2c2928',stroke='#8c8071');label(d,plate,'Tourney Champion' if m==1 else 'Lion Knight',s+(13 if take==2 else 4))
    for x,q in [(x0+14,'↶'),(x1-bar-14,'↷')]:
        bt=(x,plate[3]-bar,x+bar,plate[3]);panel(d,bt,fill=fill);label(d,bt,q,s+15,LIGHT)
    if i in (3,4):
        a=z['action']; panel(d,a,fill=BASE,stroke=LINE)
        ax0,ay0,ax1,ay1=a; b=(ax1-(270 if i==3 else 472),ay0+5,ax1-14,ay1-5) if m==1 else (ax0+32,ay0+20,ax1-32,ay1-20)
    else:
        b=(x0+42,y1-107,x1-42,y1-16)
    if m==1:panel(d,b,fill=active,stroke=LIGHT);label(d,b,'EQUIP',s+9,'#23180d')
    else:label(d,b,'Buy this look in the Store.',s+1)
    gx0,gy0,gx1,gy1=z['grid'];panel(d,z['grid'],fill='#1a1614',stroke=LINE,w=4)
    scroll=(gx1-19,gy0+12,gx1-11,gy1-12);d.rounded_rectangle(scroll,radius=4,fill='#514432')
    span=scroll[3]-scroll[1]; y=scroll[1]+(3 if m==1 else span*.43)
    d.rounded_rectangle((scroll[0],y,scroll[2],y+span*.54),radius=4,fill=BRONZE)
    cols,rows=z['form'];gap=9;rowh=(gy1-gy0-22-(rows-1)*gap)/rows
    start=0 if m==1 else 7
    for row in range(rows):
        y0=round(gy0+11+row*(rowh+gap));y1=round(y0+rowh)
        for col,b in enumerate(chunks((gx0+10,y0,gx1-29,y1),cols,gap)):
            idx=start+row*cols+col; x0,y0b,x1,y1b=b; name=CAT[idx];focus=idx==(9 if m==1 else 10)
            panel(d,b,fill='#38312b' if focus else '#2b2522',stroke='#eac474' if focus else '#837463',w=6 if focus else 3)
            cx=(x0+x1)/2; cap=(35 if i==3 else 34) if take==2 else (s-6 if i==4 else s-4)
            tilefont=min(cap,math.floor((x1-x0-12)/max(1,len(name)) * 1.78))
            d.ellipse((cx-18,y0b+7,cx+18,y0b+(30 if take==2 else 48)),fill='#655e54')
            if idx==18:
                lines=[('Gravewarden',tilefont,LIGHT),('ACHIEVEMENT',cap,FG),('Rider of Every Beast:',cap,FG),('0 of 9',cap,FG)]
                if take==2:
                    lines=[('Gravewarden',34,LIGHT),('ACHIEVEMENT',28,FG),('Rider of',28,FG),('Every Beast:',28,FG),('0 of 9',28,FG)]
                for k,(q,e,f) in enumerate(lines):
                    yy=round(y1b-25-(len(lines)-1-k)*(24 if take==2 else cap+3));label(d,(x0,yy,x1,yy+14),q,e,f)
            elif idx==0:
                label(d,(x0,y1b-61,x1,y1b-33),name,tilefont,FG);label(d,(x0,y1b-32,x1,y1b-8),'EQUIPPED',cap,LIGHT)
            elif take==2 and ' ' in name and len(name)>10:
                l,r=name.rsplit(' ',1);label(d,(x0,y1b-68,x1,y1b-42),l,cap,FG);label(d,(x0,y1b-37,x1,y1b-10),r,cap,FG)
            else:label(d,(x0,y1b-34,x1,y1b-9),name,tilefont,LIGHT if focus else FG)
    return im

def directions(i,m):
    z=DEV[i]; w,h=z['size']; s=z['font']; start=0 if m==1 else 7
    order='; '.join(CAT[start:start+12]); threshold={1:'reference',2:'82 px',3:'118 px',4:'125 px'}[i]
    phone='The reference canvas is 794x1981. All layout, controls and frame details are strictly inside y=150 to y=1827. Leave TOP and BOTTOM as empty uninterrupted dark backdrop so an eventual crop to y=130 through 1852 cuts absolutely no layout.' if i==3 else ('Keep the exact wide outline and original 2.168:1 canvas of Image 1. If a wider output is unavailable, maintain the complete reference shape centred vertically within dark surplus only, never stretching it or letting any UI escape that shape.' if i==4 else f'Keep the native {w} by {h} outline of Image 1, full bleed.')
    focus=('This is Save A after buying a look. Select the owned Tourney Champion card; put “Tourney Champion” on the flat dark-iron nameplate and gold “EQUIP” on the large separate action button. The Knight\'s Plate card must read “EQUIPPED”. On the bay Destrier preview, use the high half-moon silver-and-gold Tourney Champion shoulder guard from Image 4.' if m==1 else 'This is the same Save A, now scrolled down. Focus the unowned store look “Lion Knight”; its preview has a bronze leonine mask and scalloped mane armour. Put “Lion Knight” on the dark-iron nameplate. The bottom action area contains only the plain exact guidance “Buy this look in the Store.”, NOT a button. On the separately locked Gravewarden card in the last grid position, render exactly “ACHIEVEMENT” and “Rider of Every Beast: 0 of 9”, breaking at the colon onto the last line if needed. Use a tiny hood-and-lantern thumbnail there and give the exact text priority.')
    return f'''Paint one opaque, flat-on, finished Outfitter game screenshot, not a board, device mockup, collage, design diagram or live app. The sole screenshot is the fictional Rouge lite Game interface; the screen header reads only “OUTFITTER”. {z['sword']} {phone}
Image 1 is the exact layout, text and proportions. Keep its structure, sequence of controls and large drawn hit frames. Replace its neutral shapes with the painted UI17-1 materials: matte dark iron, narrow hammered gold accents, warm near-white typography, restrained matching fantasy ornament. Image 2 is an unlabelled sample for dark iron, active tab and the stubby broad straight Greatsword blade. Image 3 is identity of the crimson cloaked knight and bay Destrier; Image 4 is the distinct Tourney Champion armour shape for the owned first moment. These samples are not extra panels. No unnaturally bright red controls.
The mounted rider sits over a round turnable plinth. The rider visibly holds ONE broad straight silver Greatsword with crossguard in the hand: show a short, broad unmistakable steel sword with an angular tip, not a lance, not a spear and not a pole. Do not adapt the old long weapon. Two separate interactive gold curved-turn icons sit in large iron frames on either side of the plinth. Preserve the large BACK button with a single left chevron. The look plaque is dark flat iron, not a gold button.
Five tabs only, spelled “ARMOUR”, “DYES”, “BANNERS”, “CARD FRAMES”, “HORSE CLOTH”; Armour is the only active gold tab. Copy the tab frames at their full visible height from image 1 and do not turn them into narrow chips. The entire visibly bordered frame of every thumb control stays at least the image-1 floor ({threshold} per side guidance); this includes BACK, the five tabs, the two arrows, every grid card and the EQUIP control when shown. Keep large readable text, with tab letterforms at least as tall as the image 1 lettering and no tiny text. Preserve rows, scroll rail and the scroll thumb position. Exactly twelve armor thumbnails in this visible catalogue slice; portraits are small painted helmet/shoulder silhouettes and names remain legible. Catalogue order, row-major: {order}.
{focus}
No coin, price, currency balance, wallet, Store-link button, BUY button, invented numbers or extra text. Don't render the text labels twice. Keep all strokes and text crisp like painted game UI, large on the screen with safe trim, without a vignette that obscures edges.'''

def prepare():
    save_crops();jobs=[]
    for i,z in DEV.items():
        for m in (1,2):
            pic=f'UI74-{i}_m{m}'; take=pic+'_t1'; f=O/f'{pic}_placement.png';menu(i,m).save(f)
            p=R/f'prompts/{take}.txt';assert not (R/f'gen/{take}.png').exists();p.write_text(directions(i,m)+'\n')
            jobs.append(dict(pic=pic,take=1,filename=f'r6/gen/{take}',prompt_file=str(p.relative_to(W)),aspect_ratio=z['ratio'],background='opaque',images=[str(f),str(O/'UI17-1_iron-tab-and-greatsword-detail.png'),str(O/'KN1-1_mounted-rider-detail.png'),str(O/'CO9-1_t2_tourney-guard-detail.png')]))
    (R/'jobs/hb_UI74_t1.json').write_text(json.dumps(jobs,indent=2)+'\n')

def prepare_retake():
    jobs=[]
    for i in (3,4):
        for m in (1,2):
            pic=f'UI74-{i}_m{m}';take=pic+'_t2';f=O/f'{pic}_placement_t2.png';menu(i,m,2).save(f)
            prompt=R/f'prompts/{take}.txt';assert not (R/f'gen/{take}.png').exists()
            faults=('Highest priority: the visibly bordered BACK and all five visibly bordered tabs must individually be at least as TALL as a twelfth of the shown width PLUS half that again: target 150 pixels tall on an 812 px wide visible canvas. Preserve the new oversized BACK and tall rectangular tab frames exactly, not old shallow chips. Reduce the art preview or ornamental gap vertically before shrinking any control. ' if i==3 else 'Preserve the first wide layout and its big BACK, tabs, plinth arrows and card touch boxes. Do not sacrifice text size for painted ornament. ')
            faults+=('Render every catalogue title and preview nameplate in visibly larger bold readable type. The EQUIPPED word is at least as large as a tab name, not a little badge. Bold label size is an invariant. A long name may break on two lines at a space.' if m==1 else 'The Gravewarden card shows a tiny image or no image if size competes, and fills almost all its height with large readable type. Exactly these five stacked lines at large, nearly equal font size: Gravewarden / ACHIEVEMENT / Rider of / Every Beast: / 0 of 9. The achievement letters must be AS LARGE AS the ordinary catalogue-title letters and deliberately larger than ornamental captions. Other catalogue names may wrap to two lines, never reduce font to squeeze a single line.')
            base=directions(i,m).replace('150 to y=1827','148 to y=1831').replace('copy the tab frames','copy the tab frames')
            prompt.write_text(f'Sole second take, repair the measured UI faults. {faults}\n\n{base}\n\nRepeat for priority: {faults}\n')
            jobs.append(dict(pic=pic,take=2,filename=f'r6/gen/{take}',prompt_file=str(prompt.relative_to(W)),aspect_ratio=DEV[i]['ratio'],background='opaque',images=[str(f),str(O/'UI17-1_iron-tab-and-greatsword-detail.png'),str(O/'KN1-1_mounted-rider-detail.png'),str(O/'CO9-1_t2_tourney-guard-detail.png')]))
    (R/'jobs/hb_UI74_t2.json').write_text(json.dumps(jobs,indent=2)+'\n')

if __name__=='__main__':prepare()

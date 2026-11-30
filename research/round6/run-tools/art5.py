"""Small archival and web JPEGs, without modifying the clean source."""
from io import BytesIO
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps
from common5 import ROOT, atomic

BG=(124,122,118)
PAPER="#252420"
FONT_DIR=Path("/usr/share/fonts/truetype/dejavu")
LZ=Image.Resampling.LANCZOS


def fonts(size):
    return tuple(ImageFont.truetype(str(FONT_DIR/q),size) for q in ("DejaVuSans-Bold.ttf","DejaVuSans.ttf"))


def text(value):
    return str(value or "").replace("`","").replace("**","").strip()


def lines(value,width,font):
    words=text(value).split()
    out=[]
    row=""
    for word in words:
        if row and font.getlength(f"{row} {word}")>width:
            out.append(row)
            row=""
        if font.getlength(word)>width:
            for c in word:
                if row and font.getlength(row+c)>width:
                    out.append(row)
                    row=""
                row+=c
        else:
            row=f"{row} {word}".strip()
    return out+([row] if row else [])


def rgb(im):
    if im.mode=="RGB":
        return im.copy()
    a=im.convert("RGBA")
    result=Image.new("RGB",a.size,BG)
    result.paste(a,mask=a.getchannel("A"))
    return result


def source(path, bounds):
    with Image.open(path) as im:
        im.thumbnail(bounds,LZ)
        return rgb(im)


def band(im, title, details=(), size=26):
    bold,plain=fonts(size)
    pad=max(8,size//2)
    styled=[(line,bold) for line in lines(title,im.width-2*pad,bold)]
    styled.extend((line,plain) for d in details for line in lines(d,im.width-2*pad,plain))
    step=round(size*1.22)
    h=pad*2+step*len(styled)
    out=Image.new("RGB",(im.width,im.height+h),PAPER)
    out.paste(im,(0,0))
    draw=ImageDraw.Draw(out)
    for i,(line,f) in enumerate(styled):
        draw.text((pad,im.height+pad+i*step),line,font=f,fill="#fff7e4",anchor="lt")
    return out


def strip(tid,frames,moments,card):
    split=math.ceil(len(moments)/2) if len(moments)>5 else len(moments)
    if len(moments)>5:
        # If the source names a strike, make it the first image below the
        # tell whenever that still gives two nonempty balanced rows.
        split=next((i for i,m in enumerate(moments) if 1<i<len(moments)-1 and
                    abs(len(moments)-i*2)<=3 and str(m["name"]).lower().startswith(("strike","impact"))),split)
    rows=[list(range(split))]
    if split<len(moments):
        rows.append(list(range(split,len(moments))))
    cols=max(map(len,rows))
    width=max(150,min(590,1940//cols))
    gutter=8
    tagged=[]
    for row in rows:
        cells=[]
        for i in row:
            m=moments[i]
            if i in frames:
                art=source(frames[i],(width,430))
            else:
                art=Image.new("RGB",(width,round(width*.5625)),BG)
            cell=Image.new("RGB",(width,art.height),BG)
            cell.paste(art,((width-art.width)//2,0))
            cells.append((cell,f'{m["k"]}. {m["name"]}',[m.get("time") or ("Awaiting picture" if i not in frames else "Time not supplied")]))
        row_h=max(c[0].height for c in cells)
        rendered=[]
        for im,heading,caption in cells:
            fitted=Image.new("RGB",(width,row_h),BG)
            fitted.paste(im,(0,(row_h-im.height)//2))
            rendered.append(band(fitted,heading,caption,max(15,min(23,width//14))))
        tagged.append(rendered)
    out=Image.new("RGB",(cols*(width+gutter)-gutter,sum(max(i.height for i in row)+gutter for row in tagged)-gutter),PAPER)
    y=0
    for row in tagged:
        for x,im in enumerate(row):
            out.paste(im,(x*(width+gutter),y))
        y+=max(i.height for i in row)+gutter
    if card:
        out=band(out,card.get("name") or tid,[card.get("file"),card.get("heading")],24)
    return out


def grid(entries, cols, cell, max_art, size, title=None):
    """Entries are (input image path, code, label). All art remains uncropped."""
    w=max(1,min(len(entries),cols))*cell
    head=round(size*2.1) if title else 0
    bold,plain=fonts(size)
    pad=max(7,round(size*.33))
    step=round(size*1.24)
    layouts=[]
    for j in range(0,len(entries),cols):
        row=[]
        for path,tid,name in entries[j:j+cols]:
            row.append((path,tid,lines(name,cell-2*pad,plain)))
        layouts.append((row,max(len(n) for _,_,n in row)))
    h=head+sum(max_art+2*pad+step*(1+l) for _,l in layouts)
    out=Image.new("RGB",(w,h),PAPER)
    draw=ImageDraw.Draw(out)
    if title:
        draw.text((pad,pad),title,font=bold,fill="#fff7e4")
    y=head
    for row,l in layouts:
        for k,(path,tid,labels) in enumerate(row):
            x=k*cell
            draw.rectangle((x+2,y+2,x+cell-3,y+max_art-2),fill=BG)
            art=source(path,(cell-8,max_art-8))
            out.paste(art,(x+(cell-art.width)//2,y+(max_art-art.height)//2))
            draw.text((x+pad,y+max_art+pad),tid,font=bold,fill="#fff7e4",anchor="lt")
            for i,line in enumerate(labels,1):
                draw.text((x+pad,y+max_art+pad+i*step),line,font=plain,fill="#eeeae3",anchor="lt")
        y+=max_art+2*pad+step*(1+l)
    return out


def jpg(path, im, quality=86, byte_cap=None, subsampling=2):
    if byte_cap is None:
        return atomic(path,lambda p: im.save(p,"JPEG",quality=quality,optimize=True,subsampling=subsampling),unchanged=True)
    best=None
    for q in (quality,*(x for x in (89,85,80,74,66,56,44,31,18,8,2) if x<quality)):
        f=BytesIO()
        im.save(f,"JPEG",quality=q,optimize=True,subsampling=subsampling)
        if len(f.getbuffer())<=byte_cap:
            best=f.getvalue()
            break
    if best is None:
        raise ValueError("contact cannot fit its JPEG budget without sacrificing layout")
    return atomic(path,lambda p: p.write_bytes(best),unchanged=True)

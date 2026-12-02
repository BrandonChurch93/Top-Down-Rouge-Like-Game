"""order.py: cuts the reference crops for KIT-REDRAW-ORDER.md into order_crops/ at each painting's full resolution.
Each line: crop name, painting key (refs.json), box in pt (x0,y0,x1,y1), air in pt. Reads only; writes only in this folder."""
import sys, os
from kc import *
C = [
# priority 1
('card.frame.default','UI58-3_m1',(38.3,286.4,357,403.1),5),
('card.frame.dark','UI75-3_m1',(10.5,423,192.5,545),4),
('card.frame.gold','UI75-3_m1',(10.5,575.6,192.5,698),4),
('card.frame.evolved','UI59-3_m4',(69,190,323.5,546),8),
('panel.crest','UI69-3_m6',(58,75,333,143),4),
('seal','UI69-3_m6',(166,75,228.6,137),4),
('tab','UI78-3_m1',(10,72,256,131),3),
('chip','UI78-3_m1',(6,135,265,189),3),
('badge','UI58-3_m1',(108,286,262,312),3),
('badge.gold','UI84-3_m2',(181,200,292,225),4),
('pill.dark','UI58-3_m1',(248.2,144.7,316.5,168.8),4),
('pill.pale','UI58-3_m1',(142,329,199,347),4),
('plate.row','UI79-3_m1',(3,105,387,243),4),
('well.art','UI78-3_m1',(18,200,362,448),3),
('slot','UI58-3_m1',(55,184,196,232),3),
# priority 2
('button.gold','UI80-3_m2',(194,543,364,626),2),
('button.iron','UI80-3_m2',(40,543,202,626),2),
('button.small.gold','UI58-3_m1',(32,626,202,690),2),
('button.second2','UI68-3_m1',(22,643,372,717),4),
('button.dock','UI68-3_m1',(5,776,388,843),2),
('button.warn','UI69-3_m5',(191.6,530.1,362.3,580.6),5),
('button.tool.spent','UI58-3_m4',(25,652,368,706),2),
('header.bar','UI75-3_m1',(9.2,21.2,383.3,93.6),4),
('plate.wallet','UI75-3_m1',(270,40.4,371,74.3),4),
('header.plate','UI84-3_m2',(27.2,85,364.9,179.4),5),
('divider','UI69-3_m2',(62,304,331,327),4),
('pips.diamond','UI58-3_m1',(123,360.5,203,377.5),1),
('section.pill','UI75-3_m1',(110,547,283,573),2),
# priority 3
('button.danger','UI80-3_m1',(46.5,545.9,346.5,603.4),4),
('button.iconbox','UI75-3_m1',(15.7,24.9,75.2,88.1),4),
('button.disabled','UI69-3_m3',(201,541,361,589),4),
('button.small.iron','UI69-2_m6',(286,96,382,126),0),
('plate.pointed','UI56-1',(208,77,329,98.5),4),
('section.strip.gold','UI62-1',(52.6,228.8,338.1,264.8),4),
('panel.gold','UI68-3_m1',(22,397,372,636),4),
('toggle.track','UI69-4_m6',(633,224,724,263),5),
('slider.track','UI69-2_m6',(340,139,446,171),4),
('node.current','UI71-3_m1',(246,288,307,347),5),
('node.lord','UI71-3_m4',(165,110,232,178),0),
('path.dash','UI71-3_m1',(90,330,170,372),2),
('banner.red','UI62-1',(78,108,316,174),4),
('banner.danger','R6UI64-1_m3',(165,84,384,131),4),
('ribbon.caption','R5UI53-3_m3',(46.3,748,346.5,795.5),4),
('bar.hint','R6UI85-3_m1',(14,797,380,823),4),
('scroll','UI71-3_m1',(350,430,374,475),2),
('plaque.land','UI81-3_m2',(88,42,300,92),2),
('field.text','UI69-3_m3',(35.6,423.7,358.8,475.7),4),
('ring.medallion','UI75-3_m1',(124,217,271,342),9),
('bar.xp.track','UI56-1',(5,4,385,18.5),4),
('bar.boss.track','UI56-1',(159,97.5,385,116),4),
('bar.groove.track','UI79-3_m1',(75,146,220,156),4),
('bar.escape.track','UI57-3_m4',(158,100,393,140),0),
('bar.boss.dread','UI57-3_m3',(168,72,393,120),0),
('bar.boss.twin','UI57-3_m7',(168,72,393,142),0),
('bar.bestlord','UI71-3_m4',(44,680,356,708),0),
('mark.chevron','UI57-3_m6',(160,128,393,166),0),
('tag.new','UI68-3_m1',(69,776,128,805),4),
('tag.ready','UI83-1_m2',(36,57,56,66),6),
('marker.chest','UI83-1_m2',(350,133,393,163),4),
('seal.collar','UI59-3_m4',(160,190,232,236),4),
('plinth','UI73-3_m1',(100,150,290,215),2),
('panel.parchment.ornament','UI72-3_m1',(14,618,379,815),0),
('medallion.element','UI76-4_m1',(600,40,852,170),0),
]
ICONS = [  # MISSING.md numbers and new finds
('icon.hourglass','UI62-1',(48,176,78,214)),('icon.skull.large','UI62-1',(153,176,186,214)),('icon.level_star','UI62-1',(262,178,296,212)),
('icon.coin_stack','UI62-1',(58,266,88,336)),('icon.horse.black','UI58-3_m1',(52,378,76,399)),('icon.horse.gold','UI68-3_m1',(146,791,187,839)),
('icon.horseshoe','UI58-3_m1',(186,291,204,308)),('icon.book','UI68-3_m1',(268,794,315,838)),('icon.padlock','UI80-3_m4',(165,347,225,425),2),
('icon.warning','UI69-3_m2',(52,525,85,556)),('icon.reroll','R6UI85-3_m1',(27,704,50,730)),('icon.hold','R6UI85-3_m1',(119,705,141,730)),
('icon.banish','R6UI85-3_m1',(204,704,228,730)),('icon.skip','R6UI85-3_m1',(300,707,325,729)),('icon.turn','UI74-3_m1',(23,241,72,294)),
('icon.stepper','UI69-4_m6',(566,172,592,203)),('icon.tick','UI71-3_m1',(48,360,74,388)),('icon.gear','UI68-3_m1',(308,5,380,72),0),
('icon.pause','UI56-1',(334,21,390,77)),('icon.controller_lost','UI65-3_m3',(145,546,255,608),0),('icon.wing','UI84-3_m1',(54,532,94,566),0),
('icon.stat','PC72_r5',(138,72,182,334),0),('icon.single','PC72_r5',(394,238,440,330),0),('icon.menu','UI68-1_m2',(40,195,100,318),0),
('icon.achievement','UI79-4_m1',(10,58,64,372),0),('icon.laurel_padlock','UI79-4_m1',(680,190,772,236),0),('icon.settings_tile','UI69-2_m6',(15,118,290,350),0),
('icon.land_badge','UI71-3_m3',(150,170,260,300),0),('icon.back','UI76-4_m1',(10,0,70,46),0),
]
def cut(name, key, box, air, out):
    im, k = ref(key); x0, y0, x1, y1 = box
    b = (max(0, round((x0-air)*k)), max(0, round((y0-air)*k)), min(im.width, round((x1+air)*k)), min(im.height, round((y1+air)*k)))
    c = im.crop(b); c.save(os.path.join(out, name + '.png'), optimize=True); return c, k
def sheet(items, out, path, cols=4, cw=380, gridpt=None):
    tiles = []
    for it in items:
        name, key, box = it[0], it[1], it[2]; air = it[3] if len(it) > 3 else 3
        c, k = cut(name, key, box, air, out)
        s = min(cw / c.width, 300 / c.height, 3.0); t = c.resize((max(1, round(c.width*s)), max(1, round(c.height*s))), LANCZOS)
        if gridpt:
            d = ImageDraw.Draw(t); x0, y0 = box[0]-air, box[1]-air
            import math as m
            gx = m.ceil(x0/gridpt)*gridpt
            while (gx-x0)*k*s < t.width: d.line([((gx-x0)*k*s,0),((gx-x0)*k*s,t.height)], fill=(255,0,255)); d.text(((gx-x0)*k*s+2,0), str(gx), fill=(255,255,0), font=F); gx += gridpt
            gy = m.ceil(y0/gridpt)*gridpt
            while (gy-y0)*k*s < t.height: d.line([(0,(gy-y0)*k*s),(t.width,(gy-y0)*k*s)], fill=(255,0,255)); d.text((0,(gy-y0)*k*s+1), str(gy), fill=(255,255,0), font=F); gy += gridpt
        tiles.append((name + ' ' + key, t))
    rows = [tiles[i:i+cols] for i in range(0, len(tiles), cols)]
    H = sum(max(t.height for _, t in r) + 20 for r in rows); S = Image.new('RGB', (cols*(cw+8), H), (60, 60, 70)); d = ImageDraw.Draw(S); y = 0
    for r in rows:
        for i, (lab, t) in enumerate(r): d.text((i*(cw+8)+2, y+2), lab, fill=(255,255,255), font=F); S.paste(t, (i*(cw+8), y+18))
        y += max(t.height for _, t in r) + 20
    S.save(path); print(path, S.size)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    sel = sys.argv[2:]
    for n, (a, b) in enumerate([(0,14),(14,27),(27,len(C))]):
        if sel and str(n) not in sel: continue
        sheet(C[a:b], out, f'/tmp/kc/oc{n}.png', gridpt=(20 if 'g' in sel else None))
    if not sel or 'i' in sel: sheet(ICONS, out, '/tmp/kc/oci.png', cols=6, cw=250, gridpt=(20 if 'g' in sel else None))

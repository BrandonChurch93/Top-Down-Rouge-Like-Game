import sys, copy, re, csv, subprocess, collections
sys.path.insert(0,'scratch')
import build
rows=copy.deepcopy(build.out)
import summ
for r in rows: r['k']=summ.cls(r)
key=lambda ref: re.sub(r' t\d+$','',ref)
arr=collections.OrderedDict()
for a in csv.DictReader(open('arr.tsv'),delimiter='\t'): arr[(a['shape'],key(a['ref']))]=a
f1=lambda v:'' if v is None else f'{v:.1f}'
esc=lambda s:(s or '').replace('|','/').strip()
now=subprocess.check_output('TZ=America/Boise date "+%-I:%M %p Mountain Time, %a %b %-d, %Y"',shell=True,text=True).strip()
TAP=summ.TAP
o=[]
o.append('# MEASURES: sideways phone and iPad\n')
o.append(f'Written {now} (clock read). {len(rows)} rows. Roles and medians are in `SUMMARY.md`.\n')
o.append('''How each number was made. Every row was read by eye on a ruler crop made with `lead/g2/look/ruler.py` (the crop named in the row, in `crops/`; the green rulers are in pt). That makes every plate, width and capital height here MEASURED. The derived size is the capital height / 0.676 (Vollkorn Bold) and is derived, not measured. An empty cell means that edge was not read: UNKNOWN. The error column is the reading error in pt (1 to 2 picture px, more where the note says an edge was soft or was read at a lower zoom).

- pt = picture px / 2.167 on the sideways phone (1846 px over 852 pt; the 1844 px pictures use their own ratio) and / 1.414 on the iPad (1448 over 1024).
- Capital height: top of a flat capital to the baseline. On bevelled gold title words the edge is soft: one file read twice gave FALLEN 24.2 and 26.0, so those carry plus or minus 1 pt whatever the row says.
- Role: the lead's role names from the 10:17 PM mail; where a thing fits none it keeps a plain name (badge or tag, count pill, HUD pill, stat tile).
- Reference short name: sheet and moment (`UI66-3_m4_c`); `t2` is take 2; `R5` is a Round 5 picture in `/tmp/ref/`, `R6 UI86` a Round 6 picture in `/tmp/ref/`.
- Crop file names carry the shape (`side_`, `ipad_`), the sheet, the moment and the element. One crop often serves several rows.
- Some early notes give a distance in picture px; divide by the ratio above.
- `R5 r_side` is the same file as `UI65-4_m1 take 2` and `R5 v_side` the same painting as `UI66-3_m4_c`: their rows are a repeat reading and show how far two readings of one picture differ. `SUMMARY.md` counts them once.
- The Level up title banner is not here: it was measured before this task (STATED by the task mail: iPad plate 63.6, seal 38 lapping 14, capitals 25.8; sideways plate 24, seal 16, capitals 12.7).
''')
for shape,title in (('side','Sideways phone (852 by 393 pt)'),('ipad','iPad (1024 by 768 pt)')):
    rs=[r for r in rows if r['shape']==shape]
    o.append(f'\n## {title}: {len(rs)} rows\n')
    o.append('| reference | screen | element | role | plate h pt | plate w pt | capital h pt | derived size pt | error pt | crop file | note |\n|---|---|---|---|---|---|---|---|---|---|---|')
    for r in rs:
        o.append(f"| {r['ref']} | {esc(r['screen'])} | {esc(r['element'])} | {r['k']} | {f1(r['h'])} | {f1(r['w'])} | {f1(r['cap'])} | {f1(r['size'])} | {r['e']:.1f} | {r['crop']} | {esc(r['note'])} |")
missing=[]
for shape,title in (('side','Sideways phone'),('ipad','iPad')):
    o.append(f'\n## What stands where: {title}\n')
    if shape=='side':
        o.append('For each sideways reference the last line counts the measured words whose capitals are under the 7.5 pt floor and the measured tapped things under 44 pt. I measured one or two words of each role on a picture, not every word, so the count is of measured words, not of all words. Where a role is named, the other words of that role on the same picture look the same size on the overview; that is seen, not measured. A reference with words under the floor cannot be followed as painted for those roles.\n')
    seen=collections.OrderedDict()
    for r in rows:
        if r['shape']==shape: seen.setdefault(key(r['ref']),[]).append(r)
    for ref,rs in seen.items():
        a=arr.get((shape,ref))
        o.append(f"\n**{ref}: {rs[0]['screen']}**\n")
        if a:
            o.append(f"- Top to bottom: {a['top_to_bottom']}")
            o.append(f"- Largest: {a['largest']}")
            o.append(f"- The eye lands first on: {a['eye_first']}")
        else:
            missing.append((shape,ref)); o.append('- Arrangement not written: UNKNOWN.')
        if shape=='side':
            w=[r for r in rs if r['cap']]; lo=sorted([r for r in w if r['cap']<7.5],key=lambda r:r['cap'])
            tp=sorted([r for r in rs if r['k'] in TAP and r['h'] and r['h']<44],key=lambda r:r['h'])
            s=f"- Under the floor: {len(lo)} of {len(w)} measured words"
            if lo:
                roles=sorted({r['k'] for r in lo})
                s+=' ('+'; '.join(f"{r['element']} {r['cap']:.1f}" for r in lo)+'). Roles: '+', '.join(roles)+'.'
            else: s+='.'
            s+=f" Tapped things under 44 pt: {len(tp)}"+(' ('+'; '.join(f"{r['element']} {r['h']:.1f}" for r in tp)+').' if tp else '.')
            o.append(s)
open('MEASURES.md','w').write('\n'.join(o)+'\n')
print('missing arr:',missing); print(len(rows))

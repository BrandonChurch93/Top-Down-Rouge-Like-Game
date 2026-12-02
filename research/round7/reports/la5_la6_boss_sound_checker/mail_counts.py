import csv
rows=list(csv.reader(open('slots.tsv',encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
h=rows[0]; d=rows[1:]
print('header',h); print('rows',len(d),'bad width',sum(1 for r in d if len(r)!=8))
raw=open('slots.tsv','rb').read()
print('non-ascii bytes',sum(1 for b in raw if b>127),'double quotes',raw.count(b'"'))
for land in ('LA5','LA6'):
    L=[r for r in d if land in r[1]]
    gaps=[r for r in L if r[3]=='gap']
    chk=[r for r in L if r[3]!='gap']
    death=[r for r in chk if 'death (added row)' in r[0] or 'dry cinder crumble' in r[0]]
    print(land,'rows',len(L),'checked',len(chk),'gaps',len(gaps),
          'gaps naming a tell',sum(1 for r in gaps if 'tell' in r[4]),
          'death moments',len(death),'of them length',sum(1 for r in death if 'length' in r[3]),
          'of them reword',sum(1 for r in death if 'reword' in r[3]))
    print('  moves',sum(1 for r in chk if 'move' in r[3]),'not ok',sum(1 for r in chk if r[3]!='ok'))
print('card_file values',sorted(set(r[1] for r in d)))

# root: measure again every figure that root's note on the final kit report states. Reads only; prints.
import csv, json, re, collections, subprocess, os
P='/home/user/workspace/r6/kit/out/pab53/'
def rd(p):
    with open(p, newline='') as f: return list(csv.reader(f, delimiter='\t', quoting=csv.QUOTE_NONE))
D=rd('FINAL-KIT-REPORT-AS-OF-L13-DATA.tsv'); H=D[0]; rows=D[1:]
print('H', H)
A=[r for r in rows if r[0]=='A']; B=[r for r in rows if r[0]=='B']
print('A rows',len(A),dict(collections.Counter(r[3] for r in A)),'| B rows',len(B),dict(collections.Counter(r[3] for r in B)))
print('A passed',[r[1] for r in A if r[3]=='passed']); print('A fault',[r[1] for r in A if r[3]=='fault']); print('A not judged',[r[1] for r in A if r[3]=='not judged'])
# draft 16 against 17
D16=rd(P+'FINAL-KIT-REPORT-DRAFT16.tsv')[1:]; b16={(r[0],r[1]):r[3] for r in D16}; b17={(r[0],r[1]):r[3] for r in rows}
print('rows 16/17',len(b16),len(b17),'| codes only in 16',sorted(set(b16)-set(b17)),'| only in 17',sorted(set(b17)-set(b16)))
print('bins moved 16->17',[(k,b16[k],b17[k]) for k in b17 if k in b16 and b16[k]!=b17[k]])
# landed and not landed
pre=collections.Counter(('not landed' if r[6].startswith('not landed') else 'landing' if r[6].startswith('landing') else r[6][:30]) for r in B)
print('B where it stands starts with',dict(pre))
print('A17',[ (r[1],r[2],r[6][:80]) for r in B if r[1]=='A17'])
# stand-in
print('STAND-IN cells: B',len([r for r in B if r[5].strip() not in ('','-')]),'A',len([r for r in A if r[5].strip() not in ('','-')]),[r[1] for r in A if r[5].strip() not in ('','-')])
nl=[r for r in B if r[6].startswith('not landed')]
print('not landed rows with STAND-IN filled',len([r for r in nl if r[5].strip() not in ('','-')]),'| landed rows with STAND-IN filled',[r[1] for r in B if not r[6].startswith('not landed') and r[5].strip() not in ('','-')])
for c in ('1.10','1.12','3.19'):
    r=[x for x in B if x[1]==c][0]; print(c,'|',r[3],'|',r[6][:150])
print('trailing space in col 9:',[r[1] for r in rows if r[9].endswith(' ')],'| any other col:',[(r[1],i) for r in rows for i,c in enumerate(r) if i!=9 and c!=c.rstrip(' ')])
for c in ('RI.25','RI.26','3.25','3.5','O5','O6'):
    r=[x for x in B if x[1]==c][0]; print(c,'JR18' in r[6],'JR19' in r[6],'| col8:',r[8][:60])
print('rows whose col 8 names JR18 or JR19:',[r[1] for r in rows if 'JR18' in r[8] or 'JR19' in r[8]])
J=json.load(open(P+'land_r13/parts/kit_parts_status.json'))
red={}
for fam,pieces in J['redraw_parts'].items():
    for pn,row in pieces.items(): red[row['file']]=row['status']
print('revision',J.get('revision'),'redraw rows',len(red),dict(collections.Counter(red.values())))
for f in ('plate.row.row.png','plate.row.normal_t3.webp','button.disabled.plate.png','button.disabled.run970_t2.webp','plinth.turning_t1.webp','plinth.turning_t2.webp','plinth.turning_t3.webp','button.iconbox.pause.png','field.text.field_c2.png'):
    print(' ',f,red.get('redraw/'+f))
tree={}
for line in open('main_tree_full_5a73edc1.tsv'):
    if line.startswith('#') or line.startswith('path\t'): continue
    p=line.rstrip('\n').split('\t'); tree[p[0]]=p
print('tree paths',len(tree))
for p in ('references/kit/parts/redraw/field.text.field.png','references/kit/parts/redraw/field.text.field_c2.png'):
    print(' ',p,p in tree)
for k in tree:
    if ('JR18' in k or 'JR19' in k) and k.endswith('Result.md'): print('  on main:',k)
for n in (5,6,7,8,9,10,12,13):
    t=open(P+'PATH-TO-DONE-L%d.md'%n).read()
    print('PATH-TO-DONE-L%d: "401 entries" %d, "135 entries" %d'%(n,t.count('401 entries'),t.count('135 entries')))
T=rd(P+'PATH-TO-DONE-L13.tsv')[1:]
print('path to done rows',len(T),dict(collections.Counter(r[0] for r in T)),dict(collections.Counter(r[1] for r in T)))
md=open('FINAL-KIT-REPORT-AS-OF-L13.md',encoding='utf-8').read().split('\n')
print('md lines',len(md)); print(67,md[66]); print(267,md[266][:110])

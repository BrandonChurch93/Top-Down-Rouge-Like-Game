import csv,sys
LA5=['Avalanche Ettin','Frostbow Draugr','Icebound Mortarman','Crag Wyvern Matriarch','Mammoth Bull','Draugr Sled-Robber','Giant Frost Draugr','Giant Snow Stalker','Giant Glacial Ram']
LA6=['Basalt Behemoth','Ruin Arbalester','Twin Forge-Wardens','Ember Wyrm','Marshal of Ruin','Ashen Tithe-Rider','Giant Ash Thrall','Giant Hellhound','Giant Iron Juggernaut']
def load(p='events.at-start.tsv'):
    r=list(csv.reader(open(p,encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
    return r[0],r[1:]
def mine(rows,cards):
    out=[]
    for x in rows:
        if x[1]!='B': continue
        c=[n for n in cards if x[2].startswith(n)]
        if c: out.append((c[0],x,'own')); continue
        if x[13].strip():
            c=[n for n in cards if n in x[13] or n in x[2]]
            if c: out.append((';'.join(c),x,'family'))
    return out
if __name__=='__main__':
    h,rows=load()
    cards=LA5 if sys.argv[1]=='5' else LA6
    m=mine(rows,cards)
    from collections import Counter
    print(len(m),Counter(a for a,_,k in m if k=='own'),Counter(k for _,_,k in m))
    for a,x,k in m:
        if len(sys.argv)>2 and sys.argv[2] not in a and k=='own': continue
        if k=='family' and len(sys.argv)>2 and sys.argv[2]!='FAM': continue
        if k=='own' and len(sys.argv)>2 and sys.argv[2]=='FAM': continue
        print('##',x[0],k,'|',x[2],'|REF',x[3][:90],'|WHEN',x[4],'|SAYS',x[6][:120],'|LIKE',x[7],'|LEN',x[8],x[9],'|MEM',x[13][:300],'|NOTE',x[15][:200])

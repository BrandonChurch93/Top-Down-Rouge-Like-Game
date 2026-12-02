import glob,re,sys
def norm(s):
    s=s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('‑','-').replace('×','x').replace('\u00a0',' ').replace('—','-').replace('–','-')
    s=re.sub(r'[*`]','',s); s=re.sub(r'\s+',' ',s)
    return s.lower().strip()
files={}
for f in glob.glob('../raw2/*.txt')+glob.glob('../raw2/*.json')+glob.glob('../raw/news_*.txt')+['../raw/shots_fresh.txt']:
    t=open(f,encoding='utf-8',errors='replace').read()
    url=t.split('\n',1)[0].replace('URL: ','').strip()
    files[f]=(url,norm(t))
files['../raw/shots_fresh.txt']=('https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications',files['../raw/shots_fresh.txt'][1])
def check(C):
    bad=0
    for (i,claim,label,link,quote,meaning) in C:
        for fld in (i,claim,label,link,quote,meaning):
            assert '\t' not in fld and '\n' not in fld, i
        if label!='STATED' or not quote or quote.startswith('('):
            if label=='STATED': print('NOQUOTE',i); bad+=1
            continue
        parts=[norm(p) for p in quote.split(' ... ')]
        links=[l.strip() for l in link.split(' ; ')]
        okparts=0
        for p in parts:
            hit=[f for f,(u,t) in files.items() if p in t]
            hitl=[f for f in hit if files[f][0] in links]
            if hitl: okparts+=1
            elif hit: print('WRONGLINK',i,'|',p[:60],'| found in',[files[f][0] for f in hit][:3]); bad+=1
            else: print('MISSING',i,'|',p[:90]); bad+=1
    print('checked',len(C),'bad',bad)
if __name__=='__main__':
    ns={}
    for m in sys.argv[1:]:
        exec(open(m).read(),ns)
    check(ns['C'])

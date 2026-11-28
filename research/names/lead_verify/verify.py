import json,urllib.request,urllib.parse,re,time,subprocess,sys,html,datetime,zoneinfo
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36','Accept-Language':'en-US,en;q=0.9'}
def get(u,timeout=25):
    try:
        return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=timeout).read().decode('utf-8','replace')
    except Exception as e:
        return 'ERR '+str(e)
norm=lambda s: re.sub(r'[^a-z0-9]+','',s.lower())
def steam(t):
    b=get('https://store.steampowered.com/api/storesearch/?term='+urllib.parse.quote(t)+'&l=english&cc=US')
    try: return [(i['name'],i['id']) for i in json.loads(b).get('items',[])]
    except Exception: return [('ERR '+b[:60],0)]
def itch(t):
    b=get('https://itch.io/search?q='+urllib.parse.quote_plus(t))
    if b.startswith('ERR'): return [b[:80]]
    return [html.unescape(x) for x in re.findall(r'class="title game_link"[^>]*>([^<]+)</a>',b)]
def gplay(t):
    b=get('https://play.google.com/store/search?q='+urllib.parse.quote(t)+'&c=apps&hl=en_US&gl=US')
    if b.startswith('ERR'): return [b[:80]]
    out=[html.unescape(x) for x in re.findall(r'<span class="DdYX5">([^<]+)</span>',b)]
    out+= [html.unescape(x) for x in re.findall(r'<div class="vWM94c">([^<]+)</div>',b)]
    return out
def uspto(t):
    body={"query":{"bool":{"must":[{"query_string":{"query":'"'+t+'"',"default_operator":"AND","fields":["wordmark","wordmarkPseudoText"]}}]}},"size":50}
    try:
        r=urllib.request.Request("https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch",json.dumps(body).encode(),{"Content-Type":"application/json","User-Agent":"Mozilla/5.0"})
        d=json.load(urllib.request.urlopen(r,timeout=40))
        hits=[(h['source'].get('wordmark'),'LIVE' if h['source'].get('alive') else 'DEAD',','.join(h['source'].get('internationalClass') or []),(h['source'].get('ownerName') or [''])[0][:30]) for h in d['hits']['hits']]
        return d['hits']['totalValue'],hits
    except Exception as e: return 'ERR '+str(e),[]
def dotcom(t):
    d=norm(t)+'.com'
    try:
        o=subprocess.run(['dig','@a.gtld-servers.net',d,'NS','+norecurse','+noall','+comments'],capture_output=True,text=True,timeout=15).stdout
        m=re.search(r'status: ([A-Z]+)',o)
        return d,(m.group(1) if m else 'UNKNOWN')
    except Exception as e: return d,'ERR'
names=[l.strip() for l in open(sys.argv[1]) if l.strip()]
res={}
for t in names:
    n=norm(t)
    s=steam(t); i=itch(t); g=gplay(t); u=uspto(t); dc=dotcom(t)
    def cls(lst):
        ex=[x for x in lst if norm(x)==n or norm(x)==('the'+n)]
        st=[x for x in lst if norm(x).startswith(n) and norm(x)!=n]
        co=[x for x in lst if n in norm(x) and not norm(x).startswith(n) and norm(x)!=('the'+n)]
        return ex,st,co
    se=cls([x[0] for x in s]); ie=cls(i); ge=cls(g)
    res[t]=dict(steam=s,itch=i,gplay=g,uspto=u,dotcom=dc)
    ts=datetime.datetime.now(zoneinfo.ZoneInfo('America/Boise')).strftime('%-I:%M:%S %p')
    print(f"## {t}  [{ts} MT]")
    print(f"  steam n={len(s)} exact={se[0]} starts={se[1]} contains={se[2]} top={[x[0] for x in s][:4]}")
    print(f"  itch  n={len(i)} exact={ie[0]} starts={ie[1][:4]} contains={ie[2][:4]}")
    print(f"  gplay n={len(g)} exact={ge[0]} starts={ge[1][:4]} contains={ge[2][:4]} top={g[:4]}")
    print(f"  uspto total={u[0]} {u[1][:4]}")
    print(f"  {dc[0]} -> {dc[1]}")
    sys.stdout.flush()
    time.sleep(0.6)
json.dump(res,open(sys.argv[2],'w'))

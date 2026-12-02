import json,urllib.request,urllib.parse,re,html,datetime,zoneinfo,time
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36','Accept-Language':'en-US,en;q=0.9'}
def now(): return datetime.datetime.now(zoneinfo.ZoneInfo('America/Boise')).strftime('%-I:%M:%S %p MT')
def get(u,timeout=30):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=timeout).read().decode('utf-8','replace')
    except Exception as e: return 'ERR '+str(e)
norm=lambda s: re.sub(r'[^a-z0-9]+','',s.lower())
def both(x): n=norm(x); return 'dusk' in n and ('knight' in n or 'night' in n)
terms=['dusk knight','duskknight','dusknight','the dusk knight','dusk knights','dusk night']
print('=== STEAM storesearch')
for t in terms:
    b=get('https://store.steampowered.com/api/storesearch/?term='+urllib.parse.quote(t)+'&l=english&cc=US')
    try: items=[(i['name'],i['id']) for i in json.loads(b).get('items',[])]
    except Exception: items=[('ERR '+b[:80],0)]
    print(now(),repr(t),'n=',len(items),items[:10])
print('=== STEAM full search page')
b=get('https://store.steampowered.com/search/results/?term=dusk+knight&count=100&infinite=1&l=english&cc=US')
try:
    d=json.loads(b); names=[html.unescape(x) for x in re.findall(r'<span class="title">([^<]+)</span>',d['results_html'])]
    print(now(),'total',d.get('total_count'),'read',len(names)); print('  both words:',[x for x in names if both(x)]); print('  first 15:',names[:15])
except Exception as e: print('ERR',e,b[:200])
print('=== APPLE itunes search')
for c in ['us','gb','ca','au','de','jp']:
    for t in ['dusk knight','duskknight','dusk night']:
        b=get('https://itunes.apple.com/search?term='+urllib.parse.quote_plus(t)+'&entity=software&country='+c+'&limit=200')
        try:
            r=json.loads(b)['results']; names=[(x['trackName'],x.get('sellerName'),x.get('trackViewUrl','').split('?')[0]) for x in r]
            print(now(),c,repr(t),'n=',len(names),'both:',[x for x in names if both(x[0])][:8])
        except Exception as e: print(now(),c,repr(t),'ERR',b[:100])
        time.sleep(3.2)
print('=== GOOGLE PLAY')
for t in ['dusk knight','duskknight','the dusk knight','dusk night']:
    b=get('https://play.google.com/store/search?q='+urllib.parse.quote(t)+'&c=apps&hl=en_US&gl=US')
    out=[html.unescape(x) for x in re.findall(r'<span class="DdYX5">([^<]+)</span>',b)]+[html.unescape(x) for x in re.findall(r'<div class="vWM94c">([^<]+)</div>',b)]
    print(now(),repr(t),'n=',len(out),'both:',[x for x in out if both(x)],'top:',out[:8])
print('=== ITCH')
for t in ['dusk knight','duskknight']:
    b=get('https://itch.io/search?q='+urllib.parse.quote_plus(t))
    out=[html.unescape(x) for x in re.findall(r'class="title game_link"[^>]*>([^<]+)</a>',b)]
    print(now(),repr(t),'n=',len(out),'both:',[x for x in out if both(x)])
print('=== USPTO')
def uspto(qs):
    body={"query":{"bool":{"must":[{"query_string":{"query":qs,"default_operator":"AND","fields":["wordmark","wordmarkPseudoText"]}}]}},"size":1000}
    try:
        r=urllib.request.Request("https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch",json.dumps(body).encode(),{"Content-Type":"application/json","User-Agent":"Mozilla/5.0"})
        d=json.load(urllib.request.urlopen(r,timeout=40)); return d['hits']['totalValue'],[h['source'] for h in d['hits']['hits']]
    except Exception as e: return 'ERR '+str(e),[]
for qs in ['"dusk knight"','dusk knight','duskknight','dusknight','"the dusk knight"','"dusk knights"','dusk*knight*','"dusk night"','"hollow knight"']:
    n,h=uspto(qs); print(now(),repr(qs),'total',n,[(s.get('wordmark'),'LIVE' if s.get('alive') else 'DEAD',','.join(s.get('internationalClass') or []),(s.get('ownerName') or [''])[0][:30]) for s in h[:8]])
n,h=uspto('dusk'); live=[s for s in h if s.get('alive')]; g=[s for s in live if set(s.get('internationalClass') or [])&{'IC 009','IC 041','IC 028','009','041','028'}]
print(now(),'dusk total',n,'returned',len(h),'live',len(live),'live in 9/41/28',len(g))
if h: print('  class format sample',h[0].get('internationalClass'))
new=[s for s in h if str(s.get('filedDate'))[:10]>='2026-09-01']
for s in sorted(new,key=lambda s:str(s.get('filedDate'))): print('  filed since Sep 1 2026:',s.get('wordmark'),'| SN',s.get('id'),'|','LIVE' if s.get('alive') else 'DEAD','|',','.join(s.get('internationalClass') or []),'|',(s.get('ownerName') or [''])[0][:40],'| filed',str(s.get('filedDate'))[:10],'|',str(s.get('statusDescription'))[:50])
for s in h:
    if s.get('wordmark') in ('DUSK','DUSK GAMES') : print('  ',s.get('wordmark'),'| SN',s.get('id'),'| Reg',s.get('registrationId'),'|','LIVE' if s.get('alive') else 'DEAD','|',','.join(s.get('internationalClass') or []),'|',(s.get('ownerName') or [''])[0][:40],'|',str(s.get('statusDescription'))[:60])

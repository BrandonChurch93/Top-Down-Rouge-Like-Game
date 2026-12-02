import json,urllib.request,urllib.parse,re,html,datetime,zoneinfo,subprocess
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36','Accept-Language':'en-US,en;q=0.9'}
def now(): return datetime.datetime.now(zoneinfo.ZoneInfo('America/Boise')).strftime('%-I:%M:%S %p MT')
def get(u,timeout=30,data=None,h=None):
    try: return urllib.request.urlopen(urllib.request.Request(u,data=data,headers={**UA,**(h or {})}),timeout=timeout).read().decode('utf-8','replace')
    except Exception as e: return 'ERR '+str(e)
def uspto(qs):
    body={"query":{"bool":{"must":[{"query_string":{"query":qs,"default_operator":"AND","fields":["wordmark","wordmarkPseudoText"]}}]}},"size":200}
    b=get("https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch",data=json.dumps(body).encode(),h={"Content-Type":"application/json"})
    try: d=json.loads(b); return d['hits']['totalValue'],[h['source'] for h in d['hits']['hits']]
    except Exception: return b[:100],[]
print('=== USPTO extra')
for qs in ['"dungeons of dusk"','dusk dungeons','"dusk rpg"','knight survivor*','"keeper\'s toll"','duskward','duskborne']:
    n,h=uspto(qs); print(now(),repr(qs),'total',n,[(s.get('wordmark'),'LIVE' if s.get('alive') else 'DEAD',','.join(s.get('internationalClass') or []),(s.get('ownerName') or [''])[0][:30],str(s.get('filedDate'))[:10]) for s in h[:6]])
n,h=uspto('dusk')
g=[s for s in h if s.get('alive') and set(s.get('internationalClass') or [])&{'IC 009','IC 041','IC 028'}]
print(now(),'dusk live in 9/41/28:',len(g))
for s in sorted(g,key=lambda s:str(s.get('wordmark'))): print('  ',s.get('wordmark'),'|',','.join(s.get('internationalClass') or []),'|',(s.get('ownerName') or [''])[0][:38],'| reg',s.get('registrationId'),'| filed',str(s.get('filedDate'))[:10])
print('=== DOMAINS (whois)')
for d,srv in [('duskknight.com','whois.verisign-grs.com'),('dusknight.com','whois.verisign-grs.com'),('dusk-knight.com','whois.verisign-grs.com'),('duskknightgame.com','whois.verisign-grs.com'),('playduskknight.com','whois.verisign-grs.com'),('duskknight.net','whois.verisign-grs.com')]:
    try:
        o=subprocess.run(['whois','-h',srv,d],capture_output=True,text=True,timeout=20).stdout
        m=[l.strip() for l in o.splitlines() if re.search(r'No match|Registry Expiry|Registrar:|Creation Date',l)]
        print(now(),d,m[:4])
    except Exception as e: print(d,'ERR',e)
for d in ['duskknight.app','duskknight.dev','duskknight.games','duskknight.game','duskknight.io','duskknight.gg','duskknight.org']:
    b=get('https://rdap.org/domain/'+d,timeout=20); print(now(),d,'RDAP:', 'not found (404)' if '404' in b[:60] else b[:80].replace('\n',' '))
print('=== APPLE web search')
for t in ['dusk knight','duskknight']:
    b=get('https://apps.apple.com/us/iphone/search?term='+urllib.parse.quote(t))
    names=sorted(set(html.unescape(x) for x in re.findall(r'"title":"([^"]{2,80})"',b)))
    print(now(),repr(t),'len',len(b),'titles',len(names),[x for x in names if 'dusk' in x.lower() or 'knight' in x.lower()][:25])
print('=== TMview try')
b=get('https://www.tmdn.org/tmview/api/search/results?translate=true',data=json.dumps({"page":"1","pageSize":"30","criteria":"C","basicSearch":"dusk knight","fOffices":[],"fields":["ST13","markImageURI","tmName","tmOffice","applicationNumber","applicationDate","tradeMarkStatus","niceClass","applicantName"]}).encode(),h={"Content-Type":"application/json"})
print(now(),b[:300].replace('\n',' '))

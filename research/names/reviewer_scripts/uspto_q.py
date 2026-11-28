import json,sys,urllib.request,datetime,zoneinfo
def q(qs,name,show=40,filt=None):
    body={"query":{"bool":{"must":[{"query_string":{"query":qs,"default_operator":"AND","fields":["wordmark","wordmarkPseudoText"]}}]}},"size":1000}
    r=urllib.request.Request("https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch",json.dumps(body).encode(),{"Content-Type":"application/json"})
    d=json.load(urllib.request.urlopen(r,timeout=30));open(f"uspto_{name}.json","w").write(json.dumps(d))
    t=datetime.datetime.now(zoneinfo.ZoneInfo("America/Boise")).strftime("%Y-%m-%d %H:%M:%S MT")
    hits=[h["source"] for h in d["hits"]["hits"]]
    print(f"== {qs!r}: total {d['hits']['totalValue']} at {t}")
    rows=[]
    for s in hits:
        cls=s.get("internationalClass") or []
        if filt and not filt(s):continue
        rows.append(s)
    for s in rows[:show]:
        print(f"  {s.get('wordmark')} | SN {s.get('id')} | Reg {s.get('registrationId')} | {'LIVE' if s.get('alive') else 'DEAD'} | {s.get('statusDescription','')[:50]} | {','.join(s.get('internationalClass') or [])} | {(s.get('ownerName') or [''])[0][:50]} | filed {str(s.get('filedDate'))[:10]}")
    return hits,rows

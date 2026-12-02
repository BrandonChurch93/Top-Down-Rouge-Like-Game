import sys, hashlib, subprocess, os, re, html, json, concurrent.futures as cf, time
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
def key(u): return hashlib.md5(u.encode()).hexdigest()[:12]
def totext(b):
    s=b.decode('utf-8','replace')
    s=re.sub(r'(?is)<(script|style|noscript)[^>]*>.*?</\1>',' ',s)
    s=re.sub(r'(?s)<[^>]+>',' ',s)
    s=html.unescape(s)
    s=re.sub(r'\s+',' ',s)
    return s
def get(u):
    k=key(u); out=f'pages/{k}.txt'
    if os.path.exists(out) and os.path.getsize(out)>200: return u,k,'cached',os.path.getsize(out)
    for attempt in (1,2):
        p=subprocess.run(['curl','-sS','-L','-m','40','--compressed','-A',UA,'-H','Accept-Language: en-US,en;q=0.9','-w','\n%{http_code}',u],capture_output=True)
        body=p.stdout; code=body[-3:].decode('ascii','replace'); body=body[:-4]
        if code=='200' and len(body)>200: break
        time.sleep(2)
    raw=body.decode('utf-8','replace')
    t=totext(body)
    # keep raw for json-ish/JS pages
    open(out,'w').write(t)
    open(f'pages/{k}.raw','w').write(raw[:3000000])
    return u,k,code,len(t)
urls=[l.strip() for l in open(sys.argv[1]) if l.strip()]
with cf.ThreadPoolExecutor(12) as ex:
    res=list(ex.map(get,urls))
with open('fetch_log.tsv','a') as f:
    for r in res: f.write('\t'.join(map(str,r))+'\t'+time.strftime('%H:%M:%S')+'\n')

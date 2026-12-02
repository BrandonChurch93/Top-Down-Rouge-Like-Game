import subprocess, hashlib, re, json, sys
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
def key(u): return hashlib.md5(u.encode()).hexdigest()[:12]
def strings(o,acc):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in('text','title','code') and isinstance(v,str): acc.append(v)
            else: strings(v,acc)
    elif isinstance(o,list):
        for v in o: strings(v,acc)
for u in [l.split('\t')[0] for l in open('fetch_log.tsv')]:
    m=re.match(r'https://developer.apple.com/(documentation|design)/(.*)$',u)
    if not m: continue
    j=f'https://developer.apple.com/tutorials/data/{m.group(1)}/{m.group(2)}.json'
    p=subprocess.run(['curl','-sS','-L','-m','40','--compressed','-A',UA,'-w','\n%{http_code}',j],capture_output=True)
    body=p.stdout; code=body[-3:].decode(); body=body[:-4]
    try:
        acc=[]; strings(json.loads(body),acc); t=' '.join(acc)
    except Exception as e: t=''
    print(code,len(t),u)
    if len(t)>300:
        open(f'pages/{key(u)}.txt','w').write(t); open(f'pages/{key(u)}.raw','w').write('')

#!/usr/bin/env python3
"""fetch10.py : fetch each address of urls10.txt fresh into pages10/ (text only). Apple documentation and HIG pages
through the page's own data file; GitHub files through the raw file; others directly."""
import sys,hashlib,subprocess,os,re,html,json,time,concurrent.futures as cf
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
os.makedirs('pages10',exist_ok=True)
def key(u): return hashlib.md5(u.encode()).hexdigest()[:12]
def totext(s):
    s=re.sub(r'(?is)<(script|style|noscript)[^>]*>.*?</\1>',' ',s)
    s=re.sub(r'(?s)<[^>]+>',' ',s);s=html.unescape(s)
    return re.sub(r'\s+',' ',s)
def curl(u):
    for a in (1,2):
        p=subprocess.run(['curl','-sS','-L','-m','40','--compressed','-A',UA,'-H','Accept-Language: en-US,en;q=0.9','-w','\n%{http_code}',u],capture_output=True)
        b=p.stdout;code=b[-3:].decode('ascii','replace');b=b[:-4]
        if code=='200' and len(b)>100: break
        time.sleep(2)
    return code,b.decode('utf-8','replace')
def applejson(s):
    d=json.loads(s);refs=d.get('references',{})
    def r(x):
        if isinstance(x,list): return ''.join(r(i) for i in x)
        if isinstance(x,dict):
            t=x.get('type')
            if t=='text': return x.get('text','')
            if t=='codeVoice': return x.get('code','')
            if t=='reference':
                ref=refs.get(x.get('identifier'),{})
                return r(x.get('overridingTitleInlineContent')) if x.get('overridingTitleInlineContent') else (ref.get('title') or '')
            if t in('emphasis','strong','newTerm','inlineHead','subscript','superscript','strikethrough'): return r(x.get('inlineContent',[]))
            out=[]
            for k,v in x.items():
                if k in('references','variants','hierarchy','schemaVersion','identifier','sections_'): continue
                if isinstance(v,(dict,list)):
                    s2=r(v) if k=='inlineContent' else ' \n '.join(r(i) for i in (v if isinstance(v,list) else [v]))
                    out.append(s2)
                elif k in('title','text','code','name','roleHeading') and isinstance(v,str): out.append(v)
            return ' \n '.join(o for o in out if o.strip())
        return ''
    body=r({k:v for k,v in d.items() if k!='references'})
    return re.sub(r'\s+',' ',body)
def get(u):
    k=key(u);how='direct';src=u
    m=re.match(r'https://developer\.apple\.com/(documentation|design)/(.*)$',u)
    if m:
        src='https://developer.apple.com/tutorials/data/%s/%s.json'%(m.group(1),m.group(2).rstrip('/').lower());how='apple data file'
    m=re.match(r'https://github\.com/([^/]+/[^/]+)/blob/(.*)$',u)
    if m: src='https://raw.githubusercontent.com/%s/%s'%m.groups();how='raw file'
    code,body=curl(src)
    if how=='apple data file' and code=='200':
        try: t=applejson(body)
        except Exception as e: t='';code='JSONERR '+str(e)[:40]
    elif how=='raw file' or 'unpkg.com' in u or 'registry.npmjs.org' in u or 'api.npmjs.org' in u: t=body
    else: t=totext(body)
    open(f'pages10/{k}.txt','w').write(t)
    return u,k,how,code,len(t)
urls=[l.strip() for l in open(sys.argv[1]) if l.strip()]
with cf.ThreadPoolExecutor(10) as ex: res=list(ex.map(get,urls))
with open('fetch10_log.tsv','a') as f:
    for r in res: f.write('\t'.join(map(str,r))+'\t'+time.strftime('%H:%M:%S')+'\n')
for r in res:
    print(r[3],r[4],r[2],r[0][:110],sep='\t')

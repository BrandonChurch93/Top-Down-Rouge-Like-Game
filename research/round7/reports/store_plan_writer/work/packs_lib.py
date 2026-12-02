"""Placeholders for the two pack research files (P2C-184, P2C-185).
{{P:id}} label and link; {{PQ:id}} the page's words in code marks, then label and link (ads_and_purchases_researcher/packs/claims.tsv).
{{V:id}}, {{VQ:id}} the same for menu_practice_reader/packs/claims.tsv. {{MP:key}}, {{MPQ:key}} what the writer read or measured himself."""
import re
R='/home/user/workspace/dk_decisions/round7/'
def load(fn):
    d={}
    for l in open(R+fn,encoding='utf-8').read().replace('\r','').split('\n')[1:]:
        c=l.split('\t')
        if len(c)>=7: d[c[0].strip()]=[x.strip() for x in c]
    return d
PK=load('ads_and_purchases_researcher/packs/claims.tsv')
VK=load('menu_practice_reader/packs/claims.tsv')
READ={}
for l in open('packs_readcheck.tsv',encoding='utf-8').read().split('\n')[1:]:
    c=l.split('\t')
    if len(c)>=3 and c[1]=='yes': READ[c[0]]=c[2]
OVER={
 'App Review Guidelines':'Apple, App Review Guidelines',
 'Apple In-App Purchase (developer.apple.com/in-app-purchase)':'Apple, In-App Purchase',
 'Human Interface Guidelines: Apple In-App Purchase':'Apple, Human Interface Guidelines: In-App Purchase',
 'AB 2426 (California Legislative Information)':'California Legislative Information, AB 2426',
 'Pricing (RevenueCat)':'RevenueCat, Pricing',
 'HELP! i made a purches twice and didnt get the items!, Reddit r/Survivorio':'Reddit r/Survivorio, a thread on a purchase made twice',
 'Monetize faster with RevenueCat Test Store by testing purchases without App Store or Play Console (RevenueCat blog)':'RevenueCat blog: Monetize faster with RevenueCat Test Store',
 'Introducing Offline Entitlements: Uninterrupted in-app purchases (RevenueCat blog, updated':'RevenueCat blog: Introducing Offline Entitlements',
}
SRC={'App Store Connect Help':'Apple, App Store Connect Help','Play Console Help':'Google, Play Console Help','Android Developers':'Android Developers','Android Developers reference':'Android Developers','RevenueCat docs':'RevenueCat docs','RevenueCat blog':'RevenueCat blog','Capacitor Documentation':'Capacitor Documentation','Capawesome docs':'Capawesome docs','Apple Support':'Apple Support','Competition Bureau Canada':'Competition Bureau Canada'}
def pname(name,url):
    name=name.split(';')[0].strip()
    for k,v in OVER.items():
        if name.startswith(k): return v
    m=re.match(r'^(.*) \(([^()]*)\)$',name)
    if m:
        base,src=m.group(1).strip(),m.group(2).split(',')[0].strip()
        if src=='GitHub': return base+' on GitHub'
        if src=='npm': return base
        if src in SRC: return SRC[src]+': '+base
        return src+': '+base
    if 'developer.apple.com/documentation' in url: return 'Apple Developer Documentation: '+name
    if 'ftc.gov' in url: return 'Federal Trade Commission: '+name.rstrip('.')
    return name
def esc(s,table): return s.replace('|','\\|') if table else s
def code(w,table):
    w=re.sub(r' \[[^\]]*\]$','',w)
    assert '"' not in w and '``' not in w, w
    if '`' in w:
        # P2C-174: a string that holds a code mark stands in a two-backtick span
        inner=esc(w,table)
        inner=(' ' if inner.startswith('`') else '')+inner+(' ' if inner.endswith('`') else '')
        return '``'+inner+'``'
    return '`'+esc(w,table)+'`'
def resolve(fam,k,table,rows,sec,bad,MP):
    q=fam.endswith('Q'); f=fam.rstrip('Q') if fam!='Q' else fam
    if f=='MP':
        if k not in MP: bad.append((fam,k)); return '??'
        n,u,lab,claim,words,when,how=MP[k]
        pre='STATED, read by me, ' if lab=='STATED' else ('MEASURED by me, ' if lab=='MEASURED' else 'UNKNOWN, looked on ')
        rows.append((sec,claim+' (store_plan_writer: %s)'%how,lab,u,words,when))
        lk=pre+'[%s](%s)'%(n,u)
        return (code(words,table)+' ('+lk+')') if q else lk
    D=PK if f=='P' else VK
    c=D.get(k)
    if not c: bad.append((fam,k)); return '??'
    _id,claim,lab,nm,url,words,when=c[:7]
    who='ads_and_purchases_researcher' if f=='P' else 'menu_practice_reader'
    if not url.startswith('http'): bad.append((fam,k,'no url')); return '??'
    reddit='reddit.com' in url and 'not vouched word for word' in words
    if lab=='UNKNOWN': pre='UNKNOWN, looked on '
    elif lab=='MEASURED': pre='MEASURED by `%s`, '%who
    elif reddit: pre="STATED by players, in the reader's words, "
    elif f=='P' and k in READ: pre='STATED, read by me, '
    else: pre='STATED, '
    extra=''
    if f=='P' and k in READ: extra='; the words found again on the page by store_plan_writer, '+READ[k]
    rows.append((sec,claim+' (%s, packs, %s%s)'%(who,k,extra),lab,url,words,when))
    lk=pre+'[%s](%s)'%(pname(nm,url),url)
    if q:
        if lab=='UNKNOWN' or reddit or words.startswith('('): bad.append((fam,k,'not page words')); return '??'
        return code(words,table)+' ('+lk+')'
    return lk
PAT=r'\{\{(MPQ|MP|PQ|VQ|P|V):([A-Za-z0-9_.\-]+)\}\}'

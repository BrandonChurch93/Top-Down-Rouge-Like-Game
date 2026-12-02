import re,sys,collections
sys.path.insert(0,'.')
from mine import M,D
R='/home/user/workspace/dk_decisions/round7/'
FILES={'A':'apple_store_researcher','G':'google_play_researcher','R':'store_route_researcher','D':'ads_and_purchases_researcher','H':'rights_and_name_researcher'}
C={}
for p,n in FILES.items():
    for l in open(R+n+'/claims.tsv',encoding='utf-8').read().replace('\r','').split('\n')[1:]:
        c=l.split('\t')
        if len(c)<6: continue
        C[(p,c[0].strip())]=c
NAMES=[
 ('developer.apple.com/app-store/review/guidelines','Apple, App Review Guidelines'),
 ('developer.apple.com/help/app-store-connect','Apple, App Store Connect Help'),
 ('developer.apple.com/help/account','Apple, Developer Account Help'),
 ('developer.apple.com/programs','Apple Developer Program'),
 ('developer.apple.com/support','Apple Developer Support'),
 ('developer.apple.com/documentation','Apple Developer Documentation'),
 ('developer.apple.com/news','Apple Developer News'),
 ('developer.apple.com/app-store','Apple, App Store pages for developers'),
 ('developer.apple.com/distribute','Apple, App Review'),
 ('developer.apple.com/testflight','Apple, TestFlight'),
 ('developer.apple.com/xcode','Apple, Xcode'),
 ('developer.apple.com','Apple Developer'),
 ('support.apple.com','Apple Support'),
 ('apps.apple.com','App Store'),
 ('itunes.apple.com','Apple, iTunes Search'),
 ('support.google.com/googleplay/android-developer','Google, Play Console Help'),
 ('support.google.com/admob','Google AdMob Help'),
 ('support.google.com/paymentscenter','Google, Payments center Help'),
 ('support.google.com','Google Help'),
 ('play.google.com/console','Google Play Console'),
 ('play.google.com/store','Google Play'),
 ('play.google.com','Google Play'),
 ('developer.android.com','Android Developers'),
 ('android-developers.googleblog.com','Android Developers Blog'),
 ('developers.google.com/admob','Google AdMob for developers'),
 ('developers.google.com','Google for Developers'),
 ('capacitorjs.com','Capacitor'),
 ('ionic.io','Ionic'),
 ('developers.cloudflare.com','Cloudflare, Email Routing'),
 ('github.com/capacitor-community/admob','capacitor-community/admob on GitHub'),
 ('github.com/ionic-team','Ionic team on GitHub'),
 ('github.com','GitHub'),
 ('registry.npmjs.org','npm registry'),('npmjs.com','npm'),
 ('bugs.webkit.org','WebKit Bugzilla'),('webkit.org','WebKit'),
 ('web.archive.org','Barclays Games, archived'),
 ('steamcommunity.com','Poncle on Steam'),('store.steampowered.com','Steam'),
 ('phaser.io','Phaser'),
 ('elevenlabs.io/music-terms','ElevenLabs, Music Terms'),('elevenlabs.io/terms-of-use','ElevenLabs, Terms of Use'),('elevenlabs.io/pricing','ElevenLabs, Pricing'),('elevenlabs.io/sound-effects','ElevenLabs, Sound Effects'),('elevenlabs.io/docs','ElevenLabs, Documentation'),
 ('elevenlabs.io','ElevenLabs'),
 ('perplexity.ai/hub/legal/enterprise','Perplexity, Enterprise Terms of Service'),('perplexity.ai/help-center','Perplexity Help Center'),
 ('perplexity.ai','Perplexity'),
 ('play.google.com/about/developer-distribution-agreement','Google Play, Developer Distribution Agreement'),
 ('gamesindustry.biz','GamesIndustry.biz'),('google.com/about/company/user-consent-policy','Google, EU user consent policy'),('indiecore.net','Indiecore'),('pocketgamer.com','Pocket Gamer'),
 ('raw.githubusercontent.com/FAlthausen','Vollkorn typeface on GitHub'),('raw.githubusercontent.com/notofonts','Noto fonts on GitHub'),('raxxo.shop','Raxxo'),('rdap.verisign.com','Verisign, domain record'),('revenuecat.com','RevenueCat'),('tmdn.org','TMview'),
 ('reddit.com/r/Survivorio','Reddit, r/Survivorio'),('reddit.com/r/VampireSurvivors','Reddit, r/VampireSurvivors'),('reddit.com/r/magic_survival','Reddit, r/magic_survival'),
 ('github.com/capacitor-community/keep-awake','capacitor-community/keep-awake on GitHub'),('github.com/j3k0','cordova-plugin-purchase on GitHub'),
 ('copyright.gov','US Copyright Office'),
 ('uspto.gov','USPTO'),
 ('porkbun.com','Porkbun'),
 ('reddit.com','Reddit'),
 ('andersonmancini.dev','Anderson Mancini'),
 ('forums.developer.apple.com','Apple Developer Forums'),
 ('developer.apple.com/forums','Apple Developer Forums'),
 ('thegamer.com','TheGamer'),
 ('press.futurefriendsgames.com','Vampire Survivors mobile FAQ'),
 ('openfontlicense.org','SIL Open Font License'),('scripts.sil.org','SIL'),('fonts.google.com','Google Fonts'),
 ('itch.io','itch.io'),
]
TAGS={
 'me':('read by me','STATED, read by me, ','MEASURED by me, '),
 'checker':('read by store_plan_checker','STATED, read by the checker, ','MEASURED by the checker, '),
 'gp6':('read by google_play_researcher, LOOKUP-6.md, not opened by me','STATED, read by `google_play_researcher` (LOOKUP-6), ','MEASURED by `google_play_researcher` (LOOKUP-6), '),
 'ap6':('read by apple_store_researcher, LOOKUP-6.md, not opened by me','STATED, read by `apple_store_researcher` (LOOKUP-6), ','MEASURED by `apple_store_researcher` (LOOKUP-6), '),
 'gp6v':("volunteers' answers on Google's forum, not Google's words; read by google_play_researcher, LOOKUP-6.md, not opened by me","STATED by volunteers on Google's forum, not by Google, read by `google_play_researcher` (LOOKUP-6), ",''),
 'ap6v':("users' posts on Apple's forum, not Apple's words; read by apple_store_researcher, LOOKUP-6.md, not opened by me","STATED by users on Apple's forum, not by Apple, read by `apple_store_researcher` (LOOKUP-6), ",''),
 'lead158':('read by Project Planner, P2C-158, between 1:32 and 1:33 PM MT, not opened by me','STATED, read by the lead (P2C-158), ','MEASURED by the lead, '),
 'checker4':('read by store_plan_checker, CHECK4.md, 1:30 to 1:31 PM MT, not opened by me','STATED, read by the checker (CHECK4), ','MEASURED by the checker, '),
 'checker5':('read by store_plan_checker, CHECK5.md, through a page fetch, no stored copy, 1:37 PM MT, not opened by me','STATED, read by the checker (CHECK5), ','MEASURED by the checker, '),
 'lead176':('read by Project Planner on the page, P2C-176, 3:35 PM MT, not opened by me','STATED, read by the lead (P2C-176), ','MEASURED by the lead, '),
 'lead157':('read by Project Planner, P2C-157, not opened by me','STATED, read by the lead (P2C-157), ','MEASURED by the lead, '),
}
unk=collections.Counter()
def name(url):
    u=url.split('://',1)[-1]
    for k,v in NAMES:
        if k=='developer.apple.com/forums' and k in u: return v
    for k,v in NAMES:
        if k in u: return v
    host=u.split('/')[0].replace('www.','')
    unk[host]+=1
    return host
rows=[];sec=['0'];bad=[]
def rep(m):
    p,k=m.group(1),m.group(2); nm=m.group(4)
    if p=='M':
        if k not in M: bad.append((p,k)); return '??'
        n,u,lab,claim,words=M[k][:5]
        tag=M[k][5] if len(M[k])>5 else 'me'
        who,st,me=TAGS[tag]
        rows.append((sec[0],claim+' (%s)'%who,lab,u,words,D))
        pre='UNKNOWN, looked on ' if lab=='UNKNOWN' else (me if lab=='MEASURED' else st)
        return pre+'[%s](%s)'%(n,u)
    c=C.get((p,k))
    if not c: bad.append((p,k)); return '??'
    links=[x.strip() for x in c[3].split(' ; ') if x.strip().startswith('http')]
    if not links:
        links=re.findall(r'https?://\S+',c[3])
    lab=c[2].strip()
    who=FILES[p]
    cl=c[1].strip().replace('crawls it','tries it'); pw=c[4].strip().replace('dungeon crawling RPG','dungeon ... RPG')
    rows.append((sec[0],cl+' (%s %s)'%(who,k),lab,' ; '.join(links) if links else c[3].strip(),pw,c[5].strip() or D))
    if not links:
        return '%s%s, `%s/claims.tsv` row %s'%(lab,' by `%s`'%who if lab=='MEASURED' else '',who,k)
    n=nm or name(links[0])
    pre={'STATED':'STATED, ','MEASURED':'MEASURED by `%s`, '%who,'UNKNOWN':'UNKNOWN, looked on '}.get(lab,lab+', ')
    if lab=='STATED' and 'reddit.com' in links[0]: pre='STATED by players, on a page the checker could not open, '
    return pre+'[%s](%s)'%(n,links[0])
import packs_lib
from mine_packs import MP
def rep2(table,secname):
    def f(m): return packs_lib.resolve(m.group(1),m.group(2),table,rows,secname,bad,MP)
    return f
PRE=r"(?:STATED, read by me, |STATED, read by the checker, |STATED, read by `[a-z_]+` \(LOOKUP-6\), |MEASURED by `[a-z_]+` \(LOOKUP-6\), |STATED, read by the lead \(P2C-157\), |STATED, read by the lead \(P2C-158\), |STATED, read by the lead \(P2C-176\), |STATED, read by the checker \(CHECK4\), |STATED, read by the checker \(CHECK5\), |STATED by players, on a page the checker could not open, |STATED by players, in the reader's words, |STATED, |MEASURED by me, |MEASURED by `[a-z_]+`, |UNKNOWN, looked on )"
def process(src,dst,prefix,label):
    out=[]
    for line in open(src,encoding='utf-8').read().split('\n'):
        m=re.match(r'## (\d+)\.',line)
        if m: sec[0]=prefix+m.group(1)
        line=re.sub(r'\{\{([AGRDHM]):([A-Za-z0-9_]+)(\|([^}]+))?\}\}',rep,line)
        out.append(re.sub(packs_lib.PAT,rep2(line.startswith('|'),sec[0]),line))
    txt='\n'.join(out)
    while True:
        t2=re.sub('('+PRE+r'\[[^\]]+\]\(([^)]+)\)), '+PRE+r'\[[^\]]+\]\(\2\)',r'\1',txt)
        if t2==txt: break
        txt=t2
    txt=txt.replace('UNKNOWN (UNKNOWN, looked on ','UNKNOWN (looked on ').replace('UNKNOWN (UNKNOWN, ','UNKNOWN (').replace('STATED: (STATED, ','(STATED, ')
    # P2C-174 (a), (e): quotation marks hold Brandon's own words and nothing else
    stem=dst.split('/')[-1][:-3]
    open(stem+'.before-quote-pass.md','w',encoding='utf-8').write(txt)
    qlog=[]
    txt=quotepass.convert(txt,qlog,label)
    qlog2=[]
    assert quotepass.convert(txt,qlog2,'second')==txt and all(x[3]=='his' for x in qlog2)
    with open('quote_pass_%s.tsv'%stem,'w',encoding='utf-8') as f:
        f.write('file\tline\tstring\twhat was done\n')
        for x in sorted(qlog,key=lambda x:x[1]): f.write('%s\t%d\t%s\t%s\n'%(x[0],x[1],x[2].replace('\t',' '),x[3]))
    print(stem,'quote pass',collections.Counter(x[3].split(' (')[0] for x in qlog))
    open(dst,'w',encoding='utf-8').write(txt)
import quotepass
process('src.md','../STORES.md','','game-plan/STORES.md')
process('packs_src.md','../PACKS.md','PACKS ','game-plan/PACKS.md')
seen=set()
with open('../claims_used.tsv','w',encoding='utf-8') as f:
    f.write('section\tclaim\tlabel\tlink\tpage_words\tdate_read\n')
    for r in rows:
        if (r[0],r[1]) in seen: continue
        seen.add((r[0],r[1]))
        f.write('\t'.join(x.replace('\t',' ').replace('\n',' ') for x in r)+'\n')
print('bad',bad); print('unk hosts',unk.most_common()); print('rows',len(seen))

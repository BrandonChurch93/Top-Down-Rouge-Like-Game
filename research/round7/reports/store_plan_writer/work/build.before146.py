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
        n,u,lab,claim,words=M[k]
        rows.append((sec[0],claim+' (read by me)',lab,u,words,D))
        return ('UNKNOWN, looked on ' if lab=='UNKNOWN' else 'STATED, read by me, ')+'[%s](%s)'%(n,u)
    c=C.get((p,k))
    if not c: bad.append((p,k)); return '??'
    links=[x.strip() for x in c[3].split(' ; ') if x.strip().startswith('http')]
    if not links:
        links=re.findall(r'https?://\S+',c[3])
    lab=c[2].strip()
    who=FILES[p]
    rows.append((sec[0],c[1].strip()+' (%s %s)'%(who,k),lab,' ; '.join(links) if links else c[3].strip(),c[4].strip(),c[5].strip() or D))
    if not links:
        return '%s%s, `%s/claims.tsv` row %s'%(lab,' by the researcher' if lab=='MEASURED' else '',who,k)
    n=nm or name(links[0])
    pre={'STATED':'STATED, ','MEASURED':'MEASURED by the researcher, ','UNKNOWN':'UNKNOWN, looked on '}.get(lab,lab+', ')
    return pre+'[%s](%s)'%(n,links[0])
out=[]
for line in open('src.md',encoding='utf-8').read().split('\n'):
    m=re.match(r'## (\d+)\.',line)
    if m: sec[0]=m.group(1)
    out.append(re.sub(r'\{\{([AGRDHM]):([A-Za-z0-9_]+)(\|([^}]+))?\}\}',rep,line))
txt='\n'.join(out)
txt=txt.replace('UNKNOWN (UNKNOWN, looked on ','UNKNOWN (looked on ').replace('UNKNOWN (UNKNOWN, ','UNKNOWN (').replace('STATED: (STATED, ','(STATED, ')
open('../STORES.md','w',encoding='utf-8').write(txt)
seen=set()
with open('../claims_used.tsv','w',encoding='utf-8') as f:
    f.write('section\tclaim\tlabel\tlink\tpage_words\tdate_read\n')
    for r in rows:
        if (r[0],r[1]) in seen: continue
        seen.add((r[0],r[1]))
        f.write('\t'.join(x.replace('\t',' ').replace('\n',' ') for x in r)+'\n')
print('bad',bad); print('unk hosts',unk.most_common()); print('rows',len(seen))

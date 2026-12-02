# kit_checker's run on KIT-19, B1: 01 line 76, a place with no file is silent or falls back as the rule says (R9). Ran once.
def rep(p,a,b):
    s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(a[:60],s.count(a)); open(p,'w',encoding='utf-8').write(s.replace(a,b))
rep('out/kit/01-BRIEF.md',
 "a place with no file is silent, the status says which, and music never holds a gate.",
 "a place with no file is silent or falls back as the rule of `kit/06-ASSETS.md`, Music and sounds, says, the status says which, and music never holds a gate.")

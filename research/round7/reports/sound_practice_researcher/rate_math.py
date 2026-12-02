# Arithmetic for PRACTICE.md part 1. Inputs are STATED figures from ElevenLabs pages read Dec 2, 2026.
plans = {  # name: (USD per month, credits per month)  elevenlabs.io/pricing
 'Free':(0,10000),'Starter':(6,30000),'Creator':(22,121000),'Pro':(99,600000),'Scale':(299,1800000),'Business':(990,6000000)}
sfx_gens = {'Free':50,'Starter':150,'Creator':605,'Pro':3000}          # elevenlabs.io/sound-effects table
api_sfx_gens = {'Free':8,'Starter':150,'Creator':605,'Pro':3000,'Scale':9000,'Business':30000}  # elevenlabs.io/pricing/api
api_music_min = {'Free':3,'Starter':40,'Creator':147,'Pro':660,'Scale':1993,'Business':6600}    # elevenlabs.io/pricing/api
terms_music_min = {'Free':11,'Starter':17,'Creator':62,'Pro':304,'Scale':1100,'Business':4800}  # elevenlabs.io/music-terms Exhibit A
print('plan | usd/mo | credits/mo | usd per 1000 credits | credits/mo / SFX gens (web table) | credits/mo / SFX gens (API page) | credits per music min (API page) | credits per music min (music terms limit) | credits that $0.12 buys (1 min SFX, API page) -> per second | credits that $0.15 buys (1 min music)')
for p,(usd,cr) in plans.items():
    upk = usd/cr*1000 if usd else None
    a = cr/sfx_gens[p] if p in sfx_gens else None
    b = cr/api_sfx_gens[p]
    c = cr/api_music_min[p]
    d = cr/terms_music_min[p]
    e = (0.12/(usd/cr)) if usd else None
    f = (0.15/(usd/cr)) if usd else None
    fmt = lambda x,n=1: '-' if x is None else f'{x:.{n}f}'
    print(p,'|',usd,'|',cr,'|',fmt(upk,4),'|',fmt(a),'|',fmt(b),'|',fmt(c),'|',fmt(d),'|',fmt(e),'->',fmt(None if e is None else e/60,2),'|',fmt(f))
print()
print('Published set-length rate: 40 credits/s ->', 40*60, 'credits per minute of sound effect')
print('Set-length cost at 40/s: 0.5 s =',0.5*40,'; 1 s =',40,'; 2 s =',80,'; 3 s =',120,'; 5 s =',200,'; 10 s =',400,'; 20 s =',800,'; 30 s =',1200)
print('Break-even of auto (200) vs set length (40/s):',200/40,'s')
print('Third-party reports as credits per second of ONE clip:')
print(' RanThis API (Free key, Nov 11 2026): 10/s set; 50 flat auto')
print(' AI Alleyway web (Free+PAYG, Nov 1 2026): 40 credits for four 3 s clips ->',40/3,'per s per request of 4 ->',40/12,'per clip-second; 30 s quote 400 ->',400/30,'per s per request')
print(' ratio published/RanThis:',40/10,'; published auto/RanThis auto:',200/50)
print('Music at about 900/min: 30 s =',450,'; 60 s =',900,'; 90 s =',1350,'; 120 s =',1800,'; 180 s =',2700,'; 300 s =',4500)
print()
print('AI Alleyway web estimates (four clips per request) vs 40/3 credits per second per request, and per clip:')
for s,c in [(1.4,20),(2,28),(3,40),(5.4,72),(8,108),(10,132),(30,400)]:
    print(f' {s} s: shown {c}; pro rata {s*40/3:.1f}; per clip shown {c/4:.0f}; per clip pro rata {s*10/3:.2f}')
print('Music monthly generation limit (music-terms Exhibit A) vs a soundtrack: Starter 17 min, Creator 62 min, Pro 304 min; download limit 30 / 250 / 500 min')
print()
print('Plan table columns: plan | s of SFX at 40/s | SFX of 200 | min of music at 900')
for p,(usd,cr) in plans.items():
    print(p, '|', f'{cr/40:,.0f}', '|', f'{cr/200:,.0f}', '|', f'{cr/900:,.1f}')

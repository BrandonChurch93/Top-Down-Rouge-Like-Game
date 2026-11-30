from PIL import ImageFont
import functools
F='/home/user/workspace/dk_decisions/round7/typeface_judge/fonts/'
# name: (file, axes-builder or None)
def var(file, **fixed):
    def mk(size, wght):
        f=ImageFont.truetype(F+file, size)
        names=[a['name'] if isinstance(a['name'],str) else a['name'].decode() for a in f.get_variation_axes()]
        ax=[]
        for a in f.get_variation_axes():
            n=a['name'] if isinstance(a['name'],str) else a['name'].decode()
            nl=n.lower()
            if 'weight' in nl: ax.append(wght)
            elif 'width' in nl: ax.append(fixed.get('wdth',100))
            elif 'optical' in nl: ax.append(max(a['minimum'],min(a['maximum'],fixed.get('opsz',size/3 if size>40 else size))))
            else: ax.append(a['default'])
        f.set_variation_by_axes(ax); return f
    return mk
def static(files):
    def mk(size,wght):
        k=min(files,key=lambda w:abs(w-wght)); return ImageFont.truetype(F+files[k],size)
    return mk
FACES={
 'Alegreya':var('Alegreya-wght.ttf'),
 'Vollkorn':var('Vollkorn-wght.ttf'),
 'Merriweather':var('Merriweather-var.ttf'),
 'Noto Serif':var('NotoSerif-var.ttf'),
 'Source Serif 4':var('SourceSerif4-var.ttf'),
 'Lora':var('Lora-wght.ttf'),
 'Crimson Pro':var('CrimsonPro-wght.ttf'),
 'Gelasio':var('Gelasio-wght.ttf'),
 'Cinzel':var('Cinzel-wght.ttf'),
 'Alegreya Sans':static({400:'AlegreyaSans-Regular.ttf',500:'AlegreyaSans-Medium.ttf',700:'AlegreyaSans-Bold.ttf'}),
 'Source Sans 3':var('SourceSans3-wght.ttf'),
 'Noto Sans':var('NotoSans-var.ttf'),
 'Merriweather Sans':var('MerriweatherSans-wght.ttf'),
 'Open Sans':var('OpenSans-var.ttf'),
 'Lato':static({400:'Lato-Regular.ttf',700:'Lato-Bold.ttf'}),
}
FEAT=['lnum','tnum']
@functools.lru_cache(None)
def face(name,size,wght): return FACES[name](size,wght)

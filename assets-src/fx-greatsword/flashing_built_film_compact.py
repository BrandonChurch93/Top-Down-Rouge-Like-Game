# crops the film's finished pictures in place to the film's own cut about him (lossless), for the disk; stops when the queue is done and all are cut
import os, time, glob
from PIL import Image
BOX = {'wide': (640, 215, 1280, 935), 'phoneUpright': (263, 1530, 903, 2250)}
os.chdir('/home/user/workspace/dusk-knight')
while True:
    done = os.path.exists('/tmp/gs/fbf/queue.done')
    left = 0
    for d in glob.glob('out/work/fbf_*_*/reachfilm-*-*/'):
        w = d.split('reachfilm-')[1].split('-')[0]
        for f in sorted(glob.glob(d + '*.png')):
            if time.time() - os.path.getmtime(f) < 8: left += 1; continue
            im = Image.open(f)
            if im.size == (640, 720): continue
            im.convert('RGB').crop(BOX[w]).save(f + '.tmp', 'PNG'); os.replace(f + '.tmp', f)
    if done and left == 0: break
    time.sleep(3)
open('/tmp/gs/fbf/compact.done', 'w').write('done')

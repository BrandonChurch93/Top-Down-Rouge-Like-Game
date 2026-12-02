# Trial, no render: NOT NOW at `second`'s full word (28, 28, 30, 45) where the plate is not on the sideways rail.
import sys; sys.path.insert(0, '.'); sys.path.insert(0, '/tmp/evl')
import screens.evolve_fuse_choice as C
from dk import widgets as w
_orig = C._not_now_w
def _full(S):
    f = max(S.main_min_w, w.button_w(S, C.K('run.chest.not_now'), 'second', i=0))
    return f if S.name in ('ipad', 'computer') else _orig(S)
C._not_now_w = _full
sys.argv = ['count24.py', 'ipad:1,computer:1,ipad:1.25,computer:1.25,ipad:1.5,computer:1.5', '10']
exec(open('/tmp/evl/count24.py').read())

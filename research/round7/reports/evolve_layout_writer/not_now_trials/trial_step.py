# Trial, no render: NOT NOW at step i of `second`'s ladder per shape. argv: upright step, sideways step.
import sys; sys.path.insert(0, '.'); sys.path.insert(0, '/tmp/evl')
import screens.evolve_fuse_choice as C
from dk import widgets as w
STEP = {'upright_phone': int(sys.argv[1]), 'sideways_phone': int(sys.argv[2]), 'ipad': 0, 'computer': 0}
def _w(S): return max(S.main_min_w, w.button_w(S, C.K('run.chest.not_now'), 'second', i=STEP[S.name]))
C._not_now_w = _w
sys.argv = ['count24.py', 'upright_phone:1,sideways_phone:1,upright_phone:1.25,sideways_phone:1.25,upright_phone:1.5,sideways_phone:1.5', '10']
exec(open('/tmp/evl/count24.py').read())

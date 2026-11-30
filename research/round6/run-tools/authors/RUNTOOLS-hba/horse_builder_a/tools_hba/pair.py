import sys, subprocess
from PIL import Image
a, b, out = sys.argv[1:4]; sc = sys.argv[4] if len(sys.argv) > 4 else '0.5'
for p, o in ((a, 'tmp/_pa.png'), (b, 'tmp/_pb.png')): subprocess.run(['python3', 'code/grid.py', p, o, '0', '0', '1672', '941', '50', sc], check=True)
A, B = Image.open('tmp/_pa.png'), Image.open('tmp/_pb.png'); s = Image.new('RGB', (A.width, A.height * 2 + 6), 'red'); s.paste(A, (0, 0)); s.paste(B, (0, A.height + 6)); s.save(out)

from six_common import *
R = rigs(['MO15-1', 'MO16-1', 'MO1-1', 'MO4-1'])
for c, (rgb, a) in R.items():
    print(c, 'size', a.shape[::-1]); grid_picture(rgb, a).save(f'grid_{c}.png')
# plate boxes: find the drawn rectangles on the reference chat's plate
p = np.array(Image.open('/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 MO16-1_plate1 - Clean - 1475x660.webp').convert('RGB')).astype(int)
left = p[40:505, 40:690]
ys, xs = np.where(np.abs(left - left[2, 2]).sum(2) > 40); print('plate left rig bbox h', ys.max() - ys.min() + 1, 'w', xs.max() - xs.min() + 1, '-> scale', (ys.max() - ys.min() + 1) / 91)

# survey85.py: PAB85 job 1, read-only walk (lstat only) of /home/user (not game/, not .git, not key/blind folders, no seat/score/
# root_only/root_view path) and /tmp (not asi_exec-*, pulse-*, dot-names). Writes .survey85.xz (one line a file) with mode 'x'.
import os, lzma, json, re, time
BAD = re.compile(r'seat|score|root_only|root_view|ROOT-ONLY', re.I)
SKIPD = {'.git', 'key', 'keys', 'blind'}
out = lzma.open('.survey85.xz', 'xt'); n = 0
def walk(top, tmp=False):
    global n
    for r, ds, fs in os.walk(top):
        if r == '/home/user/workspace':
            ds[:] = [d for d in ds if d != 'game']
        if tmp and r == '/tmp':
            ds[:] = [d for d in ds if not (d.startswith('asi_exec-') or d.startswith('pulse-') or d.startswith('.'))]
            fs = [f for f in fs if not f.startswith('.')]
        ds[:] = [d for d in ds if d not in SKIPD and not BAD.search(d)]
        for f in fs:
            if BAD.search(f): continue
            p = os.path.join(r, f)
            try: st = os.lstat(p)
            except OSError: continue
            if not os.path.isfile(p) or os.path.islink(p): continue
            out.write(json.dumps([p, st.st_size, st.st_blocks * 512, st.st_nlink, st.st_ino, int(st.st_mtime)]) + '\n'); n += 1
t = time.time(); walk('/home/user'); walk('/tmp', True); out.close(); print(n, 'files', round(time.time() - t), 's')

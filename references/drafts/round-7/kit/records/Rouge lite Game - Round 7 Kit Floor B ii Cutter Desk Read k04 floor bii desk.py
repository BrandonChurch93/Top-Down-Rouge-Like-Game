"""K04 t1 and B ii through unchanged r4 and r5, without exporting any art."""
from pathlib import Path
import subprocess
import sys

import cv2 as cv

from cutter_r5_support import R, digest, load, locked, pixels, r4, write
import kitcut7_r5 as r5


OLD=R/'kitcut7_rev4/pilot/K04_t1/parts.json'
RAW=R/'tmp/kit_pilot_knight_a/handovers/K04_t1/K04_t1'


def logic_row(r):
    """Timing is not part of the numeric or OCR verdict comparison."""
    if r['check']!='6 Reading: OCR':
        return r
    details={k:v for k,v in r['details'].items() if k not in ('elapsed_s','probe_seconds')}
    return dict(r,details=details)


def run(mod,src,order,limits):
    sha=digest(src)
    a=pixels(src)
    s,items=mod.run(a,order,'K04',src.name,1,None,limits,do_ocr=True,filehash=sha)
    p,=items
    assert p['piece']=='floor.iron' and p['source_sha256']==sha
    return dict(summary=s,parts=items)


def eq_rows(a,b):
    v=lambda d:d['summary']['checks']+d['parts'][0]['checks']
    return [logic_row(r) for r in v(a)]==[logic_row(r) for r in v(b)]


def main(bii,out):
    cv.setNumThreads(1)
    order,limits=locked()
    pilot=load(OLD)
    base,=RAW.glob('*Raw - *.png')
    assert digest(base)==pilot['parts'][0]['source_sha256']=='d7efd9a9d47e23f010905f1a8b4e4607824e33decd61b51f87f3838a8509de6c'
    assert digest(bii)=='87acb504a2d1e555d076a8b01d308407a93e30b3c2c33bd2db50a19896855d72'
    runs={k:{m:run(mod,p,order,limits) for m,mod in [('frozen_r4',r4),('revision_5',r5)]}
          for k,p in [('B ii',bii),('K04 take 1',base)]}
    out.mkdir(exist_ok=True,parents=True)
    write(out/'Floor Readings.json',dict(
          tesseract=subprocess.check_output(['tesseract','--version'],text=True).splitlines()[0],
          frozen_manifest=r4.freeze_manifest(),
          pilot=pilot, runs=runs,
          versions_equivalent={k:eq_rows(v['frozen_r4'],v['revision_5']) for k,v in runs.items()},
          pilot_matches_current_frozen=eq_rows(pilot,runs['K04 take 1']['frozen_r4'])))


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))

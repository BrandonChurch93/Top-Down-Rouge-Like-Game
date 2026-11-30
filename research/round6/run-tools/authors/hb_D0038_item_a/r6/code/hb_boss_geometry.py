"""Reproduce the hand-annotated geometry checks on unmodified boss WebPs.

Coordinates are source pixels, not screen pixels. String centerline candidates
are alpha-weighted per-row centroids in narrow manually anchored corridors in
open space. The fitting deliberately covers both portions on either side of the
fingers. Image scale is relative because these are cut-outs without a ruler.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

ANNOTATIONS = {
    'EN106-1_t1': {'string_corridors': [[740, 118, 718, 492], [718, 552, 739, 985]], 'search_halfwidth': 6},
    'EN106-2_t1': {'wing_left': [12, 168], 'wing_right': [1529, 365], 'core_a': [911, 205], 'core_b': [550, 931],
                    'note': 'Wing span = horizontal extent across outermost flight feathers; core = lasting longitudinal owl axis from left horn tip to longest tail feather, not log or wings.'},
    'EN108-1_t1': {'wing_left': [6, 225], 'wing_right': [1527, 251], 'core_a': [319, 612], 'core_b': [1085, 364],
                    'note': 'Wing span = horizontal extent of tattered wings; painted core = diagonal abdomen to head, includes the sac, excludes legs, crown, proboscis and carried peat. Bare thorax would be shorter.'},
    'EN109-1_t1': {'boot_baseline_y': 1227, 'helm_tip_y': 250, 'hook_tip_y': 7,
                    'note': 'Crown is the top of the iron helmet, boots baseline is the lowest visible boot sole, pole height is the crest of the curve above that same baseline.'},
    'EN106-1_t2': {'string_corridors': [[842, 101, 714, 410], [722, 530, 835, 849]], 'search_halfwidth': 8,
                    'note': 'Visible string runs on either side of the arm/chest; the obscured middle is excluded rather than inferred. They still do not share one straight line touching the fingers.'},
    'EN106-2_t2': {'wing_left': [18,679], 'wing_right': [1286,20], 'core_a': [1142,247], 'core_b': [463,951], 'span_axis':'tip-to-tip',
                    'note': 'Banked pose: project the full reach along the line joining the two far feather tips. Core runs from the bare left horn tip to last tail flight feather, excludes log and wings.'},
    'EN108-1_t2': {'wing_left': [197,21], 'wing_right': [177,204], 'core_a': [177,654], 'core_b': [1094,382], 'span_axis':'tip-to-tip',
                    'note': 'Both wings are swept left in this take; the two projected tips do not establish a physical wingspan for the folded pose. Do not read the illustrative ratio as a plausible body size. Core includes abdomen sac and head, excludes proboscis, legs and peat.'},
    'EN109-1_t2': {'boot_baseline_y': 1213, 'helm_tip_y': 262, 'hook_tip_y': 7,
                    'note': 'Crown is the top of the iron helmet, boot baseline is the lowest visible boot sole, pole height is the crest of the curve above that same baseline.'},
}

def measure(path):
    a = ANNOTATIONS[Path(path).stem]
    alpha = np.asarray(Image.open(path).convert('RGBA'))[:,:,3]
    if 'string_corridors' in a:
        points, totals = [], []
        for (x0,y0,x1,y1) in a['string_corridors']:
            before = len(points)
            for y in range(y0,y1+1):
                x = round(x0 + (x1-x0)*(y-y0)/(y1-y0))
                d = a['search_halfwidth']
                xs = np.arange(x-d,x+d+1)
                weights = np.where(alpha[y,xs] > 40, alpha[y,xs], 0)
                if weights.sum():
                    points.append([np.average(xs,weights=weights), y])
            totals.append([len(points)-before,y1-y0+1])
        sample = np.asarray(points)
        offset = sample - sample.mean(axis=0)
        _, _, basis = np.linalg.svd(offset,full_matrices=False)
        errors = np.abs(offset @ basis[1])
        return dict(annotations=a, rows_used=totals, xy_at_worst=sample[np.argmax(errors)].round(2).tolist(), max_perp_px=round(errors.max(),3))
    if 'wing_left' in a:
        span = (float(np.linalg.norm(np.subtract(a['wing_right'],a['wing_left']))) if a.get('span_axis')=='tip-to-tip'
                else a['wing_right'][0]-a['wing_left'][0])
        core = float(np.linalg.norm(np.subtract(a['core_a'],a['core_b'])))
        scale = span / 2.4
        return dict(annotations=a, nominal_span_L=2.4, span_px=round(span,2), core_px=round(core,2), px_per_L=round(scale,2), core_L=round(core/scale,3))
    boot, helm, hook = (a[k] for k in ('boot_baseline_y','helm_tip_y','hook_tip_y'))
    scale = (boot-helm)/1.7
    return dict(annotations=a, nominal_body_L=1.7, body_px=boot-helm, hook_px=boot-hook, px_per_L=round(scale,2), hook_L=round((boot-hook)/scale,3))

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('clean')
    print(json.dumps(measure(p.parse_args().clean),indent=2))

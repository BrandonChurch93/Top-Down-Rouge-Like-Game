#!/usr/bin/env python3
"""Place a lay6 rev2 shape on measured ground; rotate, project, then paint."""
import argparse
import json
import math
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
import lay6 as lay


def make_parser(*, plate=False):
    p = argparse.ArgumentParser(description=__doc__)
    if plate:
        p.add_argument("--floor")
        p.add_argument("--size", default="1100x619")
        p.add_argument("--plate-color", default=lay.NEUTRAL_PLATE)
    else:
        p.add_argument("image")
    lay._add_common_flags(p)
    p.add_argument("--squash", type=float, default=1.0, help="Projected Y / ground Y, in screen axes.")
    p.add_argument("--heading", type=float, default=0.0, help="Ground heading, degrees clockwise from screen-right.")
    p.add_argument("--mask-out", help="Optional destination for the projected mask used by lay6 measure.")
    return p


def edges(args):
    scale = args.scale / lay.PPL_DEFAULT
    d = max(1, round(lay.DARK_PX_DEFAULT * scale)) if args.dark_px is None else args.dark_px
    p = max(1, round(lay.LIGHT_PX_DEFAULT * scale)) if args.light_px is None else args.light_px
    return d, p


def palette(args):
    if args.palette != "auto":
        return args.palette
    if args.mark:
        fx = lay.R6_TO_FX.get(args.mark, args.mark)
        return "default" if fx.startswith(("FX6", "FX8")) or fx.endswith("attack entry") else "neutral"
    return "neutral" if args.shape in {
        "broken-circle", "root-circle", "arena-ring", "arena-wall", "entry-dashes",
        "sand-brackets", "aura-pennant", "reset-brackets", "edge-marker-wing", "edge-marker-helm",
    } else "default"


def _mask_shape(args, w, h, cx, cy, light):
    shape = lay.Shapes(w, h, cx, cy, ppl=args.scale, light_px=light)
    with Image.open(args.mask) as im:
        alpha = im.getchannel("A") if im.mode == "RGBA" else im.convert("L")
        if alpha.size != (w, h):
            raise ValueError(f"Mask shape {alpha.size} != image shape {(w, h)}")
        shape.mask = alpha.point(lambda v: 255 if v > 127 else 0)
    return shape


def ground_layers(args, size):
    w, h = size
    if not (math.isfinite(args.squash) and args.squash > 0 and
            math.isfinite(args.heading) and math.isfinite(args.scale) and args.scale > 0):
        raise ValueError("Scale and squash must be positive finite values; heading must be finite.")
    cx, cy = (w // 2, h // 2) if args.center is None else tuple(map(int, args.center.split(",")))
    light = edges(args)[1]
    if args.squash == 1 and args.heading % 360 == 0:
        s = _mask_shape(args, w, h, cx, cy, light) if args.mask else lay.build_shape_from_args(args, w, h, cx, cy)
        return s, (cx, cy), None
    angle = math.radians(args.heading)
    ca, sa = math.cos(angle), math.sin(angle)
    sx, sy = ca, sa / args.squash
    tx, ty = -sa, ca / args.squash
    if args.mask:
        start = _mask_shape(args, w, h, cx, cy, light)
        ox, oy = cx, cy
    else:
        # Render the approved geometry unprojected in a tile that covers the
        # inverse image of the full viewport, including off-canvas anchors.
        quad = [(x - cx, y - cy) for x in (0, w) for y in (0, h)]
        ox = math.ceil(max(abs(sx*x+sy*y) for x,y in quad)) + 3
        oy = math.ceil(max(abs(tx*x+ty*y) for x,y in quad)) + 3
        start = lay.build_shape_from_args(args, 2*ox+1, 2*oy+1, ox, oy)
    coeff = (sx, sy, ox-sx*cx-sy*cy, tx, ty, oy-tx*cx-ty*cy)
    project = lambda im: im.transform((w,h), Image.Transform.AFFINE, coeff, Image.Resampling.NEAREST)
    end = lay.Shapes(w, h, cx, cy, ppl=args.scale, light_px=light)
    end.mask,end.tick,end.decor = (project(im) for im in (start.mask,start.tick,start.decor))
    end.material = start.material
    backing = None
    if start.back:
        buf = Image.new("L",start.mask.size)
        ImageDraw.Draw(buf).rectangle(start.back,fill=255)
        backing = np.asarray(project(buf)) > 127
    return end, (cx,cy), backing


def measure_geometry(mask, anchor, scale, squash, heading):
    ys,xs = np.nonzero(mask)
    if not len(xs): return {"bounds_L": None, "span_L": None, "touches_frame": False}
    a = math.radians(heading)
    ca,sa = math.cos(a),math.sin(a)
    x,y = (xs-anchor[0])/scale, (ys-anchor[1])/(scale*squash)
    u,v = x*ca+y*sa, -x*sa+y*ca
    under = bool(xs.min() == 0 or ys.min() == 0 or xs.max() == mask.shape[1]-1 or ys.max() == mask.shape[0]-1)
    return {"bounds_L": [[float(u.min()),float(u.max())],[float(v.min()),float(v.max())]],
            "span_L": [float(np.ptp(u)),float(np.ptp(v))], "touches_frame": under}


def paint_ground(base,args,layers=None):
    h,w = base.shape[:2]
    s, anchor, backing = ground_layers(args,(w,h)) if layers is None else layers
    dark,light = edges(args)
    pal = palette(args)
    is_danger = pal != "neutral"
    work = base
    if backing is not None:
        work=base.copy()
        work[backing]=lay.rgb(lay.HUD_BACKING)
    out, before, mask, outer, pale, spill, dt = lay.render_mark_on_base(
        work,s,pal,args.progress,dark,light,material=args.material,
        opaque_core=args.opaque_core or (backing is not None and is_danger),
        apply_hud_face=not args.no_hud_face)
    if backing is not None and not is_danger and not args.no_hud_face:
        out[mask & (dt > 1)]=lay.rgb(lay.PALETTES["neutral"][1])
    score=lay.contrast(out,before,outer,pale,np.s_[:,:],spill,max_dist=lay.paired_reach(dark,light))
    g=measure_geometry(mask,anchor,args.scale,args.squash,args.angle+args.heading)
    width=args.width
    projected=None
    if width is not None and args.shape in {"lane","bolt","released-shot","curved-bolt","fissure","box"}:
        a=math.radians(args.heading+args.angle)
        projected=args.scale*width*args.squash/math.hypot(math.cos(a),args.squash*math.sin(a))
    report={"size":[w,h],"scale":args.scale,"dark_px":dark,"light_px":light,"palette":pal,
            "mask_px":int(mask.sum()),"outer_px":int(outer.sum()),"pale_px":int(pale.sum()),"overflow":spill,
            "contrast":score,"center_px":anchor,"heading_deg":args.heading,"squash":args.squash,
            "ground":g,"projected_nominal_width_px":projected,
            "flags":["narrow-mark-edge"] if projected is not None and projected<15 else [],
            "projection":f"mark projected onto the strip's ground: px per L {args.scale:g}, squash {args.squash:g}"}
    return out, mask, report


def write(args,plate=False):
    if plate and not args.floor:
        w,h = map(int,args.size.lower().split("x"))
        base=np.full((h,w,3),lay.rgb(args.plate_color),np.uint8)
    else:
        base=np.asarray(Image.open(args.floor if plate else args.image).convert("RGB"))
    if args.mask_only:
        im=ground_layers(args,base.shape[1::-1])[0].mask
        im.save(args.out)
        if args.json: print(json.dumps({"out":args.out,"mask_px":int((np.asarray(im)>127).sum())}))
        return 0
    out,mask,report=paint_ground(base,args)
    Image.fromarray(out).save(args.out)
    if args.mask_out: Image.fromarray(mask.astype(np.uint8)*255).save(args.mask_out)
    if args.json: print(json.dumps({"out":args.out,**report},indent=2))
    else:
        c=report["contrast"]
        print(f"Wrote {args.out}; {report['projection']}; p10 {c['p10_color']:.3f}/{c['p10_grey']:.3f}; "
              f"paired={c['paired']:.4f}; overflow={report['overflow']}")
    return 0


def selftest():
    with tempfile.TemporaryDirectory() as directory:
        p=Path(directory)
        src=p/"floor.png"
        ys,xs=np.indices((240,320))
        Image.fromarray(np.dstack([100+xs%61,75+ys%93,85+(xs+ys)%72]).astype(np.uint8)).save(src)
        shared=["--scale","55","--center","145,112"]
        cases=[["--shape","lane","--length","3.4","--width","1.2","--motion","chevrons"],
               ["--shape","cone","--radius","1.4","--fan","92","--motion","crescent","--angle","20"],
               ["--mark","FX12-4","--stage","1"],["--mark","FX13-2"],["--mark","FX15-2"],
               ["--shape","arena-ring"]]
        for case in cases:
            a,b=p/"lay.png",p/"ground.png"
            argv=[str(src),*shared,*case]
            lay.main(["lay",*argv,"--out",str(a),"--json"])
            write(make_parser().parse_args([*argv,"--out",str(b),"--squash","1","--heading","0","--json"]))
            assert np.array_equal(np.asarray(Image.open(a)),np.asarray(Image.open(b))),case
        # Rotated and flattened shapes: width is in plan L; each movement
        # sample has exactly the same hurt footprint, and all paint is inside.
        base=np.asarray(Image.open(src))
        other=["--shape","lane","--length","2","--width","1","--motion","sweep","--heading","35","--squash",".58"]
        old=None
        for phase in (0,.5,1):
            a=make_parser().parse_args([str(src),*shared,*other,"--progress",str(phase),"--out",str(b)])
            _,m,v=paint_ground(base,a)
            assert max(abs(k-q) for k,q in zip(v["ground"]["span_L"],(2,1))) < .06,v
            assert v["overflow"]==0 and (old is None or np.array_equal(old,m)),v
            old=m.copy()
    print(f"PASS ground6/lay6 identity {len(cases)}/{len(cases)} cases, 0 pixels differing; projected fixed footprint 3/3, zero overflow.")
    return 0


def main(argv=None):
    argv=list(sys.argv[1:] if argv is None else argv)
    if not argv or argv[0] in {"-h","--help"}:
        print("ground6.py lay | plate | measure | selftest; use ground6.py lay --help for flags.")
        return 0
    mode=argv.pop(0)
    if mode=="selftest": return selftest()
    if mode=="measure": return lay.main([mode,*argv])
    if mode not in {"lay","plate"}: raise SystemExit("Expected lay, plate, measure or selftest")
    return write(make_parser(plate=mode=="plate").parse_args(argv),plate=mode=="plate")


if __name__=="__main__":
    raise SystemExit(main())

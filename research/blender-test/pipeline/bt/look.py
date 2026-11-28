"""Painted look for the Blender knight test (owner: look developer A).

API (fixed): PALETTE, OVERRIDE, mat(role), setup_render(scene, samples), post(png_path).

How the look is made
  * Surface, applied once: every role is an Emission shader (no lamps, no bounces). Tone bands come from the fixed world
    light common.LIGHT_DIR dotted with the surface normal, pushed through a CONSTANT colour ramp (deep / shade / mid / lit)
    plus a hard specular band (steel, gold, ice). Band edges are wobbled by noise evaluated on the mesh's REST position
    (attribute 'bt_rest', written once by setup_render), so the brush breakup is glued to the surface and never swims.
  * Ink, applied once per frame by a fixed filter: Cycles also writes normal / depth / object-index passes next to each frame
    (<out>/passes/). tools/post.py (system python3, Pillow + numpy) draws anti-aliased ink lines from those passes:
    thick round the silhouette, medium between parts, thin on folds and creases, a little heavier on the shadow side.
  * Colours: OVERRIDE[role] = (lit_hex, shade_hex) is the one-line colour edit; every other tone is derived from those two.

Render:  bash tools/bl.sh tools/preview.py -- ... --out out/x      Ink:  python3 tools/post.py out/x
"""
import os, math, colorsys
try:
    import bpy
    from mathutils import Vector
except ImportError:          # imported by tools/post.py under system python
    bpy = None
from . import common

HERE = os.path.dirname(os.path.abspath(__file__))
TEX_DIR = os.path.join(HERE, 'tex')

def _lin(c):
    return tuple(((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for v in c)
def _L(c):
    return (*_lin(c), 1.0)
def _hex(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))

# role: (lit colour, shade colour) in sRGB hex, sampled from the painted ACE knight
PALETTE = {
    # values set from colour clusters measured on refs/knight_0..5.png at game size (tools/palette_stats.py)
    'steel':        ('#b2aca2', '#424754'),
    'steel_dark':   ('#8e8a84', '#3a3a40'),
    'gold':         ('#f2ae2a', '#7a4410'),
    'cloak':        ('#b82a1c', '#560812'),   # crimson cloak outer; UV 0..1 = emblem panel (see CONTRACT)
    'cloak_lining': ('#86121a', '#36050c'),
    'plume':        ('#de2a1c', '#740c12'),
    'caparison':    ('#b02818', '#520a14'),   # horse cloth; UV 0..1 = emblem panel
    'trim':         ('#f2ae2a', '#7a4410'),   # gold cloth trim
    'horse_coat':   ('#7a3a20', '#2a1208'),
    'horse_dark':   ('#2a1610', '#0c0604'),   # mane, tail, lower legs
    'hoof':         ('#4a3a30', '#181210'),
    'horse_white':  ('#e4dccc', '#867c6c'),   # blaze / socks if used
    'eye':          ('#140a08', '#000000'),
    'leather':      ('#64361a', '#28120a'),
    'lance_shaft':  ('#a81c1c', '#4a080e'),
    'lance_tip':    ('#f4c44a', '#94581a'),
    'iron':         ('#7a7e86', '#30333a'),   # mutation: iron face plate
    'ice':          ('#c4ecff', '#4a8ad0'),   # mutation: ice crystal crown
    'ink':          ('#1a0a08', '#1a0a08'),
}
OVERRIDE = {}   # role -> (lit, shade) hex; the "second edit" changes colours here

# Per-role style. th = ramp thresholds on the tone value (deep|shade, shade|mid, mid|lit); spec = threshold on
# dot(reflected view, light) for a hard glint band (None = none); hi_th = threshold for a highlight band on non-spec roles.
# Derived tones: mid = mix(lit, shade, mid_t) nudged toward hue mid_hue; deep = shade * deep_mul nudged toward hue_deep;
# hi = lit lifted in value by hi_val (keeps hue) and mixed toward warm white by hi.
_BASE = dict(th=(-0.30, 0.05, 0.38), hi=0.0, hi_val=0.0, hi_th=0.72, spec=None, spec_col=None, wob=0.22, streak=0.10,
             rim=0.35, rim_pow=3.0, deep_mul=0.60, hue_deep=0.0, mid_t=0.48, mid_hue=None, mid_sat=1.08, flat=False,
             scale=7.0, emblem=False, chrome=0.0, fold=0.0, fold_axis=(0.25, 1.0, 1.0), fold_scale=3.0, ridge=0.0,
             gain=1.0, bias=0.0, refl_mix=0.0, grain=0.25,
             mottle=0.10, mottle_scale=18.0,
             # brush hatching in rest space: iso-band strokes of a noise stretched along hatch_axis (legs: hatch_axis_low
             # below z = hatch_z), broken up by a mask; dark strokes in shade/mid, light strokes in the lit band
             hatch=None, hatch_axis=(0.1, 1.0, 1.0), hatch_axis_low=None, hatch_z=0.0, hatch_w=0.035, hatch_dark=0.7,
             hatch_light=0.8, hatch_dark_max=0, hatch_density=0.5, hatch_lt=None,
             sheen=None, sheen_th=0.66, sheen_lam=0.0, dpatch=None, dpatch_th=0.36,
             fleck=None, fleck_th=0.70, fleck_lam=0.0)
_CLOTH = dict(th=(-0.05, 0.28, 0.62), wob=0.22, streak=0.12, deep_mul=0.62, hue_deep=0.97, mid_t=0.50, mid_sat=1.1,
              gain=0.7, bias=-0.05, rim=0.3, scale=5.0)
STYLE = {
    'steel':       dict(th=(-0.22, 0.08, 0.40), spec=0.76, spec_col='#f4f3ee', wob=0.14, streak=0.05, rim=0.6, rim_pow=2.0,
                        refl_mix=0.5, deep_mul=0.62, hue_deep=0.63, mid_t=0.62, mid_hue=0.60, mid_sat=1.9, chrome=0.55,
                        scale=9.0, mottle=0.07, fleck=60.0, fleck_th=0.69, fleck_lam=0.0, hatch=14.0, hatch_axis=(0.35, 1.0, 1.0), hatch_w=0.025, hatch_dark=0.45,
                        hatch_light=0.9, hatch_density=0.35),
    'steel_dark':  dict(th=(-0.15, 0.22, 0.58), spec=0.84, spec_col='#e6e4dc', wob=0.14, streak=0.05, rim=0.6, rim_pow=2.0,
                        refl_mix=0.5, deep_mul=0.72, hue_deep=0.63, mid_t=0.6, mid_hue=0.60, mid_sat=1.6, chrome=0.4,
                        scale=9.0),
    'iron':        dict(th=(-0.15, 0.22, 0.58), spec=0.88, spec_col='#c8ccd4', wob=0.20, streak=0.10, rim=0.5,
                        refl_mix=0.4, deep_mul=0.6, hue_deep=0.60, chrome=0.3, scale=11.0),
    'gold':        dict(th=(-0.38, -0.05, 0.28), mid_sat=1.15, spec=0.74, spec_col='#fcd650', wob=0.15, streak=0.04, rim=0.3,
                        deep_mul=0.62, hue_deep=0.06, chrome=0.3, refl_mix=0.3),
    'trim':        dict(th=(-0.15, 0.22, 0.52), mid_sat=1.15, spec=0.78, spec_col='#fcd650', wob=0.15, streak=0.04, rim=0.3,
                        deep_mul=0.62, hue_deep=0.06),
    'lance_tip':   dict(th=(-0.30, 0.00, 0.30), spec=0.70, spec_col='#fff0b0', deep_mul=0.6, hue_deep=0.06, chrome=0.3),
    'cloak':       dict(_CLOTH, emblem=True, fold=0.85, fold_axis=(0.10, 1.0, 1.0), fold_scale=3.2, ridge=1.0, hi_val=0.08, hi_th=0.64,
                        hatch=7.0, hatch_axis=(0.06, 1.0, 1.0), hatch_dark_max=2),
    'caparison':   dict(_CLOTH, emblem=True, fold=0.75, fold_axis=(1.0, 1.0, 0.12), fold_scale=3.8, ridge=1.0, hi_val=0.08, hi_th=0.64,
                        hatch=8.0, hatch_axis=(1.0, 1.0, 0.07), hatch_dark_max=2),
    'cloak_lining': dict(_CLOTH, fold=0.8, fold_axis=(0.10, 1.0, 1.0), fold_scale=3.2, hatch=7.0, hatch_axis=(0.06, 1.0, 1.0),
                        hatch_dark_max=2),
    'plume':       dict(_CLOTH, scale=10.0, wob=0.30, streak=0.2, fold=0.6, fold_axis=(0.2, 1.0, 1.0), fold_scale=9.0,
                        ridge=1.0, hi_val=0.15, gain=0.8, bias=0.05,
                        hatch=12.0, hatch_axis=(0.2, 1.0, 1.0), hatch_dark_max=2),
    'horse_coat':  dict(th=(-0.18, 0.26, 0.64), wob=0.26, streak=0.14, deep_mul=0.78, hue_deep=0.02, scale=6.0,
                        hi_val=0.30, hi_th=0.72, rim=0.3, mid_t=0.45, mid_sat=1.15, mottle=0.13,
                        sheen=2.6, sheen_th=0.67, sheen_lam=0.10, dpatch=3.4, dpatch_th=0.36,
                        hatch=8.0, hatch_axis=(0.12, 1.0, 1.0), hatch_axis_low=(1.0, 1.0, 0.10), hatch_z=0.95,
                        hatch_w=0.05, hatch_light=1.0, hatch_lt=0.25, hatch_density=0.65),
    'horse_dark':  dict(th=(-0.25, 0.08, 0.45), wob=0.30, streak=0.20, deep_mul=0.7, scale=9.0, hi_val=0.5, hi_th=0.68,
                        fold=0.35, fold_axis=(0.3, 1.0, 0.6), fold_scale=10.0,
                        hatch=10.0, hatch_axis=(0.2, 1.0, 0.5), hatch_axis_low=(1.0, 1.0, 0.10), hatch_z=0.95),
    'hoof':        dict(spec=0.85, spec_col='#8a7a6a'),
    'leather':     dict(wob=0.25, streak=0.12, hi_val=0.4),
    'lance_shaft': dict(th=(-0.30, 0.00, 0.35), spec=0.80, spec_col='#e86a5a', streak=0.04, deep_mul=0.6),
    'eye':         dict(spec=0.70, spec_col='#d0c8c0', wob=0.0, streak=0.0, rim=0.0, grain=0.0, mottle=0.0),
    'horse_white': dict(hi=0.1),
    'ice':         dict(th=(-0.20, 0.15, 0.45), spec=0.62, spec_col='#ffffff', wob=0.06, streak=0.0, rim=-0.35,
                        deep_mul=0.62, hue_deep=0.61, flat=True, scale=4.0, mottle=0.04),
    'ink':         dict(wob=0.0, streak=0.0, rim=0.0, grain=0.0, mottle=0.0),
}

def _style(role):
    s = dict(_BASE); s.update(STYLE.get(role, {})); return s

def _hsv_adj(c, sat=1.0, val=1.0, hue_to=None, hue_amt=0.0):
    h, s, v = colorsys.rgb_to_hsv(*c)
    if hue_to is not None and hue_amt:
        d = ((hue_to - h + 0.5) % 1.0) - 0.5; h = (h + d * hue_amt) % 1.0
    return colorsys.hsv_to_rgb(h, min(1.0, s * sat), min(1.0, v * val))

def _mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))

def tones(role):
    """Five sRGB tones derived from the role's (lit, shade) pair: deep, shade, mid, lit, highlight."""
    lit_h, shade_h = OVERRIDE.get(role, PALETTE[role])
    st = _style(role)
    lit, shade = _hex(lit_h), _hex(shade_h)
    mid = _hsv_adj(_mix(lit, shade, st['mid_t']), sat=st['mid_sat'], hue_to=st['mid_hue'], hue_amt=0.6 if st['mid_hue'] is not None else 0)
    deep = _hsv_adj(shade, sat=1.1, val=st['deep_mul'], hue_to=st['hue_deep'] if st['hue_deep'] else None, hue_amt=0.25)
    hi = _hsv_adj(lit, sat=0.95, val=1.0 + st['hi_val']) if st['hi_val'] else lit
    if st['hi']: hi = _mix(hi, (1.0, 0.97, 0.88), st['hi'])
    return deep, shade, mid, lit, hi

# ----------------------------------------------------------------------------------------------------------- emblem
def emblem_path():
    """Gold sunburst drawn once with Pillow into bt/tex/emblem.png (R = gold fill, G = dark rim). Generated if missing."""
    p = os.path.join(TEX_DIR, 'emblem.png')
    if os.path.exists(p):
        return p
    os.makedirs(TEX_DIR, exist_ok=True)
    try:
        from PIL import Image, ImageDraw, ImageFilter
    except ImportError:
        return _emblem_blender(p)
    S = 1024; c = S / 2
    fill = Image.new('L', (S, S), 0); d = ImageDraw.Draw(fill)
    _sun_polys(lambda pts: d.polygon(pts, fill=255), lambda r: d.ellipse((c - r, c - r, c + r, c + r), fill=255), S)
    rim = fill.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MaxFilter(13))
    fill = fill.resize((512, 512), Image.LANCZOS); rim = rim.resize((512, 512), Image.LANCZOS)
    Image.merge('RGB', (fill, rim, Image.new('L', (512, 512), 0))).save(p)
    return p

def _sun_polys(poly, disc, S):
    """Eight-pointed gold star: 8 broad kite rays, 8 short rays between, a diamond beyond each long tip, round boss.
    Drawn bold and filling the square so it reads at 128 px game size."""
    c = S / 2.0
    def P(r, a):
        return (c + r * math.cos(a), c + r * math.sin(a))
    for k in range(8):
        a = 2 * math.pi * k / 8 - math.pi / 2
        poly([P(S * 0.06, a - 0.42), P(S * 0.19, a - 0.17), P(S * 0.42, a), P(S * 0.19, a + 0.17), P(S * 0.06, a + 0.42)])
        poly([P(S * 0.425, a), P(S * 0.455, a - 0.075), P(S * 0.488, a), P(S * 0.455, a + 0.075)])
        b = a + math.pi / 8
        poly([P(S * 0.06, b - 0.30), P(S * 0.14, b - 0.12), P(S * 0.30, b), P(S * 0.14, b + 0.12), P(S * 0.06, b + 0.30)])
    disc(S * 0.115)

def _emblem_blender(p):
    raise RuntimeError('emblem.png missing; run python3 tools/post.py --emblem once with Pillow installed')

# ------------------------------------------------------------------------------------------------------- materials
_cache = {}

def _n(nt, kind, **kw):
    nd = nt.nodes.new(kind)
    for k, v in kw.items():
        setattr(nd, k, v)
    return nd

def _vm(nt, op, a=None, b=None, c=None):
    nd = nt.nodes.new('ShaderNodeVectorMath'); nd.operation = op
    for i, x in enumerate((a, b, c)):
        if x is None: continue
        if isinstance(x, (tuple, list)): nd.inputs[i].default_value = x
        else: nt.links.new(x, nd.inputs[i])
    return nd

def _m(nt, op, a=None, b=None, c=None, clamp=False):
    nd = nt.nodes.new('ShaderNodeMath'); nd.operation = op; nd.use_clamp = clamp
    for i, x in enumerate((a, b, c)):
        if x is None: continue
        if isinstance(x, (int, float)): nd.inputs[i].default_value = x
        else: nt.links.new(x, nd.inputs[i])
    return nd.outputs[0]

def _mixc(nt, fac, a, b):
    nd = nt.nodes.new('ShaderNodeMix'); nd.data_type = 'RGBA'; nd.blend_type = 'MIX'
    for sock, x in ((nd.inputs[0], fac), (nd.inputs[6], a), (nd.inputs[7], b)):
        if isinstance(x, (tuple, list)): sock.default_value = tuple(x) + ((1.0,) if len(x) == 3 else ())
        elif isinstance(x, (int, float)): sock.default_value = x
        else: nt.links.new(x, sock)
    return nd.outputs[2]

def mat(role):
    if role in _cache and _cache[role].name in bpy.data.materials:
        return _cache[role]
    st = _style(role)
    deep, shade, mid, lit, hi = tones(role)
    ridge_k = None
    m = bpy.data.materials.new('L_' + role); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    out = _n(nt, 'ShaderNodeOutputMaterial'); em = _n(nt, 'ShaderNodeEmission')
    geo = _n(nt, 'ShaderNodeNewGeometry')
    rest = _n(nt, 'ShaderNodeAttribute', attribute_name='bt_rest', attribute_type='GEOMETRY')
    nrm = geo.outputs['True Normal' if st['flat'] else 'Normal']
    sc = st['scale']
    # surface-attached noise: blotchy wobble + stretched streaks ("brush marks")
    nz = _n(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = sc; nz.inputs['Detail'].default_value = 1.5
    nz.inputs['Roughness'].default_value = 0.6
    L(rest.outputs['Vector'], nz.inputs['Vector'])
    stv = _vm(nt, 'MULTIPLY', rest.outputs['Vector'], (1.0, 1.0, 7.0))
    sz = _n(nt, 'ShaderNodeTexNoise'); sz.inputs['Scale'].default_value = sc * 2.2; sz.inputs['Detail'].default_value = 2.0
    L(stv.outputs[0], sz.inputs['Vector'])
    # perturbed normal: N + wob * (noise - 0.5)
    nc = _vm(nt, 'SUBTRACT', nz.outputs['Color'], (0.5, 0.5, 0.5))
    nw = _vm(nt, 'MULTIPLY_ADD', nc.outputs[0], (st['wob'],) * 3, nrm)
    nn = _vm(nt, 'NORMALIZE', nw.outputs[0])
    ld = tuple(Vector(common.LIGHT_DIR).normalized())
    lam = _vm(nt, 'DOT_PRODUCT', nn.outputs[0], ld).outputs['Value']
    if st['gain'] != 1.0 or st['bias']:
        lam = _m(nt, 'MULTIPLY_ADD', lam, st['gain'], st['bias'])
    streak = _m(nt, 'MULTIPLY', _m(nt, 'SUBTRACT', sz.outputs['Fac'], 0.5), st['streak'] * 2.0)
    lam = _m(nt, 'ADD', lam, streak)
    if st['fold']:
        # cloth folds: noise stretched along the flow axis -> long dark fold shapes and light ridges
        fx = _vm(nt, 'MULTIPLY', rest.outputs['Vector'], st['fold_axis'])
        fz = _n(nt, 'ShaderNodeTexNoise'); fz.inputs['Scale'].default_value = st['fold_scale']
        fz.inputs['Detail'].default_value = 1.0; fz.inputs['Distortion'].default_value = 0.6
        L(fx.outputs[0], fz.inputs['Vector'])
        fr = _n(nt, 'ShaderNodeMapRange'); fr.inputs[1].default_value = 0.35; fr.inputs[2].default_value = 0.65
        fr.inputs[3].default_value = -1.0; fr.inputs[4].default_value = 1.0
        L(fz.outputs['Fac'], fr.inputs[0])
        lam = _m(nt, 'ADD', lam, _m(nt, 'MULTIPLY', fr.outputs[0], st['fold']))
        if st['ridge']:
            # thin light ridge strokes: a narrow iso-band of the same fold noise (so ridges sit between folds)
            band = _m(nt, 'LESS_THAN', _m(nt, 'ABSOLUTE', _m(nt, 'SUBTRACT', fz.outputs['Fac'], 0.58)), 0.010 * st['ridge'])
            ridge_k = band
    # rim: darken (or for ice, lighten) toward the silhouette, glued to the view so contours read as form
    if st['rim']:
        lw = _n(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5
        L(nrm, lw.inputs['Normal'])
        f3 = _m(nt, 'POWER', lw.outputs['Facing'], st['rim_pow'])
        lam = _m(nt, 'SUBTRACT', lam, _m(nt, 'MULTIPLY', f3, st['rim']))
    # reflection vector of the view ray about the normal (orthographic camera: constant view direction)
    refl = _vm(nt, 'REFLECT', geo.outputs['Incoming'], nn.outputs[0])   # reflect(I, N) = mirrored toward-camera vector
    refl_d = _vm(nt, 'SCALE', refl.outputs[0]); refl_d.inputs['Scale'].default_value = -1.0
    if st['refl_mix']:
        # polished metal: tone follows the mirrored light as much as the diffuse light
        rdl = _vm(nt, 'DOT_PRODUCT', refl_d.outputs[0], ld).outputs['Value']
        lam = _m(nt, 'ADD', _m(nt, 'MULTIPLY', lam, 1.0 - st['refl_mix']), _m(nt, 'MULTIPLY', rdl, st['refl_mix']))
    # chrome: polished metals also pick up a dark ground reflection band (reflected ray pointing down)
    if st['chrome']:
        rz = _vm(nt, 'DOT_PRODUCT', refl_d.outputs[0], (0.0, 0.0, -1.0)).outputs['Value']
        # reflected ray pointing at the ground -> darker band (the painted steel's dark lower reflections)
        lam = _m(nt, 'SUBTRACT', lam, _m(nt, 'MULTIPLY', _m(nt, 'GREATER_THAN', rz, 0.30), st['chrome'] * 0.6))
    ramp = _n(nt, 'ShaderNodeValToRGB'); cr = ramp.color_ramp; cr.interpolation = 'CONSTANT'
    cols = [deep, shade, mid, lit]; pos = [0.0] + [(t + 1.0) / 2.0 for t in st['th']]
    while len(cr.elements) < 4: cr.elements.new(0.5)
    for el, p, c in zip(cr.elements, pos, cols):
        el.position = p; el.color = _L(c)
    L(_m(nt, 'MULTIPLY_ADD', lam, 0.5, 0.5), ramp.inputs['Fac'])
    col = ramp.outputs['Color']
    # top highlight band for cloth/coat (very lit areas)
    if (st['hi'] or st['hi_val']) and st['spec'] is None:
        k = _m(nt, 'GREATER_THAN', lam, st['hi_th'])
        col = _mixc(nt, k, col, _L(hi))
    if ridge_k is not None:
        col = _mixc(nt, _m(nt, 'MULTIPLY', ridge_k, _m(nt, 'GREATER_THAN', lam, -0.15)), col, _L(hi))
    # brush hatching glued to the rest-space surface (does not swim): thin strokes along the form
    if st['hatch']:
        hv = _vm(nt, 'MULTIPLY', rest.outputs['Vector'], st['hatch_axis']).outputs[0]
        if st['hatch_axis_low'] is not None:
            rz = _n(nt, 'ShaderNodeSeparateXYZ'); L(rest.outputs['Vector'], rz.inputs[0])
            low = _m(nt, 'LESS_THAN', rz.outputs['Z'], st['hatch_z'])
            hv2 = _vm(nt, 'MULTIPLY', rest.outputs['Vector'], st['hatch_axis_low']).outputs[0]
            hmx = _n(nt, 'ShaderNodeMix'); hmx.data_type = 'VECTOR'; L(low, hmx.inputs[0])
            L(hv, hmx.inputs[4]); L(hv2, hmx.inputs[5]); hv = hmx.outputs[1]
        hz = _n(nt, 'ShaderNodeTexNoise'); hz.inputs['Scale'].default_value = st['hatch']; hz.inputs['Detail'].default_value = 1.0
        L(hv, hz.inputs['Vector'])
        mz = _n(nt, 'ShaderNodeTexNoise'); mz.inputs['Scale'].default_value = st['hatch'] * 1.7; mz.inputs['Detail'].default_value = 0.0
        L(rest.outputs['Vector'], mz.inputs['Vector'])
        mask = _m(nt, 'GREATER_THAN', mz.outputs['Fac'], 1.0 - st['hatch_density'])
        w = st['hatch_w']
        sd = _m(nt, 'MULTIPLY', _m(nt, 'LESS_THAN', _m(nt, 'ABSOLUTE', _m(nt, 'SUBTRACT', hz.outputs['Fac'], 0.50)), w), mask)
        sl = _m(nt, 'MULTIPLY', _m(nt, 'LESS_THAN', _m(nt, 'ABSOLUTE', _m(nt, 'SUBTRACT', hz.outputs['Fac'], 0.40)), w), mask)
        dmax = st['th'][1] if st['hatch_dark_max'] == 1 else (st['th'][2] if st['hatch_dark_max'] == 2 else st['th'][1])
        kd = _m(nt, 'MULTIPLY', sd, _m(nt, 'LESS_THAN', lam, dmax))
        kl = _m(nt, 'MULTIPLY', sl, _m(nt, 'GREATER_THAN', lam, st['th'][2] if st['hatch_lt'] is None else st['hatch_lt']))
        col = _mixc(nt, _m(nt, 'MULTIPLY', kd, st['hatch_dark']), col, _L(deep))
        col = _mixc(nt, _m(nt, 'MULTIPLY', kl, st['hatch_light']), col, _L(hi if st['hi_val'] else _hsv_adj(lit, sat=0.9, val=1.18)))
    # wide sheen patches / darker brush patches / small hard glints, all in rest space
    if st['sheen']:
        shz = _n(nt, 'ShaderNodeTexNoise'); shz.inputs['Scale'].default_value = st['sheen']; shz.inputs['Detail'].default_value = 1.0
        L(_vm(nt, 'MULTIPLY', rest.outputs['Vector'], (0.6, 1.0, 1.0)).outputs[0], shz.inputs['Vector'])
        ks = _m(nt, 'MULTIPLY', _m(nt, 'GREATER_THAN', shz.outputs['Fac'], st['sheen_th']), _m(nt, 'GREATER_THAN', lam, st['sheen_lam']))
        col = _mixc(nt, ks, col, _L(hi))
    if st['dpatch']:
        dpz = _n(nt, 'ShaderNodeTexNoise'); dpz.inputs['Scale'].default_value = st['dpatch']; dpz.inputs['Detail'].default_value = 1.0
        L(rest.outputs['Vector'], dpz.inputs['Vector'])
        kp = _m(nt, 'MULTIPLY', _m(nt, 'LESS_THAN', dpz.outputs['Fac'], st['dpatch_th']), _m(nt, 'LESS_THAN', lam, st['th'][2]))
        col = _mixc(nt, _m(nt, 'MULTIPLY', kp, 0.75), col, _L(deep))
    if st['fleck']:
        flz = _n(nt, 'ShaderNodeTexNoise'); flz.inputs['Scale'].default_value = st['fleck']; flz.inputs['Detail'].default_value = 0.0
        L(rest.outputs['Vector'], flz.inputs['Vector'])
        kf = _m(nt, 'MULTIPLY', _m(nt, 'GREATER_THAN', flz.outputs['Fac'], st['fleck_th']), _m(nt, 'GREATER_THAN', lam, st['fleck_lam']))
        col = _mixc(nt, kf, col, _L(_hex(st['spec_col']) if st['spec_col'] else hi))
    # emblem in the UV 0..1 square only (image uses CLIP extension; plus a small inset so stray UVs at 0/1 stay plain)
    if st['emblem']:
        uv = _n(nt, 'ShaderNodeUVMap', uv_map='UVMap')
        tex = _n(nt, 'ShaderNodeTexImage', extension='CLIP', interpolation='Linear')
        img = bpy.data.images.load(emblem_path(), check_existing=True); img.colorspace_settings.name = 'Non-Color'
        tex.image = img; L(uv.outputs['UV'], tex.inputs['Vector'])
        sep = _n(nt, 'ShaderNodeSeparateColor'); L(tex.outputs['Color'], sep.inputs['Color'])
        uxy = _n(nt, 'ShaderNodeSeparateXYZ'); L(uv.outputs['UV'], uxy.inputs[0])
        inside = 1.0
        for comp in ('X', 'Y'):
            c = uxy.outputs[comp]
            ins = _m(nt, 'MULTIPLY', _m(nt, 'GREATER_THAN', c, 0.01), _m(nt, 'LESS_THAN', c, 0.99))
            inside = ins if inside == 1.0 else _m(nt, 'MULTIPLY', inside, ins)
        em_r = _m(nt, 'MULTIPLY', sep.outputs['Red'], inside); em_g = _m(nt, 'MULTIPLY', sep.outputs['Green'], inside)
        g_shade, g_mid, g_lit = _hex('#b86e12'), _hex('#eca21e'), _hex('#ffcc38')   # emblem gold: brighter than metal
        gramp = _n(nt, 'ShaderNodeValToRGB'); gc = gramp.color_ramp; gc.interpolation = 'CONSTANT'
        gc.elements[0].position = 0.0; gc.elements[0].color = _L(g_shade)
        gc.elements[1].position = 0.30; gc.elements[1].color = _L(g_mid)
        e3 = gc.elements.new(0.50); e3.color = _L(g_lit)
        L(_m(nt, 'MULTIPLY_ADD', lam, 0.5, 0.5), gramp.inputs['Fac'])
        rimk = _m(nt, 'GREATER_THAN', em_g, 0.5)
        col = _mixc(nt, rimk, col, _L(_hex('#2c0a06')))
        col = _mixc(nt, _m(nt, 'GREATER_THAN', em_r, 0.5), col, gramp.outputs['Color'])
    # hard specular band (steel, gold, ice, eye): reflect . light above a wobbled threshold
    if st['spec'] is not None:
        sdot = _vm(nt, 'DOT_PRODUCT', refl_d.outputs[0], ld).outputs['Value']
        sdot = _m(nt, 'ADD', sdot, _m(nt, 'MULTIPLY', _m(nt, 'SUBTRACT', sz.outputs['Fac'], 0.5), 0.25))
        k = _m(nt, 'GREATER_THAN', sdot, st['spec'])
        sc_col = _hex(st['spec_col']) if st['spec_col'] else hi
        col = _mixc(nt, k, col, _L(sc_col))
    if st['grain']:
        # fine brush grain glued to the surface: small value jitter (multiplicative), a few game pixels in size
        gz = _n(nt, 'ShaderNodeTexNoise'); gz.inputs['Scale'].default_value = 28.0; gz.inputs['Detail'].default_value = 0.0
        L(stv.outputs[0], gz.inputs['Vector'])
        gk = _m(nt, 'MULTIPLY_ADD', _m(nt, 'SUBTRACT', gz.outputs['Fac'], 0.5), 2.0 * st['grain'], 1.0)
        gm = _n(nt, 'ShaderNodeMix'); gm.data_type = 'RGBA'; gm.blend_type = 'MULTIPLY'; gm.inputs[0].default_value = 1.0
        L(col, gm.inputs[6]); cc = _n(nt, 'ShaderNodeCombineColor')
        for i in range(3): L(gk, cc.inputs[i])
        L(cc.outputs[0], gm.inputs[7]); col = gm.outputs[2]
    if st['mottle']:
        # value mottling glued to the surface (+-mottle in display value, ~5 cm patches = 1..3 px at game size)
        mo = _n(nt, 'ShaderNodeTexNoise'); mo.inputs['Scale'].default_value = st['mottle_scale']; mo.inputs['Detail'].default_value = 1.0
        L(rest.outputs['Vector'], mo.inputs['Vector'])
        mr = _n(nt, 'ShaderNodeMapRange'); mr.inputs[1].default_value = 0.32; mr.inputs[2].default_value = 0.68
        mr.inputs[3].default_value = 1.0 - st['mottle']; mr.inputs[4].default_value = 1.0 + st['mottle']
        L(mo.outputs['Fac'], mr.inputs[0])
        mk = _m(nt, 'POWER', mr.outputs[0], 2.2)          # display-value factor -> linear factor
        mm = _n(nt, 'ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs[0].default_value = 1.0
        L(col, mm.inputs[6]); mc = _n(nt, 'ShaderNodeCombineColor')
        for i in range(3): L(mk, mc.inputs[i])
        L(mc.outputs[0], mm.inputs[7]); col = mm.outputs[2]
    L(col, em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    L(em.outputs[0], out.inputs['Surface'])
    _cache[role] = m
    return m

# ---------------------------------------------------------------------------------------------------------- render
PASS_ITEMS = ('C', 'N', 'Z', 'I')     # colour (raw), normal, depth, object index -> <out>/passes/<DIR>_<ff>_<item>.png
Z_NEAR, Z_FAR = 20.0, 40.0            # depth encoding range (camera is 30 m away)
I_SCALE = 1000.0                      # object index encoding: value = index / I_SCALE (16-bit)

def _prepare_objects(scene):
    """Once per scene: rest-position attribute for surface-attached noise, unique object index for ink between parts."""
    bpy.context.view_layer.update()
    root = scene.objects.get('ROOT')
    rinv = root.matrix_world.inverted() if root else None
    obs = sorted([o for o in scene.objects if o.type == 'MESH'], key=lambda o: o.name)
    for i, o in enumerate(obs):
        o.pass_index = i + 1
        me = o.data
        if 'bt_rest' not in me.attributes:
            # vertex position in ROOT space (x forward, z up) frozen once: noise is glued to the surface, and
            # 'flow' axes (cloak streams along x, hanging cloth folds along z) mean the same thing on every part
            M = (rinv @ o.matrix_world) if rinv is not None else o.matrix_world
            a = me.attributes.new('bt_rest', 'FLOAT_VECTOR', 'POINT')
            a.data.foreach_set('vector', [c for v in me.vertices for c in (M @ v.co)])

def _compositor(scene):
    ng = bpy.data.node_groups.new('BT_passes', 'CompositorNodeTree')
    scene.compositing_node_group = ng
    N = ng.nodes; Lk = ng.links.new
    rl = N.new('CompositorNodeRLayers')
    go = N.new('NodeGroupOutput'); ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    Lk(rl.outputs['Image'], go.inputs[0])
    fo = N.new('CompositorNodeOutputFile'); fo.name = 'BT_PASSES'
    fo.format.media_type = 'IMAGE'; fo.format.file_format = 'PNG'; fo.format.color_depth = '16'; fo.format.color_mode = 'RGBA'
    def item(name, mode):
        it = fo.file_output_items.new('RGBA' if mode != 'BW' else 'FLOAT', name)
        it.save_as_render = False
        it.override_node_format = True
        it.format.media_type = 'IMAGE'; it.format.file_format = 'PNG'; it.format.color_depth = '16'; it.format.color_mode = mode
        return fo.inputs[name]
    Lk(rl.outputs['Image'], item('C', 'RGBA'))
    # normal -> n*0.5+0.5
    vm = N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'
    vm.inputs[1].default_value = (0.5, 0.5, 0.5); vm.inputs[2].default_value = (0.5, 0.5, 0.5)
    Lk(rl.outputs['Normal'], vm.inputs[0]); Lk(vm.outputs[0], item('N', 'RGB'))
    mz = N.new('ShaderNodeMapRange'); mz.inputs[1].default_value = Z_NEAR; mz.inputs[2].default_value = Z_FAR; mz.clamp = True
    Lk(rl.outputs['Depth'], mz.inputs[0]); Lk(mz.outputs[0], item('Z', 'BW'))
    mi = N.new('ShaderNodeMath'); mi.operation = 'DIVIDE'; mi.inputs[1].default_value = I_SCALE
    Lk(rl.outputs['Object Index'], mi.inputs[0]); Lk(mi.outputs[0], item('I', 'BW'))
    return fo

def _pre_render(scene, *args):
    fo = scene.compositing_node_group.nodes.get('BT_PASSES') if scene.compositing_node_group else None
    if fo is None: return
    fp = bpy.path.abspath(scene.render.filepath)
    d, b = os.path.split(fp); b = os.path.splitext(b)[0]
    fo.directory = os.path.join(d, 'passes') + os.sep; fo.file_name = b + '_'

def setup_render(scene, samples=16):
    scene.render.engine = 'CYCLES'; scene.cycles.device = 'CPU'
    scene.cycles.samples = samples; scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 0; scene.cycles.diffuse_bounces = 0; scene.cycles.glossy_bounces = 0
    scene.cycles.transparent_max_bounces = 2; scene.cycles.transmission_bounces = 0
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.filter_width = 1.2
    scene.cycles.seed = 0; scene.cycles.use_animated_seed = False
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'  # emission colours are linearised sRGB hex, so PNG pixels = hex
    scene.view_settings.look = 'None'
    scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.color_depth = '8'
    scene.render.compositor_device = 'CPU'
    scene.render.use_compositing = True
    vl = scene.view_layers[0]
    vl.use_pass_normal = True; vl.use_pass_z = True; vl.use_pass_object_index = True
    _prepare_objects(scene)
    if not (scene.compositing_node_group and scene.compositing_node_group.nodes.get('BT_PASSES')):
        _compositor(scene)
    hs = bpy.app.handlers.render_pre
    for h in list(hs):
        if getattr(h, '__name__', '') == '_pre_render': hs.remove(h)
    hs.append(_pre_render)

# ------------------------------------------------------------------------------------------------------------ post
def post(png_path):
    """Ink one frame (system python). Reads <dir>/passes/<name>_{C,N,Z,I}.png, writes png_path. Deterministic."""
    import importlib.util, sys
    tools = os.path.join(os.path.dirname(HERE), 'tools', 'post.py')
    spec = importlib.util.spec_from_file_location('bt_post', tools); mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.ink_frame(png_path)

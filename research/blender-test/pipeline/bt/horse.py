"""Scripted bay destrier. Local coordinates are metres, X forward and Z up."""
import math
import random
from collections import defaultdict

import bmesh
import bpy
from mathutils import Matrix, Vector

from . import common, look
from .dummy import make_rig

PI = math.pi
TAU = math.tau
V = Vector
Y = V((0, 1, 0))
Z = V((0, 0, 1))
EYE_U = .365
EYE_A = .42
BIT_U = .82
SEAT_Z = common.SADDLE[2]
BODY_FRONT = .761
BODY_BACK = .799
BODY_WIDTH = common.BARREL_HALF_WIDTH / .360125
BODY_DEPTH = .822
HEAD_SCALE = .763
POLL_DESIGN = V((1.10, 0, 2.000))
CHEST_X = .274


def body_point(p):
    """Map the tack/anatomy design space into the courser, pinned at the seat."""
    x,y,z=p
    return V((x*(BODY_FRONT if x>=0 else BODY_BACK),y*BODY_WIDTH,SEAT_Z+(z-SEAT_Z)*BODY_DEPTH))


def body_design_point(p):
    x,y,z=p
    return V((x/(BODY_FRONT if x>=0 else BODY_BACK),y/BODY_WIDTH,SEAT_Z+(z-SEAT_Z)/BODY_DEPTH))


POLL = body_point(POLL_DESIGN)
NECK_BASE = body_point((.417, 0, 1.345))
NECK_MID = body_point((.756, 0, 1.725))
BODY_PIVOT = body_point((-.145, 0, 1.22))


def head_point(p):
    # Fit the skull, bridle, and both mutation shells as one assembly. Scale
    # geometry here, not the bone or object offsets promised by the contract.
    return POLL + (V(p)-POLL_DESIGN)*HEAD_SCALE


def compact(x):
    """Retain saddle origin while bringing the hindquarters and forehand in."""
    return x*(.80 if x<0 else .84)


def clamp(x, a=0., b=1.):
    return min(b, max(a, x))


def smooth(a, b, x):
    q = clamp((x-a)/(b-a))
    return q*q*(3-2*q)


def curve(rows, x):
    """Local cubic interpolation of nonuniform samples (coordinates or scalars)."""
    for i in range(len(rows)-1):
        if x <= rows[i+1][0] or i == len(rows)-2:
            break
    a, p = rows[i]
    b, q = rows[i+1]
    aa, pp = rows[max(0, i-1)]
    bb, qq = rows[min(len(rows)-1, i+2)]
    t = clamp((x-a)/(b-a))
    m = ((t-2)*t+1)*t*(b-a)/(b-aa)
    n = (t-1)*t*t*(b-a)/(bb-a)
    d = (-2*t+3)*t*t
    weights = (1-d-n, d+m, -m, n)
    if isinstance(p, (tuple, list)):
        return tuple(sum(k*v for k,v in zip(weights, col)) for col in zip(p,q,pp,qq))
    return weights[0]*p + weights[1]*q + weights[2]*pp + weights[3]*qq


def smooth_rows(rows, div=3):
    kv = list(enumerate(rows))
    return [curve(kv, j/div) for j in range((len(rows)-1)*div+1)]


def axis(t, lateral=Y):
    t = V(t).normalized()
    u = V(lateral) - t*V(lateral).dot(t)
    if u.length_squared < 1e-5:
        u = Z - t*Z.dot(t)
    u.normalize()
    return u, t.cross(u).normalized()


class Form:
    """Batched low-poly mesh authoring with closed lofts and weighted rings."""
    def __init__(self):
        self.v = []
        self.f = []
        self.materials = []
        self.smooth = []
        self.uv = []
        self.w = defaultdict(lambda: ([], []))

    def point(self, v, weights=None):
        i = len(self.v)
        self.v.append(tuple(v))
        if weights:
            for n, w in weights.items():
                if w > 1e-5:
                    self.w[n][0].append(i)
                    self.w[n][1].append(w)
        return i

    def face(self, f, role, shaded=True, uv=None):
        self.f.append(f)
        self.materials.append(role)
        self.uv.append(uv)
        self.smooth.append(shaded)

    def rings(self, rings, role, *, weight=None, shaded=True):
        """Ring order: axial forward; angle from projected Y toward transverse up."""
        ids = [[self.point(v, weight(i, j) if weight else None) for j, v in enumerate(r)]
               for i, r in enumerate(rings)]
        n = len(ids[0]); m = len(ids)
        getrole = (lambda i, j: role(i, j, m, n)) if callable(role) else (lambda i, j: role)
        self.face(tuple(reversed(ids[0])), getrole(0, 0), shaded)
        for i in range(m-1):
            for j in range(n):
                k = (j+1) % n
                self.face((ids[i][j], ids[i][k], ids[i+1][k], ids[i+1][j]), getrole(i, j), shaded)
        self.face(tuple(ids[-1]), getrole(m-1, 0), shaded)

    def loft(self, rows, role, *, n=12, div=2, weights=None, crease=0., lateral=Y, shaded=True):
        """Rows give XYZ centre and two transverse radii. A small crease makes hair ridges."""
        rows = smooth_rows(rows, div) if div > 1 else rows
        rings = []
        for i, p in enumerate(rows):
            pos = V(p[:3]); prev = V(rows[max(i-1, 0)][:3]); nxt = V(rows[min(i+1, len(rows)-1)][:3]); u, v = axis(nxt-prev, lateral)
            ring = []
            for j in range(n):
                th = TAU*j/n
                r = 1 + crease*(.57*math.cos(3*th+.15*i) + .43*math.cos(5*th-.24*i))
                ring.append(pos + u*(max(.0005, p[3])*math.cos(th)*r) + v*(max(.0005, p[4])*math.sin(th)*r))
            rings.append(ring)
        self.rings(rings, role, weight=(lambda i, j: weights(i/(len(rings)-1), j/n)) if weights else None, shaded=shaded)

    def ball(self, center, radii, role, *, direction=Z, lateral=Y, n=12, m=9):
        center = V(center); direct = V(direction).normalized()
        u, v = axis(direct, lateral)
        a, b, c = radii
        rings = []
        for i in range(m):
            phi = PI*(.025+.95*i/(m-1))
            p = center - direct*(math.cos(phi)*c)
            rings.append([p + (u*(a*math.cos(TAU*j/n))+v*(b*math.sin(TAU*j/n)))*math.sin(phi) for j in range(n)])
        self.rings(rings, role)

    def double_surface(self, grid, role, *, thickness=.015, mask=None):
        """grid samples are (position, exterior normal, UV). Seal all borders, even holes."""
        a = [[self.point(p) for p, n, uv in row] for row in grid]
        b = [[self.point(p-V(n)*thickness) for p, n, uv in row] for row in grid]
        edges = {}
        for i in range(len(grid)-1):
            for j in range(len(grid[0])-1):
                if mask and not mask(i, j):
                    continue
                ij = [(i,j), (i+1,j), (i+1,j+1), (i,j+1)]
                aa = [a[m][n] for m, n in ij]; bb = [b[m][n] for m, n in ij]
                uv = [grid[m][n][2] for m,n in ij]
                self.face(aa, role, uv=uv)
                self.face(bb[::-1], role, uv=uv[::-1])
                for k in range(4):
                    q = (k+1)%4
                    e = tuple(sorted((aa[k], aa[q])))
                    if e in edges:
                        del edges[e]
                    else:
                        edges[e] = ((aa[q], aa[k], bb[k], bb[q]), (uv[q], uv[k], uv[k], uv[q]))
        for wall, uv in edges.values():
            self.face(wall, role, uv=uv)

    def make(self, name, H, bone=None, *, map_coords=None):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([map_coords(v) for v in self.v] if map_coords else self.v, [], self.f)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        palette = {r: i for i, r in enumerate(dict.fromkeys(self.materials))}
        for r in palette:
            mesh.materials.append(look.mat(r))
        uv_layer = mesh.uv_layers.new(name='UVMap') if any(u is not None for u in self.uv) else None
        for i, poly in enumerate(mesh.polygons):
            poly.material_index = palette[self.materials[i]]
            poly.use_smooth = self.smooth[i]
            if uv_layer and self.uv[i] is not None:
                for k, coord in zip(poly.loop_indices, self.uv[i]):
                    uv_layer.uv[k].vector = coord
        # Orient every disconnected closed lock/rivet/shell independently.
        bm = bmesh.new()
        bm.from_mesh(mesh)
        omitted = [v for v in bm.verts if not v.link_edges]
        if omitted:
            bmesh.ops.delete(bm, geom=omitted, context='VERTS')
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        if name in H['offsets']:
            obj.location += V(H['offsets'][name])
        if bone is not None:
            rig=H['rig']; b=rig.data.bones[bone]
            obj.parent=rig
            obj.parent_type='BONE'; obj.parent_bone=bone
            obj.matrix_parent_inverse=(b.matrix_local@Matrix.Translation((0,b.length,0))).inverted()
        elif self.w:
            obj.parent = H['rig']
            for n, (idx, w) in self.w.items():
                g = obj.vertex_groups.new(name=n)
                same = defaultdict(list)
                for i, a in zip(idx, w):
                    same[round(a, 6)].append(i)
                for a, inds in same.items():
                    g.add(inds, a, 'REPLACE')
            mod = obj.modifiers.new('Destrier armature', 'ARMATURE')
            mod.object = H['rig']
            mod.use_deform_preserve_volume = True
        else:
            obj.parent = H['rig']
        return obj


def cord(f, points, r, role, *, n=8, squash=1., lateral=Y, div=1):
    return f.loft([(*p,r,r*squash) for p in points], role, n=n, div=div, lateral=lateral)


def blend(*named):
    return {n: w for n, w in named}


TORSO = [
    (-1.126, (1.22, .033, .061)), (-1.086, (1.26, .140, .191)),
    (-1.013, (1.248, .258, .319)), (-.868, (1.211, .352, .405)),
    (-.693, (1.174, .374, .435)), (-.46, (1.143, .371, .400)),
    (-.22, (1.110, .355, .364)), (-.02, (1.105, .335, .324)),
    (.18, (1.129, .338, .342)), (.35, (1.145, .363, .426)),
    (.51, (1.147, .361, .431)), (.665, (1.138, .316, .364)),
    (.766, (1.133, .211, .285)), (.822, (1.131, .110, .180)),
    (.853, (1.128, .025, .068)),
]
TORSO = [(compact(x), V(row)) for x, row in TORSO]


def barrel(x, a):
    z, ry, rz = curve(TORSO, x)
    sa, ca = math.sin(a), math.cos(a)
    # A flat-ish barrel flank, rounded into the pointed sternum.
    y = ry*ca*(1+.075*math.cos(2*a))*(1+.11*min(0, sa))
    return V((x, y, z+rz*sa))


NECK = [
    (.32,0,1.258,.13,.21), (.427,0,1.326,.254,.361),
    (.551,0,1.43,.267,.402), (.668,0,1.552,.230,.371),
    (.813,0,1.682,.204,.351), (.941,0,1.795,.160,.291),
    (1.063,0,1.885,.147,.215), (1.185,0,1.945,.138,.156),
    (1.277,0,1.981,.105,.105), (1.337,0,2.0,.042,.056),
]
NECK = [(x*(.845+.025*x),y,z,w*1.055,h) for x,y,z,w,h in NECK]

HEAD = [
    (1.143,0,1.988,.052,.048), (1.203,0,1.980,.112,.096),
    (1.285,0,1.950,.146,.153), (1.371,0,1.901,.145,.173),
    (1.456,0,1.852,.116,.143), (1.548,0,1.801,.086,.103),
    (1.631,0,1.743,.078,.084), (1.699,0,1.694,.081,.081),
    (1.752,0,1.656,.089,.080), (1.793,0,1.637,.073,.064),
    (1.811,0,1.633,.042,.039),
]
HEAD = [(x-.243,y,z,w*1.046,h*1.023) for x,y,z,w,h in HEAD]


def surface(rows, u, a, relief=0.):
    last = len(rows)-1
    kv = [(i/last, p) for i,p in enumerate(rows)]
    p = curve(kv, u)
    x = V(curve(kv, max(0, u-.004))[:3]); y = V(curve(kv, min(1, u+.004))[:3]); lat, up = axis(y-x)
    sa, ca = math.sin(a), math.cos(a)
    normal = (lat*(ca/p[3]) + up*(sa/p[4])).normalized()
    return V(p[:3])+lat*p[3]*ca+up*p[4]*sa+normal*relief, normal


def neckw(q, _a):
    root = 1-smooth(0,.34,q)
    end = smooth(.32,.77,q)
    return blend(('spine', root), ('neck.base', (1-root)*(1-end)), ('neck.poll', (1-root)*end))


def geometry_body(H):
    f = Form()
    xs = [a+(b-a)*i/2 for (a,_),(b,_) in zip(TORSO,TORSO[1:]) for i in range(2)] + [TORSO[-1][0]]
    f.rings([[barrel(x, TAU*j/32) for j in range(32)] for x in xs], 'horse_coat')
    H['drape_shapes'].append((f.make('H_body', H, 'spine',map_coords=body_point),len(f.v)))
    neck = Form()
    neck.loft(NECK, 'horse_coat', n=28, div=3, weights=neckw)
    H['drape_shapes'].append((neck.make('H_neck', H,map_coords=body_point),len(neck.v)))


def geometry_head(H):
    f = Form()
    # Dark velvet around the muzzle, smaller underjaw mass and brow ridges.
    def coat(i, j, m, n):
        q=i/(m-1); a=TAU*(j+.5)/n
        return 'horse_dark' if q > .856+.061*math.sin(a)+.017*math.cos(a*4+q) else 'horse_coat'
    f.loft(HEAD, coat, n=30, div=3)
    for s in (-1,1):
        sa = lambda a: a if s == 1 else PI-a
        eye, normal = surface(HEAD, EYE_U, sa(EYE_A), .008)
        forward = V((.63,0,-.77))
        forward = (forward-normal*normal.dot(forward)).normalized()
        f.ball(eye-normal*.005, (.018,.030,.047), 'horse_coat', direction=forward, lateral=normal)
        f.ball(eye+normal*.006, (.017,.021,.035), 'horse_dark', direction=forward, lateral=normal)
        f.ball(eye+normal*.015, (.011,.017,.026), 'eye', direction=forward, lateral=normal)
        f.ball(eye+normal*.025-forward*.008+Z*.005, (.0022,.0037,.005), 'gold', direction=forward, lateral=normal, n=8)
        brow = [surface(HEAD, EYE_U+q, sa(EYE_A+.15 + .060*math.cos(q*50)), .016)[0] for q in (-.054,-.03,0,.027,.059)]
        f.loft([(*p,r,r*.85) for p,r in zip(brow,(.004,.012,.016,.010,.003))], 'horse_coat', n=10, div=2)
        cheekbone = [surface(HEAD,u,sa(a),r)[0] for u,a,r in
                     ((.228,-.65,-.022),(.298,-.53,-.009),(.378,-.46,.003),(.466,-.43,-.011),(.572,-.38,-.023))]
        f.loft([(*p,ry,rz) for p,(ry,rz) in zip(cheekbone,((.012,.018),(.026,.040),(.026,.037),(.021,.023),(.007,.009)))],
               'horse_coat',n=12,div=2,crease=.18)
        nost, normal = surface(HEAD,.905,sa(.45),-.004)
        aln = V((.42,0,.91)); aln = (aln-normal*normal.dot(aln)).normalized()
        f.ball(nost, (.016,.025,.036), 'horse_coat', direction=aln, lateral=normal)
        f.ball(nost+normal*.011, (.008,.015,.025), 'horse_dark', direction=aln, lateral=normal)
        f.ball(nost+normal*.017+Z*.003, (.0038,.010,.016), 'eye', direction=aln, lateral=normal)
        lip = [surface(HEAD,u,sa(a),.001)[0] for u,a in ((.712,-.48),(.755,-.56),(.804,-.60),(.872,-.70),(.935,-.68),(.974,-.62))]
        f.loft([(*p,r,r) for p,r in zip(lip,(.002,.004,.0045,.005,.004,.002))], 'horse_dark', n=8, div=2)
    # Small tapered blaze following the head rather than floating in a plane.
    blaze = Form()
    samples = [(.32,.016),(.37,.088),(.44,.076),(.52,.048),(.60,.039),(.683,.059),(.755,.023),(.782,.008)]
    def blaze_pt(u, a):
        p,n = surface(HEAD,u,PI/2+a,.003)
        return p,n,(0,0)
    blaze.double_surface([[blaze_pt(u, width*q+.014*math.sin(u*21)) for q in (-1,-.5,0,.5,1)] for u,width in samples], 'horse_white', thickness=.0035)
    blaze.make('H_blaze', H, 'head',map_coords=head_point)
    f.make('H_head', H, 'head',map_coords=head_point)

    for s, side in ((-1,'R'),(1,'L')):
        ear = Form()
        rows = [(1.243,s*.098,2.022,.036,.034),(1.250,s*.125,2.064,.045,.036),
                (1.255,s*.144,2.130,.038,.027),(1.273,s*.165,2.187,.026,.018),
                (1.302,s*.178,2.224,.013,.009),(1.318,s*.180,2.243,.002,.003)]
        ear.loft([(x-.151,y,z,w,h) for x,y,z,w,h in rows], 'horse_coat', n=20, div=3, crease=.14)
        inner = [(1.276,s*.122,2.069,.008,.004),(1.283,s*.142,2.106,.022,.009),
                 (1.287,s*.158,2.148,.021,.009),(1.296,s*.171,2.187,.013,.005),(1.313,s*.179,2.224,.002,.002)]
        ear.loft([(x-.151,y,z,w,h) for x,y,z,w,h in inner], 'horse_dark', n=14, div=3)
        ear.make('H_ear.'+side,H,'ear.'+side,map_coords=head_point)


TAIL_DESIGN = [(-.772,0,1.483), (-1.035,0,1.386), (-1.425,0,1.118), (-1.787,0,.831), (-2.020,0,.715)]
TAIL = [body_point(p) for p in TAIL_DESIGN]
MANE = (.23,.40,.57,.75,.913)


def geometry_hair(H):
    rng = random.Random(9830)
    mane = Form()
    # Closely laid roots and staggered, asymmetrical ribbon-locks under the crest.
    for i in range(22):
        q = .19+.75*(i/21)
        left = i%4 == 1 or i%7 == 0
        side = 1 if left else -1
        root, normal = surface(NECK,q,PI/2 + side*(-.28+.08*rng.random()),.003)
        x,y,z = root
        j = min(4,max(0,round((q-.23)/.17)))
        n = 'mane.%d' % j
        blend_to = ('neck.base' if q<.43 else 'neck.poll') if q>.33 else 'spine'
        length = .24+.20*math.sin(PI*q)+rng.uniform(-.06,.18)
        wid = .043+rng.random()*.025
        if left: length*=.79
        sag = .248 if side<0 else .134
        y0 = side * rng.uniform(.133,.239)
        rows = [(*root,wid*.71,.030), (x-.054,y*.75,z+.046,wid,.061),
                (x-length*.45,y0*.71,z+.008,wid*.93,.045),
                (x-length*.60,y0,z-sag*.39,wid*.65,.028),
                (x-length*.81,y0*1.12,z-sag*.82,wid*.30,.010),
                (x-length,y0*rng.uniform(.88,1.27),z-sag+rng.uniform(-.078,.060),.0013,.001)]
        mane.loft(rows,'horse_dark', n=8, div=2, crease=.19,
                  weights=lambda v,a,n=n,b=blend_to: blend((n,.28+.72*smooth(0,.43,v)),(b,.72*(1-smooth(0,.43,v)))))
    mane.make('H_mane',H,map_coords=body_point)

    forelock = Form()
    for i in range(9):
        y=(i-3.5)*.024
        root,n=surface(HEAD,.157+.016*i,PI/2+(i-4)*.145,.015)
        x, _, z = root
        xx=x+rng.uniform(.105,.202)
        drop=rng.uniform(.072,.139)
        forelock.loft([(*root,.023,.011),(x+.048,y,z+.021,.025,.016),
                       (x+.082,y*.87,z+.007,.019,.012),(xx,y-.018,z-drop*.75,.008,.005),
                       (xx+.022,y-.034,z-drop,.001,.0012)],
                      'horse_dark', n=8, div=2, crease=.17)
    forelock.make('H_forelock', H, 'head',map_coords=head_point)

    tail = Form()
    base = [(i/(len(TAIL_DESIGN)-1),V(p)) for i,p in enumerate(TAIL_DESIGN)]
    for i in range(15):
        phi = TAU*i/15
        rank = i%4
        u_end = rng.uniform(.92,1.02) if rank==0 else rng.uniform(.68,.935)
        offset = rng.uniform(.058,.123)
        rows = []
        for k,q in enumerate((0,.12,.27,.46,.66,.84,1.)):
            p = curve(base,q*u_end)
            spread = (1-math.cos(q*PI*1.38))*.66 + .17
            oy = math.cos(phi+q*.62)*offset*spread + .018*math.sin(q*8+phi)
            oz = math.sin(phi+q*.71)*offset*spread*1.34 - .034*q*q*math.cos(phi*2) + .020*math.sin(15*q+.74*phi)*q
            oz += (.090 if rank==0 else -.027 if rank==1 else -.097 if rank==2 else .033)*smooth(.46,.99,q)
            if q>.8:
                oz += (q-.8)*rng.uniform(-.34,.44)
                oy += (q-.8)*rng.uniform(-.25,.25)
            ry = (.035 + .031*math.sin(q*PI)) * (1-q**2) + .0012
            if k == 6: ry=.0015
            rows.append((p.x + .024*math.sin(phi)*q,p.y + oy,p.z + oz,ry*(.78+rng.random()*.35),ry*.85))
        def tw(f,a,ue=u_end):
            q = curve(list(enumerate((0,.12,.27,.46,.66,.84,1.))),f*6)*ue
            a = smooth(.14,.37,q); b = smooth(.38,.63,q); c = smooth(.64,.88,q)
            return blend(('tail.0',1-a),('tail.1',a*(1-b)),('tail.2',b*(1-c)),('tail.3',c))
        tail.loft(rows,'horse_dark', n=8, div=2, crease=.22,weights=tw)
    tail.make('H_tail',H,map_coords=body_point)


# The articulated limb beneath each connected skin. Feet are independent
# cushions/hooves so sole contact can be solved without deforming the horn.
FORE = [(.351,.215,1.414),(.308,.270,.976),(.424,.284,.507),(.453,.291,.153),(.500,.295,.062)]
HIND = [(-.578,.214,1.416),(-.352,.272,.972),(-.717,.282,.524),(-.680,.294,.158),(-.624,.297,.062)]
FORE_NAMES = ('shoulder','elbow','knee','fore_fetlock','fore_hoof')
HIND_NAMES = ('hip','stifle','hock','hind_fetlock','hind_hoof')

# segment parameter, lateral radius, fore-aft radius, bulge fore-aft, lateral bulge
FLESH_F = [
    [(0,.099,.119,-.031,-.017),(.23,.144,.182,-.005,.009),(.48,.147,.185,.013,.019),(.75,.120,.142,-.002,.008),(.94,.104,.109,-.016,.007)],
    [(0,.100,.108,-.018,.004),(.17,.097,.113,.012,.003),(.36,.085,.104,.026,.002),(.57,.061,.072,.015,.002),(.77,.045,.047,.004,0),(.92,.058,.058,.004,0)],
    [(0,.070,.075,.011,0),(.11,.056,.061,.005,0),(.27,.039,.045,-.006,0),(.49,.031,.034,-.003,0),(.71,.033,.034,-.002,0),(.90,.041,.046,-.002,0)],
    [(0,.057,.063,-.012,0),(.24,.051,.063,-.010,0),(.52,.043,.046,-.008,0),(.78,.039,.041,-.003,0),(1,.046,.043,0,0)],
]
FLESH_H = [
    [(0,.124,.149,-.065,-.008),(.18,.157,.219,-.057,.011),(.39,.159,.217,-.030,.010),(.62,.133,.182,-.035,.006),(.84,.116,.133,-.009,.002)],
    [(0,.101,.113,-.008,0),(.15,.100,.115,-.015,.007),(.36,.084,.118,.015,.006),(.60,.060,.079,.018,.002),(.79,.043,.043,.009,0),(.95,.055,.066,-.008,0)],
    [(0,.065,.079,-.015,0),(.13,.053,.059,-.010,0),(.32,.037,.043,-.003,0),(.50,.033,.036,-.003,0),(.72,.032,.036,-.004,0),(.90,.040,.049,-.009,0)],
    [(0,.054,.063,-.010,0),(.27,.049,.059,-.010,0),(.51,.039,.045,-.005,0),(.78,.038,.042,0,0),(1,.046,.045,0,0)],
]


def legs():
    for front, rests, named in ((True, FORE, FORE_NAMES),(False,HIND,HIND_NAMES)):
        for sign, side in ((-1,'R'),(1,'L')):
            coords = [V((x,sign*y,z)) for x,y,z in rests]
            # Subtle standing offset keeps the four feet distinct in side view.
            shift = -.075 if front and sign<0 else (.062 if (not front and sign<0) else 0)
            height_delta=(0.,.018,.036,-.002,-.008) if front else (0.,.021,.028,-.001,-.008)
            for i,p in enumerate(coords):
                p.x += shift*smooth(0,4,i)
                q=body_point(p)
                q.z=(q.z if i==0 else p.z+height_delta[i])
                coords[i]=q
            yield front, sign, side, coords, tuple(n+'.'+side for n in named)


def geometry_legs(H):
    H['hoof_vertices'] = {}
    for front, sign, side, coords, names in legs():
        rows=[]
        src = FLESH_F if front else FLESH_H
        for i, prof in enumerate(src):
            a,b = coords[i:i+2]
            u,v = axis(b-a)
            for q,w,r,k,k2 in prof:
                p=a.lerp(b,q) + v*k*.81 + u*(sign*k2*.83)
                # Keep the shaped joint peaks, but slim the muscle and distal bone.
                scale = (1.00 if front else .98) if i==0 else (1.08 if i<3 else 1.04)
                rows.append((i+q, (*p,w*scale,r*scale)))
        lo = rows[0][0]; hi = rows[-1][0]
        qs = [lo+(hi-lo)*i/52 for i in range(53)]
        g = Form()
        loft = [curve(rows,q) for q in qs]
        def weight(t,a):
            p = t*4
            if p<.46:
                b = smooth(.00,.46,p)
                return blend(('spine',.83*(1-b)),(names[0],.17+.83*b))
            i = min(3,max(0,int(p+.30)))
            if i and p < i+.30:
                b = smooth(i-.23,i+.21,p)
                return blend((names[i-1],1-b),(names[i],b))
            return {names[min(3,int(p))]:1.}
        def role(i,j,m,n):
            return 'horse_dark' if i/(m-1)*4 > (1.82 if front else 1.91)+.08*math.sin(TAU*j/n*2+.6)+.045*math.sin(TAU*j/n*5) else 'horse_coat'
        g.loft(loft, role, n=16, div=1, weights=weight, crease=.051)
        leg=g.make('H_%sleg.%s' % ('fore' if front else 'hind',side),H)
        H['drape_shapes'].append((leg,16*29))

        f=Form()
        x,y,z=coords[-1]
        profile=[(0.,.004,.069,.092,.061),(.011,.004,.070,.096,.063),(.021,.002,.071,.096,.064),
                 (.075,-.018,.066,.082,.062),(.091,-.028,.059,.074,.058),(.111,-.031,.054,.063,.052),
                 (.124,-.032,.045,.050,.045)]
        rings=[]
        for h, off, w,toe,heel in profile:
            flare=1.10-.10*smooth(.020,.121,h)
            rings.append([V((x+.83*(off+1.25*flare*(toe if math.sin(TAU*j/22) > 0 else heel)*math.sin(TAU*j/22)),
                             y+.85*1.23*flare*w*math.copysign(abs(math.cos(TAU*j/22))**.79,math.cos(TAU*j/22)),h*.92)) for j in range(22)])
        f.rings(rings, lambda i,j,m,n: 'horse_dark' if i>=4 else 'hoof')
        f.make('H_'+names[-1],H,names[-1])
        H['hoof_vertices'][names[-1]] = [V(v)-V((x,y,z)) for v in f.v]


def ribbon(f, centers, halfwidth, depth, role, *, across=None, sectors=8):
    if across is None:
        across = [Y]*len(centers)
    rings=[]
    for i,p in enumerate(centers):
        t = V(centers[min(i+1,len(centers)-1)])-V(centers[max(0,i-1)])
        u,v=axis(t,across[i])
        rings.append([V(p)+u*halfwidth*math.copysign(abs(math.cos(TAU*j/sectors))**.63,math.cos(TAU*j/sectors))+
                      v*depth*math.sin(TAU*j/sectors) for j in range(sectors)])
    f.rings(rings,role)


class Drape:
    """Fit loose fabric around the swept muscle envelope, in the saddle frame."""
    def __init__(self,H):
        self.haunches = {-1:{},1:{}}
        self.breast = {}
        for i in range(-1,40):
            pose(H,'rest' if i<0 else 'gallop',max(i,0)/40)
            bpy.context.view_layer.update()
            dg=bpy.context.evaluated_depsgraph_get()
            local=H['body_xform'].inverted() @ H['rig'].matrix_world.inverted()
            for ob,count in H['drape_shapes']:
                if ob.name=='H_body' and i>=0:
                    continue
                sample = ob.evaluated_get(dg)
                trans = local @ sample.matrix_world
                for v in sample.data.vertices[:count]:
                    x,y,z=body_design_point(trans@v.co)
                    if not .63<z<1.75:
                        continue
                    if x<.31:
                        sign = 1 if y>=0 else -1
                        idx=(round(x/.033),round(z/.031))
                        g=self.haunches[sign]
                        g[idx]=max(g.get(idx,0),sign*y)
                    if -.06<x<1.14:
                        xx=x-CHEST_X; yy=y*1.05
                        theta=math.atan2(yy,xx)
                        idx=(round(theta/.082),round(z/.031))
                        self.breast[idx]=max(self.breast.get(idx,0),math.hypot(xx,yy))
        for p in H['rig'].pose.bones: p.matrix_basis=Matrix.Identity(4)
        bpy.context.view_layer.update()

    @staticmethod
    def sample(grid,u,v,penalty):
        i=round(u); j=round(v)
        return max(grid.get((i+a,j+b),0)-penalty*((i+a-u)**2+(j+b-v)**2) for a in range(-2,3) for b in range(-2,3))

    def flank(self,p,sign,q):
        req=self.sample(self.haunches[sign],p.x/.033,p.z/.031,.0065)+.050
        p.y += sign*max(0,req-sign*p.y)*smooth(.032,.203,q)
        return p

    def chest(self,p):
        xx=p.x-CHEST_X; yy=p.y*1.05
        theta=math.atan2(yy,xx)
        radius=math.hypot(xx,yy)
        req=self.sample(self.breast,theta/.082,p.z/.031,.0075)+.053
        if req>radius:
            factor=1+(req-radius)/radius
            p.x=CHEST_X+xx*factor
            p.y*=factor
        return p


def side_cloth(sign,u,q,drape=None):
    scallop = (.5-.5*math.cos((6*u+.02)*TAU))**1.55
    edge = -.515 - .272*scallop - .065*math.sin(PI*u) + .071*math.sin(TAU*u+.75)
    a = PI/2 + (edge-PI/2)*q
    x = -.971 + 1.145*u + .145*(1-u)**3*(1-q)**3 + .040*q**2*(u-.55)
    x += .017*math.sin(PI*q)*math.sin(TAU*u*1.3) + .012*(2*u-1)*q**2
    # Leave a shallow opening around the withers instead of running the
    # front vertical seam under the root of the neck.
    x -= .067*smooth(.81,1,u)*(1-smooth(.026,.244,q))
    # A swept front edge leaves room for the higher foot and its leather.
    # Cut the cloth here rather than flattening it into the swinging leg.
    x -= .45*u*u*smooth(.46,.82,q)
    x=compact(x)
    p = barrel(x,a)
    if sign<0: p.y *= -1
    n = V((.23*(2*u-1),sign*math.cos(a),math.sin(a))).normalized()
    flute = (math.sin((u+q*.031)*TAU*6.7+.43)+.42*math.sin((u-q*.025)*TAU*13.9-1.5))
    gap = .024 + (.036 + .020*(1-u))*smooth(.15,.49,q)
    # Extra ease on the hip; the fabric hangs outside the moving thigh.
    gap += .037*smooth(.41,.76,q) + .012*flute*smooth(.18,.71,q)
    p += n*gap
    p.y += sign*.025*smooth(.34,.69,q)
    p.z += .004*q**2
    if drape: p=drape.flank(p,sign,q)
    return p,n,(clamp(.5+(u-.45)*1.49),clamp((.926-q)/.76))


def breast_cloth(u,q,drape=None):
    th=(2*u-1)*1.96
    n=V((math.cos(th)*.84, math.sin(th), -.05+.23*(1-q))).normalized()
    scallop=(.5-.5*math.cos(TAU*8*u))**1.38
    x=CHEST_X + (.467 + .032*q)*math.cos(th) - .016*math.sin(2*th)*math.sin(PI*q)
    y=(.391+.093*q-.010*q*q)*math.sin(th)
    ztop=1.235+.280*abs(math.sin(th))+.011*math.cos(2*th)
    zbot=.926+.214*math.sin(th)**2-.062*scallop+.026*math.sin(2*th)**2
    zbot+=.033*math.exp(-((abs(th)-.42)/.23)**2)
    z=ztop+(zbot-ztop)*q
    p=V((x,y,z))
    p += n*(.009+.014*math.sin(TAU*(10*u+.18*q))*smooth(.16,.80,q)+.005*math.sin(TAU*17*u))
    if drape: p=drape.chest(p)
    return p,n,(clamp(.5+(u-.5)*2.18),clamp(.5+(.64-q)*1.54))


def cloth_band(f,surface_fn, samples, r, role):
    line=[]; axes=[]
    for u,q in samples:
        p,n,uv=surface_fn(u,q)
        line.append(p+n*.005)
        axes.append(n)
    ribbon(f,line,r*.60,r,role,across=axes,sectors=6)


def tassel(f,surface_fn,u,size):
    p,n,_=surface_fn(u,.985)
    out=V((n.x,n.y,0)).normalized()
    p+=out*.022+Z*.001
    orb=p-Z*(size*.34)+out*.005
    cord(f,[p+Z*.018,p,orb],.007,'gold',n=7)
    f.ball(orb,(.013,.015,.015),'gold',lateral=out,n=8)
    for i in range(5):
        phi=TAU*i/5
        a=Matrix.Rotation(phi,3,'Z')@out
        tip=orb-Z*(size*(.68+.057*math.sin(1.9*i)))+a*.019
        f.loft([(*orb,.006,.006),(*(orb-Z*.021+a*.009),.010,.008),(*tip,.003,.004)],
               'gold',n=5,div=1)


def geometry_tack(H,drape):
    flank, trim = Form(), Form()
    for s in (-1,1):
        surf=lambda u,q:side_cloth(s,u,q,drape)
        flank.double_surface([[surf(i/68,j/15) for j in range(16)] for i in range(69)],'caparison',thickness=.017)
        cloth_band(trim,surf,[(i/68,.974) for i in range(69)],.028,'trim')
        cloth_band(trim,surf,[(i/68,.932) for i in range(69)],.006,'gold')
        for u in (.007,.992):
            q0=.16 if u>.5 else 0.
            cloth_band(trim,surf,[(u,q0+(1-q0)*i/17) for i in range(18)],.016,'trim')
        for k in (0,2,4,5):
            tassel(trim,surf,(k+.48)/6,.079 if k%2==0 else .066)
    flank.make('H_caparison',H,'spine',map_coords=body_point)
    trim.make('H_caparison_trim',H,'spine',map_coords=body_point)

    chest,adorn=Form(),Form()
    bib=lambda u,q:breast_cloth(u,q,drape)
    chest.double_surface([[bib(i/76,j/14) for j in range(15)] for i in range(77)],'caparison',thickness=.018)
    for q,width,role in ((.019,.0145,'trim'),(.977,.0265,'trim')):
        cloth_band(adorn,bib,[(i/76,q) for i in range(77)],width,role)
    for u in (.005,.995):
        cloth_band(adorn,bib,[(u,i/25) for i in range(26)],.014,'trim')
    def strap_q(u):
        return .197+.190*(math.sin(PI*u)**1.4)
    strip=[bib(i/40,strap_q(i/40)) for i in range(41)]
    ribbon(adorn,[p+n*.023 for p,n,_ in strip],.014,.041,'leather',across=[n for p,n,_ in strip])
    for delta in (-.044,.044):
        edging=[bib(i/40,strap_q(i/40)+delta) for i in range(41)]
        ribbon(adorn,[p+n*.034 for p,n,_ in edging],.005,.0065,'gold',across=[n for p,n,_ in edging],sectors=6)
    for u in (.17,.26,.39,.50,.61,.74,.83):
        p,n,_=bib(u,strap_q(u))
        r=.025 if u in (.26,.50,.74) else .011
        adorn.ball(p+n*.042,(r,.015,r*1.15),'gold',lateral=n,n=10)
        if u in (.26,.50,.74):
            adorn.ball(p+n*.055,(.006,.006,.010),'iron',lateral=n,n=8)
    for u in (.375,.625):
        tassel(adorn,bib,u,.066)
    chest.make('H_breastcloth',H,'spine',map_coords=body_point)
    adorn.make('H_breastcloth_trim',H,'spine',map_coords=body_point)

    saddle=Form(); hardware=Form()
    # Curved saddle tree, deep seat, rolled pommel and cantle.
    saddle.loft([(-.374,0,1.477,.042,.028),(-.346,0,1.491,.153,.082),
                 (-.273,0,1.446,.212,.128),(-.137,0,1.393,.184,.080),
                 (.02,0,1.387,.166,.065),(.127,0,1.410,.169,.079),
                 (.194,0,1.477,.166,.106),(.248,0,1.481,.110,.087),(.278,0,1.476,.037,.046)],
                 'leather', n=24,div=4)
    def saddle_skirt(s,u,v):
        x=-.347+.625*u+v*(.133*(1-u)**2-.122*u**3+.018*math.sin(PI*u))
        a=1.29-(.88+.327*math.sin(PI*u)**.71)*v
        p=barrel(x,a); p.y*=s
        n=V((.18*(2*u-1),s*math.cos(a),math.sin(a))).normalized()
        p += n*(.068+.055*math.sin(PI*v*.61))
        p.y += s*.037*smooth(.32,.84,v)
        p.z+=.074*(1-v)
        return p,n,(u,v)
    for s in (-1,1):
        surf=lambda u,v:saddle_skirt(s,u,v)
        saddle.double_surface([[surf(i/17,j/8) for j in range(9)] for i in range(18)],'leather',thickness=.034)
        cloth_band(hardware,surf,[(i/26,.94) for i in range(27)],.0075,'gold')
        cloth_band(hardware,surf,[(.02,i/15) for i in range(16)],.006,'gold')
        cloth_band(hardware,surf,[(.98,i/15) for i in range(16)],.006,'gold')
        if H['opts'].get('horse_stirrups',True):
            # Omit fenders as well as the hanging leathers when the rider owns them.
            fender=[(-.066,s*.285,1.354,.040,.128),(-.069,s*.368,1.21,.023,.123),
                    (-.056,s*.383,1.057,.019,.088),(-.026,s*.389,.991,.016,.038)]
            saddle.loft(fender,'leather',n=18,div=3)
    saddle.make('H_saddle',H,'att_saddle',map_coords=body_point)
    hardware.make('H_saddle_edge',H,'att_saddle',map_coords=body_point)

    belt = Form()
    belt_pts=[]
    for i in range(95):
        a=.96+(PI+.55)*i/94
        p=barrel(-.014,a)
        # Broaden through saddle blanket so the girth sits outside fabric.
        p.y += .072*math.cos(a); p.z+=.019*math.sin(a)
        belt_pts.append(p)
    ribbon(belt,belt_pts,.064,.014,'leather',across=[V((1,0,0))]*len(belt_pts))
    for s in (-1,1):
        y=s*.445; z=1.119
        cord(belt,[(x,y,z+h) for x,h in ((-.058,-.053),(.042,-.053),(.048,-.042),(.048,.041),(.036,.053),(-.057,.053),(-.067,.043),(-.067,-.04),(-.058,-.053))],.0085,'gold',n=7)
        cord(belt,[(-.015,y,z-.050),(-.015,y,z+.047)],.005,'gold',n=7)
    belt.make('H_girth',H,'spine',map_coords=body_point)
    if H['opts'].get('horse_stirrups',True):
        fittings=Form()
        sx,sy,sz=common.STIRRUP
        for s in (-1,1):
            x,y,z=sx,s*sy,sz
            stirrup_pts=[body_point((-.066,s*.402,1.349)),(-.013,s*(sy-.022),1.219),
                         (x-.027,s*(sy-.009),1.036),(x-.008,y,z+.061)]
            ribbon(fittings,stirrup_pts,.017,.009,'leather',across=[V((1,0,0))]*len(stirrup_pts))
            cord(fittings,[(x+dx*.82,y+s*dy*.82,z+dz*.82) for dx,dy,dz in
                          ((-.005,0,.075),(-.056,0,.036),(-.079,0,-.037),(-.062,.008,-.059),(.071,.008,-.059),(.079,0,-.042),(.064,0,.021),(.019,0,.065),(-.005,0,.075))],.0105,'iron',n=8)
            cord(fittings,[(x-.054,y,z-.043),(x+.055,y,z-.043)],.012,'leather',n=10)
        fittings.make('H_stirrups',H,'spine')


def skull_strap(f, path, width, body='leather', relief=.007):
    samples = [surface(HEAD, u, a, relief) for u,a in path]
    centers = [p for p,n in samples]
    normals = [n for p,n in samples]
    ribbon(f,centers,.006,width,body,across=normals)


def bit_point(sign):
    return surface(HEAD,BIT_U, -.31 if sign>0 else PI+.31,.022)[0]


def geometry_bridle(H):
    f=Form()
    # Noseband, raised upper gilt stitch, browband and under-jaw throatlash.
    skull_strap(f,[(.813,TAU*i/40) for i in range(41)],.027)
    skull_strap(f,[(.788,TAU*i/40) for i in range(41)],.010,'gold',.017)
    skull_strap(f,[(.208+.027*math.sin(PI*i/32),.04+(PI-.08)*i/32) for i in range(33)],.029)
    skull_strap(f,[(.238+.026*math.sin(PI*i/32),.11+(PI-.22)*i/32) for i in range(33)],.0078,'gold',.015)
    skull_strap(f,[(.233+.105*math.sin(PI*i/32),PI-.068+(PI+.136)*i/32) for i in range(33)],.024)
    for s in (-1,1):
        sa=lambda a:a if s>0 else PI-a
        cheek=[(.17,.32),(.235,.14),(.32,-.067),(.47,-.205),(.62,-.253),(.83,-.29)]
        cheek=smooth_rows(cheek,3)
        skull_strap(f,[(u,sa(a)) for u,a in cheek],.021)
        skull_strap(f,[(u,sa(a-.130)) for u,a in cheek[4:]],.0078,'gold',.014)
        p,n=surface(HEAD,.244,sa(.078),.021)
        f.ball(p,(.024,.020,.026),'gold',direction=(.40,0,.90),lateral=n,n=12)
        f.ball(p+n*.012,(.013,.012,.016),'leather',direction=(.40,0,.90),lateral=n,n=12)
        for q,r in ((.425,.012),(.588,.017),(.705,.010)):
            p,n=surface(HEAD,q,sa(-.19),.020)
            f.ball(p,(r,.011,r*1.31),'gold',direction=(.52,0,-.84),lateral=n,n=10)
        p=bit_point(s)
        ring=[p+V((.036*math.sin(TAU*j/24),0,.038*math.cos(TAU*j/24))) for j in range(25)]
        cord(f,ring,.012,'gold',n=8)
    f.make('H_bridle',H,'head',map_coords=head_point)


def reins_ring(H, head, spine, f=None, hand=None):
    for s in (-1,1):
        p=head @ head_point(bit_point(s))
        # Rider grasps both reins in the left hand (or fit opts['rein_anchor']).
        g=spine @ V(H['opts'].get('rein_anchor', (.368,.232,1.826))) if hand is None else hand
        end=g+V((0,.012*s,.005))
        # Separate the two leather runs around the cheeks. The near/right
        # strap crosses behind the withers, not through the neck's mass.
        points=[(0.,p),(.13,p+V((-.117,s*.074,-.067))*HEAD_SCALE),
                (.32,spine@body_point((1.031,s*.250,1.554))),
                (.54,spine@body_point((.742,s*.342,1.619)))]
        if s<0:
            points += [(.70,spine@body_point((.511,-.342,1.767))),
                       (.84,spine@body_point((.341,-.152,1.921))),
                       (.925,spine@body_point((.322,.141,1.941)))]
        else:
            points += [(.78,spine@body_point((.565,.354,1.795)))]
        points.append((1.,end))
        rings=[]
        for j in range(24):
            t=j/23
            p2=curve(points,t)
            tan=curve(points,min(1.,t+.005))-curve(points,max(0.,t-.005))
            u,v=axis(tan)
            rings.append([p2+u*.0087*math.cos(TAU*k/8)+v*.015*math.sin(TAU*k/8) for k in range(8)])
        if f is not None:
            f.rings(rings, lambda i,j,m,n: 'gold' if j==2 else 'leather')
        else:
            yield from (p for ring in rings for p in ring)


def geometry_reins(H):
    f=Form()
    # Exhaust the generator in the setup pass, which emits into Form.
    list(reins_ring(H,Matrix.Identity(4),Matrix.Identity(4),f))
    H['reins']=f.make('H_reins',H,'root')


def follow_reins(H, grip_world):
    """Optional post-rider pass for exact palm attachment, in world coordinates."""
    h=None if grip_world is None else H['rig'].matrix_world.inverted() @ V(grip_world)
    ob=H['reins']
    data=[x for p in reins_ring(H,H['head_xform'],H['body_xform'],hand=h) for x in p]
    ob.data.vertices.foreach_set('co',data)
    ob.data.update()


def build(root, opts=None):
    opts=opts or {}
    sx,sy,sz=common.SADDLE
    bones=[
        ('root',(0,0,0),(0,0,.27),None),
        ('spine',BODY_PIVOT,body_point((.545,0,1.35)),'root'),
        ('att_saddle',(sx,sy,sz),(sx,sy,sz+.2),'spine'),
        ('att_chest',body_point((.66,0,1.24)),body_point((.86,0,1.24)),'spine'),
        ('neck.base',NECK_BASE,NECK_MID,'spine'),
        ('neck.poll',NECK_MID,POLL,'neck.base'),
        ('head',POLL,head_point((1.544,0,1.660)),'neck.poll'),
        ('att_head',head_point((1.127,0,2.022)),head_point((1.127,0,2.222)),'head'),
        ('att_mane',body_point((.916,0,2.063)),body_point((.916,0,2.243)),'neck.poll'),
        ('att_tail',TAIL[0],body_point((-.905,0,1.481)),'spine'),
    ]
    for i in range(4):
        bones.append(('tail.%d'%i,TAIL[i],TAIL[i+1],('tail.%d'%(i-1)) if i else 'att_tail'))
    for i,q in enumerate(MANE):
        p,n=surface(NECK,q,PI/2,.01)
        bones.append(('mane.%d'%i,body_point(p),body_point(p+V((-.155,-.079,-.047))), 'spine' if i==0 else ('neck.base' if i<3 else 'neck.poll')))
    for s,side in ((-1,'R'),(1,'L')):
        bones.append(('ear.'+side,head_point((1.100,s*.125,2.060)),head_point((1.151,s*.178,2.232)),'head'))
    for front,s,side,joints,names in legs():
        for i,n in enumerate(names):
            end = joints[i+1] if i<4 else joints[i]+V((.079,0,-.047))
            bones.append((n,joints[i],end,names[i-1] if i else 'spine'))
    rig=make_rig('HorseRig',bones,root)
    H={'rig':rig, 'root':root, 'opts':opts, 'offsets':opts.get('offsets',{}), 'mutations':{}, 'drape_shapes':[]}
    geometry_body(H)
    geometry_legs(H)
    drape=Drape(H)
    geometry_head(H)
    geometry_hair(H)
    geometry_tack(H,drape)
    geometry_bridle(H)
    geometry_reins(H)
    return H


def around(center, angle, axis='Y'):
    return Matrix.Translation(center) @ Matrix.Rotation(angle,4,axis) @ Matrix.Translation(-V(center))


def limb_transform(a,b,c,d):
    rot=(b-a).rotation_difference(d-c).to_matrix().to_4x4()
    return Matrix.Translation(c) @ rot @ Matrix.Translation(-a)


def leg_target(front,sign,t):
    """Hoof x along the direction of travel, clearance, toe pitch and upper joint angle.

    Beat order is RH, LH, RF, LF. The ankle slides back in horse coordinates at
    one constant velocity during support, equivalent to planted in world at
    the corresponding forward root velocity. Animation root itself is never moved.
    """
    contact = (.50 if sign<0 else .625) if front else (.125 if sign<0 else .250)
    duration = .245 if front else .267
    phase = (t-contact) % 1
    if phase>1-1e-8: phase=0.
    touchdown = (1.237 if sign<0 else 1.263) if front else (.031 if sign<0 else .074)
    ground_speed=5.59
    off=touchdown-ground_speed*duration
    if phase<duration:
        q=phase/duration
        pitch = (.42 if front else .59)*smooth(.70,1,q)
        if front:
            theta=.44-.94*q+.12*math.sin(TAU*q)
        else:
            theta=.66-.98*q+.10*math.sin(TAU*q)
        return .785*(touchdown-ground_speed*phase),0.,pitch,theta, q
    q=(phase-duration)/(1-duration)
    if front:
        motion=[(0,(off,0.,.42,-.50)),(.112,(off-.020,.283,1.44,-.66)),
                (.263,(off+.287,.536,2.06,-.66)),(.452,(.360,.555,1.82,-.45)),
                (.626,(.566,.465,1.04,-.01)),(.774,(1.106,.316,.28,.48)),
                (.852,(1.378,.214,.16,.66)),(.927,(touchdown+.127,.112,.105,.54)),
                (1,(touchdown,0.,0.,.44))]
    else:
        motion=[(0,(off,0.,.59,-.32)),(.118,(off-.208,.279,1.14,-.24)),
                (.263,(off-.052,.407,1.52,-.41)),(.442,(-1.118,.480,1.47,-.02)),
                (.62,(-.633,.585,1.04,.49)),(.786,(-.296,.506,.58,.86)),
                (.901,(touchdown-.006,.252,.24,.94)),(1,(touchdown,0.,0.,.66))]
    x,h,pitch,theta=curve(motion,q)
    return .785*x,max(0,h)*.99,pitch,theta,None


def solve_leg(H,front,s,coords,names,body,t):
    length=[(b-a).length for a,b in zip(coords,coords[1:])]
    x,up,a,theta,support=leg_target(front,s,t)
    R=Matrix.Rotation(a,3,'Y')
    low=min((R@p).z for p in H['hoof_vertices'][names[-1]])
    y=coords[-1].y+(0.015*s*math.sin(PI*up/.60) if support is None else 0)
    # A slight left-right offset keeps the diagonal feet from crossing in gather.
    if not front and support is None: y+=.032*s*smooth(.07,.35,up)
    p4=V((x,y,up-low))
    pastern=coords[3]-coords[4]
    if support is not None:
        # Loaded pastern sinks and inclines during the middle of support.
        passive = (-.58 if front else -.37)*math.sin(PI*support)**2
        pastern=Matrix.Rotation(passive,3,'Y')@pastern
    elif front:
        # Preserve a hanging digit as the knee unfolds, then flatten the heel at contact.
        swing=((t-(.50 if s<0 else .625))%1-.245)/.755
        passive=-.24*smooth(.59,.81,swing)*(1-smooth(.93,1,swing))
        pastern=Matrix.Rotation(passive,3,'Y')@pastern
    p3=p4+R@pastern
    p0=body@coords[0]
    delta=p3-p0
    travel=(t-(.50 if s<0 else .625))%1 if front else 0.
    reach=(1-smooth(.07,.20,travel)) if front and travel<.245 else (smooth(.74,.89,travel) if front else 0.)
    fold_limit=.019+.029*reach
    if delta.length>sum(length[:3])-fold_limit:
        p0 += delta.normalized()*(delta.length-(sum(length[:3])-fold_limit))
    dy=s*(.037 if front else .041)
    xz=(length[0]**2-dy**2)**.5
    minimum=abs(length[1]-length[2])+.009
    maximum=length[1]+length[2]-.004-.030*reach
    p1=None
    if front:
        # Feasible angles are intervals on the elbow circle, not a grid of
        # trial rotations. Clamp to the nearest one so the knee has no steps.
        dx,delta_y,dz=p3-p0
        phi=math.atan2(dx,-dz)
        rad=math.hypot(dx,dz)
        k=2*xz*rad
        if k>1e-9:
            off=(theta-phi+PI)%TAU-PI
            C=xz*xz+rad*rad+(delta_y-dy)**2
            lo=math.acos(clamp((C-minimum**2)/k,-1.,1.))
            hi=math.acos(clamp((C-maximum**2)/k,-1.,1.))
            th=phi+math.copysign(clamp(abs(off),lo,hi),off)
            p1=p0+V((xz*math.sin(th),dy,-xz*math.cos(th)))
    else:
        if support is not None:
            straight_pref=smooth(.48,.91,support)*5.2
        else:
            phase=((t-(.125 if s<0 else .25))%1-.267)/.733
            straight_pref=(1-smooth(.09,.37,phase))*6.8
        best=float('inf')
        for off in [0]+[k*.034*m for k in range(1,57) for m in (-1,1)]:
            if abs(off)>=best:
                break
            th=theta+off
            p=p0+V((xz*math.sin(th),dy,-xz*math.cos(th)))
            d=(p3-p).length
            if minimum<=d<=maximum:
                score=abs(off)+straight_pref*(maximum-d)
                if score<best:
                    p1=p
                    best=score
    if p1 is None:
        p1=p0+(p3-p0).normalized()*length[0]
    d=(p3-p1).length
    v=(p3-p1).normalized()
    f=V((1,0,0))-v*v.x
    f.normalize()
    if not front: f=-f
    along=(length[1]**2-length[2]**2+d*d)/(2*d)
    bend=math.sqrt(max(0,length[1]**2-along**2))
    p2=p1+v*along+f*bend
    pts=[p0,p1,p2,p3,p4]
    transforms=[limb_transform(a,b,c,d) for a,b,c,d in zip(coords,coords[1:],pts,pts[1:])]
    transforms.append(Matrix.Translation(p4) @ R.to_4x4() @ Matrix.Translation(-coords[-1]))
    return transforms, pts


def periodic_samples(samples):
    """Fourier interpolation through equidistant samples; derivatives also wrap."""
    n=len(samples)
    return tuple((sum(v*math.cos(TAU*j*k/n) for j,v in enumerate(samples))/n*(2 if 0<k<n/2 else 1),
                  sum(v*math.sin(TAU*j*k/n) for j,v in enumerate(samples))/n*(2 if 0<k<n/2 else 0))
                 for k in range(n//2+1))


Z_MOTION=periodic_samples((.060,.046,-.036,-.014,.018,-.040,-.036,.037))
PITCH_MOTION=periodic_samples((.013,-.019,-.085,-.059,.046,.067,.006,-.027))
HEAD_CARRIAGE=periodic_samples((.273,.172,.043,.077,.212,.194,.112,.174))


def cyclic(rows,t):
    return sum(a*math.cos(TAU*t*i)+b*math.sin(TAU*t*i) for i,(a,b) in enumerate(rows))


def pose(H, anim, t):
    arm=H['rig']
    I=Matrix.Identity(4)
    for pb in arm.pose.bones:
        pb.matrix_basis=I
    state={}

    def set_deform(n, matrix):
        pb=arm.pose.bones[n]
        b=pb.bone
        goal=matrix @ b.matrix_local
        state[n]=goal
        if not b.parent:
            pb.matrix_basis=b.convert_local_to_pose(goal,b.matrix_local,invert=True)
            return
        # Attachment bones contribute their unchanged rest transform relative to
        # their posed parent (notably att_tail).
        def posed(b):
            if b.name in state: return state[b.name]
            if b.parent: return posed(b.parent) @ b.parent.matrix_local.inverted() @ b.matrix_local
            return b.matrix_local
        pb.matrix_basis=b.convert_local_to_pose(goal,b.matrix_local,parent_matrix=posed(b.parent),
                                               parent_matrix_local=b.parent.matrix_local,invert=True)

    body=I
    head=around(POLL,.100,'Y')
    H['joints']={}
    if anim not in ('rest','idle'):
        t=t%1.
        w=TAU*t
        body=Matrix.Translation((.024*math.sin(w+.7),.010*math.sin(w),cyclic(Z_MOTION,t))) @ around(BODY_PIVOT,cyclic(PITCH_MOTION,t))
        set_deform('spine',body)
        neck0=body @ around(NECK_BASE,.075+.052*math.sin(w-1.46)+.022*math.sin(2*w-.70)+cyclic(HEAD_CARRIAGE,t))
        neck1=neck0 @ around(NECK_MID,.038+.038*math.sin(w-1.65)-.020*math.cos(2*w))
        head=neck1 @ around(POLL,.127-.052*math.sin(w-1.15)+.059*math.sin(2*w-.83),'Y')
        set_deform('neck.base',neck0)
        set_deform('neck.poll',neck1)
        set_deform('head',head)
        for s,side in ((-1,'R'),(1,'L')):
            p=arm.data.bones['ear.'+side].head_local
            set_deform('ear.'+side,head@around(p,.068*math.sin(2*w+s),'Y')@around(p,.070*s*math.sin(w+s*.9),'X'))
        for i,q in enumerate(MANE):
            n='mane.%d'%i
            p=arm.data.bones[n].head_local
            par=body if i==0 else (neck0 if i<3 else neck1)
            turn=.19+.081*math.sin(2*w-.74*i)+.054*math.sin(w-.5*i)
            set_deform(n,par@around(p,turn,'Y')@around(p,.100*math.sin(2*w-.66*i),'X'))
        tail=body
        for i in range(4):
            p=TAIL[i]
            # Stream behind the croup, below the mounted cape's silhouette.
            lift=(.246 if i==0 else .066)-(.057 if i==0 else .065)*math.cos(w-.70*i)
            yaw=.075*math.sin(w-.64*i)+.056*math.sin(2*w-.53*i)
            tail=tail @ around(p,lift,'Y') @ around(p,yaw,'Z')
            set_deform('tail.%d'%i,tail)
        for front,s,side,coords,names in legs():
            matrices,pts=solve_leg(H,front,s,coords,names,body,t)
            for n,m in zip(names,matrices): set_deform(n,m)
            H['joints'][names[-1]]=pts
    else:
        set_deform('head',head)
    H['body_xform']=body
    H['head_xform']=head
    # Two fully attached control ends with a slack, flexible span, not a rigid
    # part that leaves the mouth when the neck pumps. Root-local coordinates.
    if 'reins' in H:
        follow_reins(H,None)


def add_mutation(H, name, opts=None):
    if name not in ('faceplate','icecrown'):
        raise ValueError('Unknown horse mutation: '+name)
    if name in H['mutations']:
        return H['mutations'][name]
    offsets = H['offsets']
    if opts is not None:
        H['offsets'] = offsets | opts.get('offsets',{})
    form=Form()
    if name=='faceplate':
        def plate_axes(u,v):
            w=1.406+.094*math.sin(PI*u/.72)-.905*smooth(.38,1,u)
            q=.282+.455*u+.014*math.sin(PI*u)*abs(2*v-1)
            return q,(2*v-1)*w
        def plate(u,v,extra=0.):
            q,th=plate_axes(u,v)
            relief=.026+.024*math.exp(-((v-.5)/.093)**2)+extra
            p,n=surface(HEAD,q,PI/2+th,relief)
            return p,n,(u,v)
        def mask(i,j):
            u=(i+.5)/30; v=(j+.5)/34
            q,th=plate_axes(u,v)
            a=PI/2-abs(th)
            return ((q-EYE_U)/.063)**2+((a-EYE_A-.011)/.244)**2>1
        form.double_surface([[plate(i/30,j/34) for j in range(35)] for i in range(31)],'iron',thickness=.020,mask=mask)
        ridge=[plate(u,.5,.005)[0] for u in (.05,.15,.23,.39,.54,.69,.82,.94,.99)]
        form.loft([(*p,r,r*.75) for p,r in zip(ridge,(.007,.015,.018,.016,.014,.012,.010,.007,.002))],
                  'iron',n=10,div=3)
        for u in (.055,.139,.342,.457,.579,.71,.855,.953):
            for v in (.053,.947):
                if not mask(int(u*30),int(v*34)): continue
                p,n,uv=plate(u,v,.009)
                form.ball(p,(.010,.010,.011),'gold' if u in (.055,.342) else 'iron',direction=n,n=9,m=6)
        obj = form.make('M_faceplate',H,'att_head',map_coords=head_point)
    else:
        crystals=[(.166,0,.066,.405,(.13,.015,.98)),(.173,-.47,.048,.312,(.04,.48,.91)),
                  (.141,.47,.047,.321,(-.35,-.41,.90)),(.174,.23,.040,.229,(.44,-.13,.91)),
                  (.122,-.22,.038,.220,(-.62,.17,.81)),(.173,.56,.033,.191,(.14,-.55,.82)),
                  (.175,-.65,.031,.181,(.11,.57,.80))]
        for i,(q,a,r,h,d) in enumerate(crystals):
            p,n=surface(HEAD,q,PI/2+a,.012)
            p+=V((-.031,0,.017))
            d=V(d).normalized(); u,v=axis(d)
            rings=[]
            for z,radius in ((-.017,.61),(.055,.95),(.64,1.),(.79,.84)):
                # Finite cap followed by a single pointed oblique apex.
                center=p+d*(h*z)
                rings.append([center+(u*math.cos(TAU*j/5+i*.36)+v*math.sin(TAU*j/5+i*.36))*r*radius for j in range(5)])
            idx=[[form.point(p) for p in ring] for ring in rings]
            top=form.point(p+d*h+v*r*.25)
            form.face(tuple(reversed(idx[0])),'ice',False)
            for a,b in zip(idx,idx[1:]):
                for j in range(5):
                    k=(j+1)%5
                    form.face((a[j],a[k],b[k],b[j]),'ice',False)
            for j in range(5): form.face((idx[-1][j],idx[-1][(j+1)%5],top),'ice',False)
        obj=form.make('M_icecrown',H,'att_head',map_coords=head_point)
    H['offsets']=offsets
    H['mutations'][name]=obj
    return obj

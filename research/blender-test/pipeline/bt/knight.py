"""The Red Lancer: procedural plate, heraldic cloth and independent rider rig.

All coordinates in the sculpt are in the contract's rider rest space. Each
rigid object keeps that transform when bone-parented; cloth alone is skinned.
"""
import math
import bmesh
import bpy
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
from . import common, dummy, look

V = Vector
sin, cos, pi = math.sin, math.cos, math.pi
TAU = 2 * pi
X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
MODEL_SCALE = 1.13*.80
HELM_SCALE = .85
UPPER_DROP = .288
GRIP_SCULPT = V((.396,-.458,2.026))
LANCE_AXIS = V((1,0,.134)).normalized()
LANCE_REACH = 1.90/MODEL_SCALE


def body_fit(p):
    """Calibrate sculpt/bone rest points before posing; the saddle stays put."""
    x,y,z=p
    seat=common.SADDLE[2]
    above=max(0.,min(1.,(z-seat)/.728))
    lower=max(0.,min(1.,(1.30-z)/.50))
    foot_raise=common.STIRRUP[2]-(seat+MODEL_SCALE*(.758-seat))
    return V((x,y,z-UPPER_DROP*above+(foot_raise/MODEL_SCALE)*lower**2*(3-2*lower)))


def helmet_fit(p, alt=False):
    center=V((.034,0,2.435))
    q=center+(V(p)-center)*HELM_SCALE
    q.x=center.x+(q.x-center.x)*(.72 if alt else .77)
    # The alternate temple wings keep their distinct silhouette without
    # letting the corners dictate the height of the whole rider.
    extra=.048*max(0.,min(1.,(q.z-2.650)/.089)) if alt else 0.
    if alt and abs(q.y)>.167:
        q.y=math.copysign(.167+.24*(abs(q.y)-.167),q.y)
    q.z-=UPPER_DROP+extra
    return q


def plume_fit(p, alt=False):
    socket=V((.048 if alt else .060,0,2.649 if alt else 2.672))
    origin=helmet_fit(socket,alt)
    d=V(p)-socket
    swept=(1.18 if alt else 1.00)*d.x-.28*max(0.,d.z)
    return origin+V((swept,.94*d.y,(2.25 if alt else 2.12)*d.z))


def cape_fit(p):
    q=body_fit(p)
    wind=max(0.,min(1.,(-q.x-.17)/.47))
    wind=wind*wind*(3.-2.*wind)
    # Flatten the free drape, not the fastening roll, in the painted side view.
    q.z=(1.-.19*wind)*q.z + (.19*wind)*1.902
    return q


GRIP = body_fit(GRIP_SCULPT)
REIN_GRIP = body_fit((.460,.290,1.920))


def lerp(a, b, t):
    return a + (b - a) * t


def mix(a, b, t):
    return V(a).lerp(V(b), t)


def axis_frame(a, b, anterior=(1, 0, 0)):
    a, b = V(a), V(b)
    w = (b - a).normalized()
    u = V(anterior) - w * w.dot(V(anterior))
    if u.length < 0.001:
        u = Y - w * w.dot(Y)
    u.normalize()
    return a, b, u, w.cross(u), w


class Sculpt:
    """Small indexed closed-form mesh builder. Parts may use multiple roles."""
    def __init__(self):
        self.vertices, self.faces, self.roles, self.smooth = [], [], [], []

    def add(self, verts, faces, role, smooth=True):
        n = len(self.vertices)
        self.vertices.extend([tuple(v) for v in verts])
        self.faces.extend([tuple(i + n for i in f) for f in faces])
        self.roles.extend([role] * len(faces) if isinstance(role, str) else role)
        self.smooth.extend([smooth] * len(faces))

    def rings(self, rings, role, smooth=True):
        n, m = len(rings[0]), len(rings)
        faces = [tuple(reversed(range(n)))]
        faces.extend((r*n+i, r*n+(i+1)%n, (r+1)*n+(i+1)%n, (r+1)*n+i)
                     for r in range(m-1) for i in range(n))
        faces.append(tuple(range((m-1)*n, m*n)))
        self.add([p for ring in rings for p in ring], faces, role, smooth)

    def tube(self, a, b, rings, role, n=16, anterior=(1, 0, 0), smooth=True):
        """Loft sections (t, projected radii, optional forward/lateral offsets)."""
        a, b, u, v, _ = axis_frame(a, b, anterior)
        out = []
        for row in rings:
            t, rx, ry, *sh = row
            d0, d1 = (sh + [0, 0])[:2]
            c = mix(a, b, t) + d0*u + d1*v
            out.append([c + rx*cos(i*TAU/n)*u + ry*sin(i*TAU/n)*v for i in range(n)])
        self.rings(out, role, smooth)

    def ell(self, c, scale, role, n=14, m=8, axes=None):
        c = V(c)
        u, v, w = axes or (X, Y, Z)
        rx, ry, rz = scale
        rings = []
        for j in range(m + 1):
            th = lerp(.016, pi-.016, j/m)
            rings.append([c + (rx*sin(th)*cos(i*TAU/n))*u + (ry*sin(th)*sin(i*TAU/n))*v + (rz*cos(th))*w for i in range(n)])
        self.rings(rings, role)

    def path(self, points, radius, role, loop=False, n=6, squash=1.0):
        points = [V(p) for p in points]
        if len(points) < 2:
            return
        if len(points)>24 and isinstance(radius,(int,float)):
            # Smooth border radii cover a chord error of ~1 mm; retain sharp
            # departures, not every sample of nearly-straight bends.
            q=points
            points=[q[0]]
            i=1
            while i<len(q)-1:
                c=q[i+1]-points[-1]
                d=q[i]-points[-1]
                if c.length<.001 or d.cross(c).length/c.length>.0023 or (q[i+1]-q[i]).length>.038:
                    points.append(q[i]); i+=1
                else:
                    points.append(q[i+1]); i+=2
            if points[-1]!=q[-1]: points.append(q[-1])
        radii = radius if isinstance(radius, (list, tuple)) else [radius] * len(points)
        rings, previous = [], None
        for i, (p, r) in enumerate(zip(points, radii)):
            a = points[(i-1) % len(points)] if loop or i else p
            b = points[(i+1) % len(points)] if loop or i+1<len(points) else p
            t = (b-a).normalized()
            u = previous if previous is not None else min((X,Y,Z), key=lambda k: abs(k.dot(t)))
            u = (u-u.dot(t)*t).normalized()
            if u.length < .001:
                u = t.cross(min((X,Y,Z), key=lambda k: abs(k.dot(t)))).normalized()
            v = t.cross(u)
            previous = u
            rings.append([p + u*(r*cos(j*TAU/n)) + v*(squash*r*sin(j*TAU/n)) for j in range(n)])
        if not loop:
            self.rings(rings, role)
        else:
            m = len(rings)
            faces = [(i*n+j, i*n+(j+1)%n, ((i+1)%m)*n+(j+1)%n, ((i+1)%m)*n+j) for i in range(m) for j in range(n)]
            self.add([p for r in rings for p in r], faces, role)

    def panel(self, rows, role, thick=.014, inner=None, direct=None):
        """A gridded surface sealed with a separate inner surface and rim."""
        nr, nc = len(rows), len(rows[0]); n = nr * nc
        verts = [V(p) for r in rows for p in r]
        for j in range(nr):
            for i in range(nc):
                a, b = rows[j][max(0,i-1)], rows[j][min(nc-1,i+1)]
                c, d = rows[max(0,j-1)][i], rows[min(nr-1,j+1)][i]
                normal = (V(b)-V(a)).cross(V(d)-V(c)).normalized()
                if direct is not None and normal.dot(V(direct)) < 0:
                    normal.negate()
                verts.append(V(rows[j][i]) - normal * thick)
        fs = [(j*nc+i, j*nc+i+1, (j+1)*nc+i+1, (j+1)*nc+i) for j in range(nr-1) for i in range(nc-1)]
        back = [tuple(i+n for i in reversed(f)) for f in fs]
        rim = list(range(nc)) + [j*nc+nc-1 for j in range(1,nr)] + [(nr-1)*nc+i for i in range(nc-2,-1,-1)] + [j*nc for j in range(nr-2,0,-1)]
        side = [(a,b,b+n,a+n) for a,b in zip(rim, rim[1:]+rim[:1])]
        self.add(verts, fs + back + side, [role]*len(fs) + [inner or role]*len(back) + [inner or role]*len(side))
        return [verts[i] for i in rim]

    def object(self, K, name, bone=None, skin=None, uv=None):
        rig = K['rig']
        offset = V(K['offsets'].get(name, (0, 0, 0))) / MODEL_SCALE
        me = bpy.data.meshes.new(name)
        alt=K['armour']=='alt'
        if name in ('K_helmet','K_visor'):
            vertices=[helmet_fit(p,alt) for p in self.vertices]
        elif name=='K_plume':
            vertices=[plume_fit(p,alt) for p in self.vertices]
        elif name=='K_lance':
            vertices=[GRIP+V(p)-GRIP_SCULPT for p in self.vertices]
        elif name=='K_cloak':
            vertices=[cape_fit(p) for p in self.vertices]
        else:
            vertices=[body_fit(p) for p in self.vertices]
        me.from_pydata(vertices, [], self.faces)
        me.update()
        roles = list(dict.fromkeys(self.roles))
        for role in roles:
            me.materials.append(look.mat(role))
        idx = {role: i for i, role in enumerate(roles)}
        for p, role, shaded in zip(me.polygons, self.roles, self.smooth):
            p.material_index = idx[role]; p.use_smooth = shaded
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces)); bm.to_mesh(me); bm.free()
        if uv is not None:
            layer = me.uv_layers.new(name='UVMap')
            if callable(uv):
                for polygon in me.polygons:
                    for i in polygon.loop_indices:
                        layer.data[i].uv = uv(polygon,me.loops[i].vertex_index)
            else:
                for loop in me.loops:
                    layer.data[loop.index].uv = uv[loop.vertex_index]
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        if skin is not None:
            ob.parent = rig
            if offset.length:
                me.transform(Matrix.Translation(offset))
            for name, assignments in skin.items():
                vg = ob.vertex_groups.new(name=name)
                for i, w in assignments:
                    if w > .00001:
                        vg.add([i], w, 'REPLACE')
            md = ob.modifiers.new('Cloth attachment', 'ARMATURE'); md.object = rig
            md.use_deform_preserve_volume = True
        elif bone:
            ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = bone
            pb = rig.pose.bones[bone]
            bm = rig.matrix_world @ pb.matrix @ Matrix.Translation((0, pb.bone.length, 0))
            ob.matrix_parent_inverse = bm.inverted()
            ob.location = offset
        return ob


def profile(a, b, rows, start, stop, n=25, wave=None, anterior=(1, 0, 0)):
    a, b, u, v, w = axis_frame(a, b, anterior)
    ans = []
    for row in rows:
        t, rx, ry, *shift = row
        d0, d1 = (shift + [0,0])[:2]
        c = mix(a,b,t) + u*d0 + v*d1
        rr = []
        for i in range(n):
            ang = lerp(start, stop, i/(n-1))
            d = w * (wave(t, ang) if wave is not None else 0)
            rr.append(c + rx*cos(ang)*u + ry*sin(ang)*v + d)
        ans.append(rr)
    return ans


def band(s, a, b, t, rx, ry, r=.010, role='gold', anterior=(1,0,0)):
    s.path(profile(a,b,[(t,rx,ry)],0,TAU*(19/20),20,anterior=anterior)[0], r, role, loop=True)


P0 = {
    'pelvis': ((-.105,0,1.45),(-.085,0,1.69)),
    'chest': ((-.085,0,1.69),(.025,0,2.175)),
    'head': ((.060,0,2.185),(.075,0,2.595)),
    'upper_arm.R': ((.018,-.286,2.115),(-.037,-.435,1.889)),
    'forearm.R': ((-.037,-.435,1.889),(.308,-.477,2.008)),
    'hand.R': ((.308,-.477,2.008),(.435,-.448,2.024)),
    'upper_arm.L': ((.023,.282,2.110),(.069,.480,1.881)),
    'forearm.L': ((.069,.480,1.881),(.364,.315,1.916)),
    'hand.L': ((.364,.315,1.916),(.487,.292,1.915)),
    'thigh.R': ((-.116,-.199,1.569),(.347,-.458,1.301)),
    'shin.R': ((.347,-.458,1.301),(.028,-.425,.848)),
    'foot.R': ((.028,-.425,.848),(.258,-.418,.794)),
    'thigh.L': ((-.116,.199,1.569),(.343,.458,1.304)),
    'shin.L': ((.343,.458,1.304),(.029,.425,.847)),
    'foot.L': ((.029,.425,.847),(.256,.418,.794)),
    'cloak.01': ((-.167,0,2.151),(-.674,0,2.154)),
    'cloak.02': ((-.674,0,2.154),(-1.235,0,2.141)),
    'cloak.03': ((-1.235,0,2.141),(-1.760,0,2.06)),
    'cloak.04': ((-1.760,0,2.06),(-2.206,0,1.94)),
    'plume.01': ((.077,0,2.634),(-.240,0,2.793)),
    'plume.02': ((-.240,0,2.793),(-.588,0,2.800)),
    'plume.03': ((-.588,0,2.800),(-.894,0,2.739)),
}


P={}
for name,(a,b) in P0.items():
    if name.startswith('plume'):
        P[name]=(plume_fit(a),plume_fit(b))
    elif name=='head':
        P[name]=(body_fit(a),helmet_fit(b))
    else:
        P[name]=(body_fit(a),body_fit(b))


def make_rider(root, H):
    parents = {'pelvis':None, 'chest':'pelvis', 'head':'chest', 'cloak.01':'chest', 'plume.01':'att_helmet'}
    for side in 'LR':
        parents.update({f'upper_arm.{side}':'chest', f'forearm.{side}':f'upper_arm.{side}',f'hand.{side}':f'forearm.{side}',
                        f'thigh.{side}':'pelvis',f'shin.{side}':f'thigh.{side}',f'foot.{side}':f'shin.{side}'})
    for chain, count in [('cloak',4), ('plume',3)]:
        for i in range(2, count+1):
            parents[f'{chain}.{i:02d}'] = f'{chain}.{i-1:02d}'
    bones = [(n, a, b, parents[n]) for n,(a,b) in P.items()]
    # Add sockets before chains that need them.
    bones = [item for item in bones if not item[0].startswith('plume.')]
    bones.append(('att_helmet',helmet_fit((.073,0,2.474)),helmet_fit((.073,0,2.62)),'head'))
    for side in 'LR':
        h = V(P[f'upper_arm.{side}'][0])
        bones.append((f'att_shoulder.{side}', h, h-Z*.16, f'upper_arm.{side}'))
    h = GRIP
    bones.append(('att_hand.R', h, h+X*.16, 'hand.R'))
    bones.extend((n,a,b,parents[n]) for n,(a,b) in P.items() if n.startswith('plume.'))
    rig = dummy.make_rig('KnightRig', bones, root)
    dummy.attach(rig, H['rig'], 'att_saddle')
    bpy.context.view_layer.update()
    return rig


def torso(K):
    s = Sculpt()
    s.tube((-.075,0,1.525),(.015,0,2.153),[
        (0,.16,.20),(.14,.195,.245),(.43,.162,.227),(.67,.177,.240),(.88,.169,.274),(1,.116,.187)],'steel_dark')
    s.object(K,'K_arming_doublet','chest')

    a,b = (-.075,0,1.692),(.005,0,2.206)
    front = [(0,.188,.216,.008),(.09,.206,.229,.013),(.28,.213,.246,.019),(.49,.237,.276,.029),
             (.68,.237,.286,.026),(.83,.199,.282,.016),(.93,.151,.251,.009),(1,.111,.212,.008)]
    def cuirass_edge(t, ang):
        return -.060*(max(0,2*t-1)**2)*(max(0,cos(ang))**8) + .084*(max(0,1-2*t)**2)*(sin(ang)**2)
    s = Sculpt(); row = profile(a,b,front,-1.64,1.64,wave=cuirass_edge)
    rim = s.panel(row, 'steel', direct=X)
    s.path(rim,.023,'gold',loop=True)
    # Forged central keel and short ornamental ridges, not a decal.
    keel = [tuple(V(r[12])+X*.004) for r in row[1:-1]]
    s.path(keel,[.006,.012,.015,.014,.009,.004],'steel')
    for i in (3,5):
        for j in (2,22):
            s.ell(V(row[i][j])+X*.010,(.016,.018,.018),'gold',10,6)
    # Cast the forged wheel and eight relief flares against the local shell
    # so the ends stay seated even where the plate curves away from the keel.
    shell=BVHTree.FromPolygons(s.vertices[:len(row)*len(row[0])],s.faces[:(len(row)-1)*(len(row[0])-1)])
    def breast_at(y,z):
        hit=shell.ray_cast((.60,y,z),(-1,0,0),.65)[0]
        return hit if hit is not None else V((.236,y,z))
    boss=breast_at(0,2.011)+X*.012
    s.ell(boss,(.027,.049,.052),'gold',18,8)
    s.ell(boss+X*.015,(.012,.027,.029),'steel_dark',12,6)
    s.ell(boss+X*.022,(.010,.015,.016),'gold',10,6)
    for i in range(8):
        az=i*TAU/8; ray=V((0,cos(az),sin(az)))
        p=[]
        for j in range(4):
            t=j/3; q=boss+ray*lerp(.033,.077 if i%2==0 else .066,t)
            p.append(breast_at(q.y,q.z)+X*lerp(.010,.0015,t))
        s.path(p,[.011,.009,.0065,.0038],'gold',n=6)
    s.object(K,'K_breastplate','chest')

    # A clearly separate lower reinforcing plate. Its raised, scalloped edge
    # breaks up the broad breastplate even after the 128-pixel sprite reduction.
    s=Sculpt()
    def plackart_edge(t,g):
        c=max(0,cos(g)); f=sin(g)
        return .072*c**6*max(0,(t+.04)/.51)**2 + .019*f*f + .011*cos(5*g)*max(0,(t+.04)/.51)
    pp=profile(a,b,[(.04,.208,.241,.012),(.13,.231,.255,.013),(.29,.240,.270,.015),(.43,.249,.281,.017),
                    (.47,.249,.282,.017)],-1.51,1.51,n=29,wave=plackart_edge)
    rim=s.panel(pp,'steel_dark',.019,inner='steel_dark')
    s.path(pp[-1],.020,'gold'); s.path(pp[0],.014,'gold')
    for j in (3,8,20,25):
        s.ell(V(pp[-2][j])+X*.010,(.015,.016,.016),'gold',10,6)
    s.object(K,'K_plackart','chest')

    s = Sculpt(); rear = [(0,.165,.214),(.14,.191,.232),(.40,.200,.252),(.68,.173,.276),(.86,.153,.274),(1,.104,.212)]
    row = profile(a,b,rear,1.51,4.77,wave=lambda t,g: .08*(1-t)**4*sin(g)**2)
    rim = s.panel(row,'steel',direct=-X); s.path(rim,.015,'gold',loop=True)
    s.object(K,'K_backplate','chest')

    s = Sculpt(); a,b = (.030,0,2.099),(.057,0,2.276)
    s.tube(a,b,[(0,.148,.222),(.22,.161,.205),(.48,.138,.164),(.78,.125,.144),(1,.124,.139)],'steel_dark')
    for t, rx, ry in [(0,.155,.223),(.52,.140,.167),(.96,.126,.143)]: band(s,a,b,t,rx,ry,.008)
    s.tube(a,b,[(.70,.116,.140),(.94,.124,.139),(1,.12,.138)],'steel')
    s.object(K,'K_gorget','chest')

    s = Sculpt(); a,b = (-.090,0,1.49),(-.076,0,1.756)
    s.tube(a,b,[(0,.154,.222),(.16,.194,.248),(.49,.219,.250),(.64,.202,.241),(.87,.194,.234),(1,.185,.223)],'steel_dark')
    s.object(K,'K_pelvic_harness','pelvis')
    for j in range(3):
        s = Sculpt(); t = .13+.23*j; rx, ry = .230-j*.014, .268-j*.011
        ss = profile(a,b,[(t,rx,ry),(t+.091,rx+.008,ry+.006),(t+.248,rx-.013,ry-.010)],
                     -pi+.08,pi-.08,n=39,wave=lambda h,g:.018*cos(2*g)+.025*cos(g)**7)
        s.panel(ss,'steel_dark' if j==0 else 'steel',direct=None)
        s.path(ss[0],.009,'gold')
        s.object(K,f'K_fauld.{j+1:02d}','pelvis')
    s = Sculpt(); a,b = (-.069,0,1.66),(-.068,0,1.747)
    s.tube(a,b,[(0,.195,.226),(.13,.206,.239),(.86,.202,.239),(1,.192,.226)],'leather')
    for t in (.13,.87): band(s,a,b,t,.206,.240,.006)
    s.ell((.140,-.005,1.704),(.031,.061,.037),'gold')
    s.ell((.165,-.005,1.704),(.012,.038,.021),'steel_dark')
    for q in [-.144,-.111,.106,.14]: s.ell((.103,q,1.705),(.015,.012,.016),'gold',10,5)
    s.object(K,'K_belt','pelvis')

    for side in 'LR':
        d = 1 if side=='L' else -1
        for j in range(2):
            s = Sculpt(); a,b = (-.110,.081*d,1.43-j*.041),(-.098,.077*d,1.678-j*.066)
            row = profile(a,b,[(0,.226,.200),(.12,.257,.218),(.44,.249,.212),(.74,.225,.192),(1,.209,.181)],
                          (-.19 if d>0 else -1.45),(1.45 if d>0 else .19),n=22,
                          wave=lambda t,g: .089*(1-t)**2*((abs(g)-.48)**2))
            rim = s.panel(row,'steel_dark' if j else 'steel',direct=X)
            s.path(rim,.017,'gold',loop=True)
            for p in (row[-2][3],row[-2][-4]): s.ell(V(p)+X*.012,(.016,.018,.018),'gold',10,5)
            s.object(K,f'K_tasset.{j+1:02d}.{side}','pelvis')


def visor_rows(rows, width=1.5, n=33, keel=0.0):
    result = []
    for z, rx, ry, forward, dip, brow in rows:
        r = []
        for i in range(n):
            a = lerp(-width,width,i/(n-1))
            c = max(0,cos(a))
            # The optional keel produces a bevelled, beaked visor nose.
            ridge=max(0,1-abs(a)/.71)*keel
            r.append((.076+rx*cos(a)+forward*c**5+ridge, ry*sin(a),z+dip*c**4+brow*sin(a)**2-.10*ridge))
        result.append(r)
    return result


def helmet(K, alt):
    s = Sculpt(); c0,c1 = (.065,0,2.205),(.086,0,2.648)
    if alt:
        # Flat-topped crowned great helm, visor prism, opposed heraldic wings.
        s.tube(c0,c1,[(0,.138,.147),(.10,.175,.177),(.20,.194,.193),(.72,.190,.191),(.92,.182,.183),(1,.155,.158)],'steel',n=12,smooth=False)
        for t, rx, ry in [(.10,.176,.179),(.72,.191,.193),(.93,.183,.186)]: band(s,c0,c1,t,rx,ry,.014)
        s.ell((.048,0,2.647),(.073,.062,.028),'gold',14,8)
        for d in (-1,1):
            wing = [(-.012,.163*d,2.530),(-.123,.191*d,2.632),(-.211,.252*d,2.734),(-.279,.337*d,2.791),
                    (-.220,.303*d,2.648),(-.249,.279*d,2.619),(-.165,.245*d,2.512),(-.052,.171*d,2.487)]
            crest = (-.141,.254*d,2.579); crest2 = (-.143,.211*d,2.569)
            s.add(wing+[crest,crest2], [(i,(i+1)%len(wing),len(wing)) for i in range(len(wing))]+[(i,len(wing)+1,(i+1)%len(wing)) for i in range(len(wing))],'steel_dark')
            s.path(wing,.011,'gold',loop=True)
            for i in (1,2,3,5,6): s.path([crest,wing[i]], [.011,.006], 'gold')
        s.path([(.263,0,2.285),(.272,0,2.390),(.273,0,2.541),(.239,0,2.608),(.079,0,2.655)],.012,'gold')
        s.object(K,'K_helmet','att_helmet')
        s = Sculpt()
        rows = visor_rows([(2.283,.191,.175,.017,-.036,.014),(2.319,.206,.180,.036,-.026,.002),(2.444,.207,.181,.035,-.020,-.012),
                           (2.466,.192,.181,.022,-.010,-.022)],1.39,21,.030)
        rim=s.panel(rows,'steel_dark',direct=X); s.path(rim,.014,'gold',loop=True)
        rows = visor_rows([(2.453,.204,.184,.038,-.013,-.016),(2.492,.205,.183,.035,-.011,-.017)],1.25,23,.032)
        s.panel(rows,'eye',direct=X); s.path(rows[-1],.012,'gold')
        for d in (-1,1):
            for y in (.048,.077,.105):
                x=.298 - .5*y
                s.path([(x,d*y,2.384),(x+.006,d*y,2.411)],.006,'eye')
        s.object(K,'K_visor','att_helmet')


    else:
        base_helmet(K, c0, c1)


def shoulder(K, side, alt):
    a,b = P0[f'upper_arm.{side}']
    sg = 1 if side=='L' else -1
    center = -sg*pi/2
    bone = f'att_shoulder.{side}'
    s = Sculpt()
    if alt:
        specs = [(-.38,.080,.071),(-.25,.143,.129),(-.08,.180,.171),(.18,.187,.203),(.36,.163,.193),(.48,.145,.182)]
    else:
        specs = [(-.32,.066,.067),(-.25,.112,.110),(-.13,.154,.160),(.02,.176,.193),(.22,.179,.196),(.43,.159,.181),(.48,.142,.172)]
    def dl(t,g):
        q = g-center
        return .045*cos(q*1.36)*max(0,(t+.32)/.80)**2 + .018*(cos(q*.85)**2)
    vals = profile(a,b,specs,center-1.77,center+1.77,n=29,wave=dl)
    rim=s.panel(vals,'steel',.022,inner='steel_dark'); s.path(rim,.022 if alt else .026,'gold',loop=True)
    s.path([V(r[14])+Y*(sg*.003) for r in vals[1:-1]],.009 if alt else .005,'steel_dark' if alt else 'steel')
    for j in (2,6,22,26):
        s.ell(V(vals[-2][j])+V((.010,sg*.011,0)),(.016,.018,.016),'gold',10,6)
    if alt:
        # Forged wing/spauldron plate with a clearly different silhouette.
        ps=[(.059,.390*sg,2.177),(.082,.483*sg,2.235),(-.021,.558*sg,2.289),(-.169,.611*sg,2.241),
            (-.126,.558*sg,2.186),(-.261,.562*sg,2.155),(-.172,.509*sg,2.100),(-.219,.467*sg,2.056),(-.109,.457*sg,2.057)]
        crown=(-.045,.537*sg,2.184); inner=(-.062,.428*sg,2.139)
        s.add(ps+[crown,inner],[(i,(i+1)%len(ps),len(ps)) for i in range(len(ps))]+[(i,len(ps)+1,(i+1)%len(ps)) for i in range(len(ps))], 'steel_dark',False)
        s.path(ps,.015,'gold',loop=True)
        for j in (1,2,3,5,7): s.path([crown,ps[j]],[.015,.006],'gold')
    s.object(K,f'K_pauldron.{side}',bone)
    for i in range(3):
        t = .34+i*.155; r=.153-i*.018
        s = Sculpt()
        rr=profile(a,b,[(t,r*.91,r),(t+.10,r*1.02,r*1.04),(t+.18,r,r*1.03)],center-1.43,center+1.43,n=18,
                   wave=lambda q,g: .077*cos((g-center)*1.28)*(q+.09)+.012*cos((g-center)*4.6)*(q+.12))
        rim=s.panel(rr,'steel_dark' if i%2 else 'steel',.020,inner='steel_dark'); s.path(rr[-1],.016,'gold')
        s.object(K,f'K_pauldron_lame.{i+1:02d}.{side}',bone)


def cop(K, name, bone, point, sg, kind):
    """Visibly forged bowl with a side fan and a rim, not a separate sphere."""
    p=V(point)
    s=Sculpt()
    pulse=.117 if kind=='knee' else .100
    direction=V((.85,.53*sg,.09 if kind=='knee' else -.04)).normalized()
    hx=Z.cross(direction).normalized(); hy=direction.cross(hx).normalized()
    cap=[]
    for j in range(7):
        rr=.055+(j/6)*.945
        pts=[]
        for i in range(32):
            a=i*TAU/32
            wing = 1+.27*max(0,-sg*cos(a))**7*(rr**2)
            crown = pulse*(.53+.72*(1-rr**2)**.66)
            pts.append(p+direction*crown+hx*(pulse*rr*cos(a)*wing)+hy*(pulse*rr*sin(a)*.89))
        cap.append(pts)
    # Close the capping dome without a doubled meridian.
    s.rings(cap,'steel')
    s.path(cap[-1],.020 if kind=='knee' else .015,'gold',loop=True)
    for q in (2,14,22): s.ell(V(cap[-2][q])+direction*.011,(.015,.015,.015),'gold',10,5)
    s.object(K,name,bone)


def limbs(K,alt):
    for side in 'LR':
        sg=1 if side=='L' else -1
        u,fa,h=(f'{kind}.{side}' for kind in ('upper_arm','forearm','hand'))
        a,b=P0[u]; c,d=P0[fa]; e,f=P0[h]
        shoulder(K,side,alt)
        s=Sculpt()
        s.tube(a,b,[(.09,.099,.099),(.31,.119,.105),(.67,.096,.091),(.94,.077,.080),(1.09,.077,.076)],'steel_dark')
        s.ell(c,(.110,.096,.095),'steel_dark')
        s.object(K,f'K_arming_sleeve.{side}',u)
        s=Sculpt()
        s.tube(a,b,[(.32,.101,.103),(.42,.111,.106),(.60,.106,.098),(.74,.096,.090),(.84,.088,.084)],'steel')
        for t,rx,ry in [(.36,.105,.105),(.83,.090,.087)]: band(s,a,b,t,rx,ry,.014)
        s.object(K,f'K_rerebrace.{side}',u)
        cop(K,f'K_elbow_cop.{side}',fa,c,sg,'elbow')
        s=Sculpt()
        s.tube(c,d,[(.105,.084,.074),(.18,.100,.093),(.31,.104,.093,.013),(.53,.092,.081,.009),
                    (.77,.077,.066),(.93,.067,.065),(1.015,.065,.060)],'steel')
        for t,rx,ry in [(.17,.098,.091),(.86,.074,.069),(.997,.066,.064)]: band(s,c,d,t,rx,ry,.013)
        _,_,v1,_,_=axis_frame(c,d); s.path([mix(c,d,t)+v1*r for t,r in ((.24,.106),(.51,.104),(.82,.076))],.006,'steel')
        s.object(K,f'K_vambrace.{side}',fa)
        s=Sculpt()
        s.tube(e,f,[(-.23,.060,.062),(-.12,.076,.075),(.18,.072,.079),(.52,.072,.076),(.72,.064,.067),(.94,.046,.054)],'steel_dark',anterior=(0,0,1))
        s.tube(e,f,[(-.21,.062,.068),(-.10,.083,.080),(.09,.083,.081),(.23,.068,.076)],'steel',anterior=(0,0,1))
        band(s,e,f,-.121,.083,.083,.014,anterior=(0,0,1))
        band(s,e,f,.162,.080,.078,.012,anterior=(0,0,1))
        for i in range(4):
            c1=mix(e,f,.59)+V((.044,sg*(.042-.023*i),.044)); c2=c1+V((.040,sg*.006,-.035)); c3=c2+V((-.008,0,-.022))
            s.path([c1,c2,c3],[.017,.016,.013],'steel',n=8)
            s.ell(c2,(.011,.009,.011),'gold',10,5)
        c1=mix(e,f,.32)+V((-.006,-sg*.040,.001)); c2=c1+V((.065,-sg*.035,.024)); c3=c2+V((.022,0,-.022))
        s.path([c1,c2,c3],[.028,.026,.019],'steel_dark')
        s.object(K,f'K_gauntlet.{side}',h)

        th,sh,ft=(f'{kind}.{side}' for kind in ('thigh','shin','foot'))
        a,b=P0[th]; c,d=P0[sh]; e,f=P0[ft]
        s=Sculpt()
        s.tube(a,b,[(-.12,.128,.126),(.13,.154,.142),(.39,.142,.129),(.66,.123,.113),(.90,.105,.104),(1.04,.101,.102)],'steel_dark')
        s.object(K,f'K_arming_hose.{side}',th)
        s=Sculpt()
        center=-sg*.69
        rr=profile(a,b,[(.12,.141,.139),(.24,.166,.147),(.47,.153,.136),(.71,.133,.120),(.91,.112,.112),(.97,.103,.106)],
                  center-1.60,center+1.60,n=26,wave=lambda t,g: .030*(1-t)*cos(g-center)**5)
        rim=s.panel(rr,'steel',.022,inner='steel_dark'); s.path(rim,.016,'gold',loop=True)
        s.object(K,f'K_cuisse.{side}',th)
        s=Sculpt()
        rr=profile(a,b,[(.26,.179,.155),(.33,.181,.153),(.40,.173,.149)],center-1.27,center+1.27,n=24,
                   wave=lambda t,g:.035*cos(g-center)**5+.011*sin(5*(g-center)))
        s.panel(rr,'steel_dark',.017); s.path(rr[-1],.014,'gold')
        for p in (rr[1][4],rr[1][-5]): s.ell(V(p)+X*.008,(.015,.016,.016),'gold',9,5)
        s.object(K,f'K_cuisse_lame.{side}',th)
        s=Sculpt()
        s.ell(c,(.105,.115,.099),'steel_dark')
        s.object(K,f'K_knee_joint.{side}',sh)
        cop(K,f'K_knee_cop.{side}',sh,c,sg,'knee')
        s=Sculpt()
        s.tube(c,d,[(.061,.086,.086),(.18,.112,.102),(.32,.107,.095,.005),(.53,.085,.086,.006),(.74,.069,.073),(.95,.065,.067),(1.03,.063,.068)],'steel')
        for t,rx,ry in [(.145,.106,.098),(.85,.071,.072),(.984,.069,.069)]: band(s,c,d,t,rx,ry,.017)
        _,_,v1,_,_=axis_frame(c,d); s.path([mix(c,d,t)+v1*r for t,r in ((.18,.105),(.28,.120),(.51,.095),(.88,.073))],.009,'steel')
        q=profile(c,d,[(.24,.115,.110),(.39,.110,.100),(.60,.088,.090),(.83,.077,.077)],-.86,.86,n=20,
                  wave=lambda t,g: .018*cos(2.3*g)*(1-t))
        s.panel(q,'steel_dark',.010); s.path([r[2 if side=='R' else -3] for r in q],[.010,.011,.010,.007],'gold')
        s.object(K,f'K_greave.{side}',sh)
        s=Sculpt()
        s.tube(e,f,[(-.28,.050,.058),(-.16,.069,.073),(.05,.069,.080),(.46,.053,.081),(.75,.044,.076),(1.00,.037,.055),(1.08,.021,.036)],'steel_dark',anterior=(0,0,1))
        for j in range(5):
            t=.06+.177*j; rx=.065-.007*j; r=.084-.004*j
            rr=profile(e,f,[(t-.08,rx*.93,r*.91),(t+.02,rx*1.05,r),(t+.181,rx*.88,r*.91)],-1.42,1.42,n=14,anterior=(0,0,1))
            s.panel(rr,'steel'); s.path(rr[-1],.008,'gold')
        toe=profile(e,f,[(.89,.035,.062),(.97,.041,.063),(1.055,.031,.045),(1.107,.020,.028)],
                    -1.68,1.68,n=15,anterior=(0,0,1))
        s.panel(toe,'gold',.010); s.path(toe[0],.008,'gold')
        s.object(K,f'K_sabaton.{side}',ft)
        if K['with_stirrups']:
            s=Sculpt()
            pts=[(.132,.477*sg,.907),(.140,.530*sg,.855),(.142,.539*sg,.776),(.147,.512*sg,.731),
                 (.149,.367*sg,.725),(.145,.339*sg,.756),(.142,.346*sg,.839),(.135,.384*sg,.891)]
            ds=V((-.030,-.008*sg,.018)); pts=[V(p)+ds for p in pts]
            s.path(pts,.015,'gold',loop=True,n=10)
            s.tube(V((.098,.370*sg,.736))+ds,V((.187,.370*sg,.736))+ds,[(0,.016,.034),(.1,.019,.041),(.9,.018,.040),(1,.014,.033)],'steel_dark',anterior=(0,0,1))
            s.object(K,f'K_stirrup.{side}',ft)
            s=Sculpt()
            s.path([(-.124,.285*sg,1.565),(-.083,.336*sg,1.414),(-.032,.354*sg,1.206),(.041,.387*sg,1.028),(.100,.426*sg,.907)],.026,'leather',n=8,squash=.45)
            s.object(K,f'K_stirrup_leather.{side}','pelvis')


def cloth_weights(vertices, prefix, centers):
    keys=[f'{prefix}.{i+1:02d}' for i in range(len(centers))]
    weights={key:[] for key in keys}
    for i,p in enumerate(vertices):
        x=p[0]
        if x >= centers[0]: weights[keys[0]].append((i,1))
        elif x <= centers[-1]: weights[keys[-1]].append((i,1))
        else:
            for j in range(len(centers)-1):
                if centers[j] >= x > centers[j+1]:
                    t=(x-centers[j])/(centers[j+1]-centers[j]); t=t*t*(3-2*t)
                    weights[keys[j]].append((i,1-t)); weights[keys[j+1]].append((i,t)); break
    return weights


def cloak(K):
    # Six uneven fabric tongues: shaped into the sealed cloth, not added
    # as loose parts. Each has its own extent, width and curled terminal tip.
    tongues=((-0.94,.135,.990,.080),(-.63,.140,.670,-.085),(-.271,.186,.893,.037),
             (.095,.155,.550,-.069),(.460,.170,.804,.065),(.833,.169,.608,-.077))
    def surface(u,v):
        tip, curl=0.,0.
        for center,w,extension,turn in tongues:
            d=abs((v-center)/w)
            pulse=math.exp(-d**2.8)
            tip+=extension*pulse; curl+=turn*pulse
        # The smooth first 70% terminates in long points and deep gaps.
        x=-.122-1.594*u+.061*v*v*(1-u)-(.262*tip-.069+.014*sin(20.5*pi*v))*u**5
        width=.257+.397*sin(pi*.69*u)+.011*u
        # The near-side panel sits slightly farther aft so it clears the
        # inboard fold that gives the couched lance its clearance.
        uc=.685 if v<0 else .586
        window=math.exp(-((u-uc)/.247)**8-((abs(v)-.438)/.317)**10)
        trailing=sin(pi*.68*u)
        # Lengthwise ribs become deeper as tension leaves the shoulder.
        main=3.48*pi*v-4.58*u+.33*sin(4.1*u)+.70
        small=6.7*pi*v-5.1*u-.47
        drift=-.171*u**1.58 + .053*sin(4.55*u)*u
        y=v*width+drift
        y+=(.101*trailing*sin(main+1.57)*max(.26,abs(v))+.035*u*sin(small+.51))*(1-.96*window)
        rise=.245*sin(pi*.93*u)-.088*u
        fall=(.056+.650*(1-math.exp(-4*u)))*abs(v)**1.31
        roll=(.020+.140*trailing)*sin(main)+(.015+.057*u)*sin(small)
        roll+=(.014+.032*u)*sin(10.9*pi*v-7.7*u+.98)
        z=2.176+rise-fall+roll-.053*v*u+.082*sin(10.8*u+3.42*v)*u*u
        # A smooth diagonal fabric plane carries undistorted embroidery.
        panel=2.188+rise-.745*abs(v)**1.12-.039*v*u+.016*sin(6.2*u-3.4*v)
        z=lerp(z,panel,.956*window)
        take=max(0.,(abs(v)-.653)/.347)
        tr=take*take*(3-2*take)
        turn=(sin(pi*.82*u)**.82)*tr*(.78+.22*sin(7.2*u+2.2*v))*(1-.89*window)
        y-=math.copysign(.224*turn,v)
        z+=.210*turn-.062*(take**.74)*u+curl*u**4
        if v<0:
            run=math.exp(-((u-.682)/.246)**6)
            z-=run*(.106*tr+.117*turn)
        # Inboard fold where the cape passes the butt of the couched lance.
        relief=math.exp(-(((-x)-.541)/.467)**8)*max(0.,-v)**.86
        y+=.352*relief
        z+=.070*relief
        if v<0:
            notch=math.exp(-((u-.564)/.120)**4-((v+.731)/.158)**4)
            y+=.151*notch
            z+=.031*notch
        return (x,y,z)
    s=Sculpt(); n,m=64,40
    rows=[[surface(i/m,lerp(-1,1,j/n)) for j in range(n+1)] for i in range(m+1)]
    s.panel(rows,'cloak',.017,'cloak_lining')
    # Face-corner UVs isolate one contiguous patch on each side. All other
    # faces are wholly outside 0..1 rather than interpolating through it.
    j0,j1=6,23
    outer_vertices=(m+1)*(n+1)
    def uv(poly,idx):
        if poly.material_index!=0 or any(k>=outer_vertices for k in poly.vertices):
            return (-4.,-4.)
        ij=[divmod(k,n+1) for k in poly.vertices]
        i0,i1=(21,35) if ij[0][1]<n//2 else (17,31)
        if not all(i0<=i<=i1 and j0<=abs(j-n//2)<=j1 for i,j in ij): return (-4.,-4.)
        i,j=divmod(idx,n+1)
        return ((i-i0)/(i1-i0), (j1-abs(j-n//2))/(j1-j0))
    shoulder_roll=[V(p)+V((.004,0,.009)) for p in rows[0][::2]]
    s.path(shoulder_roll,[.020+.020*sin(pi*i/(len(shoulder_roll)-1)) for i in range(len(shoulder_roll))],'cloak',n=8,squash=.88)
    # The raised, skinned gold hem follows exactly the same bones as the cloth.
    hem=[V(row[0]) for row in rows[3:-1]]+[V(p) for p in rows[-1]]+[V(row[-1]) for row in reversed(rows[3:-1])]
    hem=[p+Z*.004 for p in hem]
    radii=[.0105+.0022*sin(i*.72)**2 for i in range(len(hem))]
    radii[:3]=[.003,.006,.009]; radii[-3:]=[.009,.006,.003]
    s.path(hem,radii,'gold',n=7,squash=.60)
    centers=(-.228,-.673,-1.177,-1.645)
    s.object(K,'K_cloak',skin=cloth_weights(s.vertices,'cloak',centers),uv=uv)

    # Shoulder mantling and gilded paired cloak clasps remain fixed to cuirass.
    s=Sculpt()
    for d in (-1,1):
        pts=[(-.259,d*.243,2.132),(-.179,d*.235,2.171),(-.107,d*.209,2.208),(-.023,d*.204,2.217),
             (.070,d*.204,2.178),(.166,d*.196,2.137),(.204,d*.176,2.121)]
        s.path(pts,[.040,.051,.045,.036,.034,.027,.022],'cloak',n=12,squash=.72)
        s.ell((.206,d*.174,2.126),(.029,.038,.035),'gold',18,10)
        s.ell((.229,d*.174,2.127),(.012,.018,.019),'steel_dark',12,6)
    # A short, pleated scarlet mantlet across the throat ends in the cape's
    # clasp points. Its gold lower seam stays visible facing directly forward.
    rows=[]
    for i in range(8):
        t=i/7; row=[]
        for j in range(25):
            v=lerp(-1,1,j/24); w=1-v*v
            x=.188+(.093-.030*t)*w+.012*sin(t*5.5*pi+.55*v)*w
            y=v*(.180-.013*t)+.007*sin(pi*t)*w
            z=2.132+.026*abs(v)-(.113-.060*abs(v))*t
            z+=.047*(1-t)*w+.011*cos(5.5*pi*t+.8*v)*w
            row.append((x,y,z))
        rows.append(row)
    s.panel(rows,'cloak',.016,'cloak_lining',direct=X)
    s.path([V(p)+X*.004 for p in rows[-1]],.010,'gold')
    s.object(K,'K_mantle_clasps','chest',uv=lambda poly,idx:(-4.,-4.))


def feather(s, start, fwd, breadth, high, phase, thickness=1, curl=0.0, depth=.044):
    # Long low locks with rounded roots and independent hooked, tapering tips.
    # The early loft fills the brush before it narrows into the aft strands.
    o=V(start)
    rows=[]
    for j in range(17):
        t=j/16
        arch=sin(pi*.92*t**(.73+.09*sin(phase)))
        tip=max(0.,(t-.65)/.35)**1.55
        q=V((o.x-fwd*(t+.04*sin(pi*t)), .64*(o.y+breadth*t**.85+.018*sin(t*pi*2.2+phase)*t+.058*t**1.3),
             o.z+(high+.006)*arch-.034*t*t+.009*sin(t*pi*3.1+phase)*t+curl*tip))
        spread=(max(.001,sin(pi*(.045+.951*t)))**.70)*(1-.37*t)*thickness
        spread*=1+.105*sin(t*8*pi+phase)*t
        ry=.03776*spread; rz=depth*spread
        rows.append([q+Y*(ry*cos(i*TAU/10)) + Z*(rz*sin(i*TAU/10)) for i in range(10)])
    s.rings(rows,'plume')


def plume(K,alt):
    s=Sculpt()
    # Five plumed locks, each built around a body strand and finer, offset
    # strands. Root sections overlap inside the crest socket.
    locks=((.71,-.127,.071,-.023),(.66,-.074,.082,.035),(.78,-.020,.075,-.011),
           (.69,.061,.069,.027),(.75,.137,.059,-.029))
    for i,(length,wide,high,curl) in enumerate(locks):
        for j,(dl,dw,dh,width,dc) in enumerate(((0,0,0,1.27,0),(.045,-.022,-.012,.56,-.019),
                    (-.080,.034,-.014,.68,.030),(.027,.027,-.021,.49,-.013))):
            feather(s,(.060 if not alt else .048,(i-2)*.014+(j-1.5)*.007,2.672 if not alt else 2.649),
                    (length+dl)*(.845 if alt else 1),wide+dw,high+dh+(.014 if alt else 0),i*1.65+j*.26,
                    width,curl+dc,.038 if alt else .044)
    for j in range(3):
        feather(s,(.071,-.022+j*.022,2.674 if not alt else 2.648),.56+.045*j,.039*(j-1),
                .091-.010*j+(.014 if alt else 0),.7*j,.94,.013,.038 if alt else .044)
    s.object(K,'K_plume',skin=cloth_weights(s.vertices,'plume',(.037,-.289,-.659)))


def lance(K):
    s=Sculpt(); p=GRIP_SCULPT
    a,b=p-LANCE_AXIS*1.180,p+LANCE_AXIS*LANCE_REACH
    e=b-LANCE_AXIS*.494
    s.tube(a,e,[(0,.023,.023),(.028,.033,.033),(.11,.035,.035),(.30,.034,.034),(.59,.033,.033),(.85,.024,.024),(1,.021,.021)],
           'lance_shaft',n=20,anterior=(0,0,1))
    for t,r,w in [(0,.023,.014),(.20,.035,.012),(.28,.035,.014),(.33,.034,.010),(.41,.033,.009),
                  (.54,.033,.009),(.73,.029,.009),(.90,.024,.009),(.997,.023,.015)]:
        band(s,a,e,t,r,r,w*.48,anterior=(0,0,1))
    g0,g1=p+LANCE_AXIS*.078,p+LANCE_AXIS*.223
    s.tube(g0,g1,[(0,.059,.059),(.14,.078,.078),(.38,.074,.074),(.78,.053,.053),(1,.034,.034)],
           'steel_dark',n=28,anterior=(0,0,1))
    band(s,g0,g1,.18,.078,.078,.010,anterior=(0,0,1)); band(s,g0,g1,.84,.048,.048,.007,anterior=(0,0,1))
    _,_,u,v,_=axis_frame(e,b,(0,.51,.86))
    rows=[]
    for t,w,h in [(0,.023,.021),(.12,.029,.022),(.20,.055,.024),(.35,.050,.020),(.76,.021,.010),(1,.001,.001)]:
        c=mix(e,b,t)
        rows.append([c+u*w,c+v*h,c-u*w,c-v*h])
    s.rings(rows,'lance_tip',False)
    s.object(K,'K_lance','att_hand.R')


def build(root,H,opts=None):
    opts=opts or {}
    K={'rig':make_rider(root,H), 'root':root, 'offsets':opts.get('offsets',{}), 'armour':opts.get('armour','base'),
       'with_stirrups':opts.get('rider_stirrups',True)}
    alt=K['armour']=='alt'
    torso(K); helmet(K,alt); limbs(K,alt); cloak(K); plume(K,alt); lance(K)
    K['rest']={pb.name:pb.bone.matrix_local.copy() for pb in K['rig'].pose.bones}
    K['invrest']={n:m.inverted() for n,m in K['rest'].items()}
    # Scale the calibrated mounted assembly about the fixed saddle seat.
    pivot=V(common.SADDLE)
    change=Matrix.Translation(pivot) @ Matrix.Scale(MODEL_SCALE,4) @ Matrix.Translation(-pivot)
    rig=K['rig']; rig.matrix_world=rig.matrix_world @ change
    bpy.context.view_layer.update()
    K['rein_grip_world']=rig.matrix_world @ REIN_GRIP
    return K


def base_helmet(K, c0, c1):
        s = Sculpt()
        sections=((2.207,.038,.115,.115),(2.249,.034,.148,.143),(2.326,.028,.167,.160),
                  (2.440,.022,.176,.174),(2.491,.020,.177,.176),(2.548,.010,.162,.162),
                  (2.605,-.005,.120,.139),(2.644,-.019,.064,.083),(2.660,-.021,.034,.044))
        rings=[]
        for z,cx,rx,ry in sections:
            row=[]
            for i in range(16):
                a=i*TAU/16; ca,sa=cos(a),sin(a)
                x=cx+rx*math.copysign(abs(ca)**.87,ca)
                y=ry*math.copysign(abs(sa)**.86,sa)
                row.append((x,y,z+.017*max(0.,ca)-.024*max(0.,-ca)**7))
            rings.append(row)
        s.rings(rings,'steel',False)
        s.path(rings[1][3:14],.012,'gold',n=7)
        for d in (-1,1):
            s.path([(rings[i][4][0]-.054,d*(rings[i][4][1]-.005),rings[i][4][2]) for i in range(2,7)],
                   [.004,.009,.010,.007,.002],'steel_dark',n=6)
        crest=[(.110,0,2.632),(.043,0,2.655),(-.020,0,2.643),(-.093,0,2.616),(-.125,0,2.588),(-.158,0,2.543)]
        s.path(crest,[.013,.020,.025,.024,.019,.009],'gold',n=12)
        s.path([(.248,0,2.563),(.229,0,2.584),(.195,0,2.607),(.154,0,2.632),(.105,0,2.652)],.007,'gold')
        s.ell((.055,0,2.647),(.072,.081,.051),'steel_dark',18,9)
        s.path([(.047+.060*cos(i*TAU/24),.081*sin(i*TAU/24),2.654+.017*cos(i*TAU/24)) for i in range(24)],.015,'gold',loop=True)
        for d in (-1,1):
            s.ell((.038,d*.174,2.455),(.044,.014,.050),'steel_dark')
            s.ell((.038,d*.185,2.455),(.024,.013,.026),'gold')
        s.object(K,'K_helmet','att_helmet')
        s = Sculpt()
        chin = visor_rows([(2.299,.142,.139,.012,-.069,.024),(2.341,.184,.155,.059,-.053,.014),
                           (2.412,.194,.170,.073,-.027,.011),(2.449,.178,.179,.047,-.011,.007)],1.53,29,.048)
        rim=s.panel(chin,'steel',direct=X); s.path(rim,.013,'gold',loop=True)
        s.path([V(r[len(r)//2])+X*.001 for r in chin],[.004,.009,.010,.004],'steel_dark')
        upper = visor_rows([(2.499,.182,.185,.050,-.009,-.014),(2.532,.183,.181,.039,0,-.018),
                            (2.562,.144,.168,.025,.012,-.020),(2.588,.115,.153,.006,.020,-.017)],1.43,29,.030)
        s.panel(upper,'steel',direct=X)
        s.path(upper[0],.014,'gold')
        eyes = visor_rows([(2.451,.182,.182,.054,-.013,.005),(2.496,.185,.184,.055,-.009,-.011)],1.52,29,.042)
        s.panel(eyes,'eye',direct=X)
        for d in (-1,1):
            for i in range(3):
                q = 19+i*2 if d==1 else 9-i*2
                a = V(chin[2][q])+V((.003,.003*d,-.020-i*.004))
                s.path([a,a+V((-.004,0,.027))],.0045,'steel_dark',n=6)
        s.object(K,'K_visor','att_helmet')


def xform(q, m, p):
    ans=q.to_matrix().to_4x4() @ m
    ans.translation=p
    return ans


def two_link(a, wrist, pole, la, lb):
    """A stateless 2-link IK solution in knight rest coordinates."""
    a,wrist,pole=V(a),V(wrist),V(pole)
    heading=(wrist-a).normalized()
    dist=max(abs(la-lb)+.002,min(la+lb-.002,(wrist-a).length))
    elbow_axis=pole-a
    elbow_axis=(elbow_axis-heading*heading.dot(elbow_axis)).normalized()
    side=(la*la-lb*lb+dist*dist)/(2*dist)
    return a+heading*side+elbow_axis*math.sqrt(max(0,la*la-side*side)), a+heading*dist


def attack_curve(t, values):
    q=max(0.,min(7.,t*8))
    i=int(q)
    r=q-i
    return lerp(values[i],values[min(7,i+1)],r*r*(3-2*r))


def pose(K,H,anim,t):
    """Pose ride, two-link limbs and breath/combat cloth without keyframe history."""
    rig=K['rig']; pb=rig.pose.bones; rest=K['rest']; inv=K['invrest']; goals={}
    a=TAU*(t%1.0) if anim!='rest' else 0.0
    move=0.0 if anim=='rest' else 1.0
    bpy.context.view_layer.update()
    to_root=K['root'].matrix_world.inverted() @ rig.matrix_world
    saddle=H['rig'].pose.bones['att_saddle']
    saddle_delta=saddle.matrix.to_quaternion() @ saddle.bone.matrix_local.to_quaternion().inverted()
    tangent=saddle_delta @ X
    pitch=math.atan2(-tangent.z,max(.01,tangent.x))
    wind=attack_curve(t,(.02,.29,.64,1,0,0,0,0)) if anim=='attack' else 0.
    hit =attack_curve(t,(0,0,0,0,1,.88,.25,0)) if anim=='attack' else 0.

    def natural(n):
        par=pb[n].parent
        return goals[par.name] @ inv[par.name] @ rest[n] if par else rest[n].copy()

    def set_goal(n,m):
        pb[n].matrix_basis=natural(n).inverted() @ m
        goals[n]=m

    def rotate(n,q=None,shift=(0,0,0)):
        m=natural(n)
        if q is not None: m=xform(q,m,m.translation+V(shift))
        else: m.translation += V(shift)
        set_goal(n,m)

    def framed(n,q,p=None):
        set_goal(n,xform(q,rest[n],natural(n).translation if p is None else p))

    def aim(n,a,b):
        old=rest[n].to_quaternion() @ Y
        q=old.rotation_difference((b-a).normalized())
        framed(n,q,a)

    sway=sin(a-.5)*move
    rock=sin(a+.8)*move
    rotate('pelvis',Quaternion(X,.019*sway),(.006*rock,.004*sway,0))
    give=move if anim=='gallop' else 0.
    lean=.075+(.039+.024*give)*rock-.57*pitch-.200*wind+.274*hit
    spin=(.026+.010*give)*sway-.294*wind+.052*hit
    rotate('chest',Quaternion(Z,spin) @ Quaternion(Y,lean) @ Quaternion(X,-(.023+.009*give)*sway))
    framed('head',Quaternion(Z,.035*sway-.132*wind+.042*hit) @ Quaternion(Y,-.88*pitch+.018*rock+.025*hit))
    rotate('att_helmet')

    # Keep the heels down and at the leathers; movement is largely knee give.
    for side in 'LR':
        s=1 if side=='L' else -1
        th,sh,ft=(f'{n}.{side}' for n in ('thigh','shin','foot'))
        hip=natural(th).translation
        heel=V(P[ft][0])+V((.003*rock,0,.002*sway))
        k,w=two_link(hip,heel,V(P[sh][0])+V((.03*hit,.027*s*rock,0)),
                     (V(P[th][1])-V(P[th][0])).length,(V(P[sh][1])-V(P[sh][0])).length)
        aim(th,hip,k); aim(sh,k,w); framed(ft,Quaternion(Y,.017*rock),w)

    for side in 'LR':
        s=1 if side=='L' else -1
        up,fr,hn=(f'{n}.{side}' for n in ('upper_arm','forearm','hand'))
        shoulder_pos=natural(up).translation
        if s==-1:
            # The shortened rider still carries the underarm shaft clear of
            # the nearer, higher poll in profile. Change the whole hand IK
            # target, never slide the shaft out of the gauntlet.
            grip=GRIP+V((.013*rock-.223*wind+.300*hit,-.010-.013*sway-.028*wind-.022*hit,
                         .173+.019*rock+.109*wind+.024*hit))
            # The strike stays on its own side of the neck. The vamplate and
            # hand are one transform; launch energy comes from the hips/chest.
            hand_q=(Quaternion(Z,-.013*sway-.065*wind-.015*hit)
                    @ Quaternion(Y,-.114+.020*rock-.212*wind+.036*hit+.57*pitch))
            local_tip=grip + (hand_q @ LANCE_AXIS)*LANCE_REACH
            endpoint=to_root @ local_tip
            # Different valid horses can make slightly different saddle
            # translations. Keep the blade inside the sprite envelope.
            rad=math.hypot(endpoint.x,endpoint.y)
            if rad>2.925:
                dx=to_root.to_3x3() @ X
                qa=dx.x*dx.x+dx.y*dx.y
                qd=endpoint.x*dx.x+endpoint.y*dx.y
                shorten=(qd-math.sqrt(max(0.,qd*qd-qa*(rad*rad-2.925**2))))/max(.01,qa)
                grip.x-=shorten; local_tip.x-=shorten
            if endpoint.z>3.35:
                drop=(endpoint.z-3.35)/MODEL_SCALE
                grip.z-=drop; local_tip.z-=drop
            # In a north silhouette the high camera stacks the world-space
            # height of the raised lance on top of its projected X distance.
            # Leave room for the ink radius without changing pose by heading.
            for elevation in (common.ELEV_ACE,common.ELEV_HIGH):
                e=math.radians(elevation); ce,se=cos(e),sin(e)
                endpoint=to_root @ local_tip
                proj=math.hypot(endpoint.x,endpoint.y)*se+(endpoint.z-common.AIM_Z)*ce
                slop=(common.ORTHO*.5-.072)
                if proj>slop:
                    d=proj-slop
                    ease=min(1.,d/.022); ease=ease*ease*(3-2*ease)
                    spread=min(.081,.025*ease+d*.35)
                    grip.y-=spread; local_tip.y-=spread
                    lo,hi=0.,.65
                    for _ in range(15):
                        mid=(lo+hi)*.5
                        p=to_root @ (local_tip-X*mid)
                        if math.hypot(p.x,p.y)*se+(p.z-common.AIM_Z)*ce>slop: lo=mid
                        else: hi=mid
                    grip.x-=hi; local_tip.x-=hi
            wrist=grip+hand_q @ (V(P[hn][0])-GRIP)
            pole=V(P[fr][0])+V((-.062*wind+.092*hit,-.043*wind-.027*hit,-.032*hit))
        else:
            hand_q=Quaternion(Z,-.14-.08*wind+.03*sway) @ Quaternion(Y,.025*rock)
            wrist=V(P[hn][0])+V((.020*rock+.024*hit,.009*sway,.019*rock-.009*wind-.026*hit))
            pole=V(P[fr][0])+V((-.035*wind+.054*hit,.012*wind+.018*hit,-.020*hit))
        pole+=give*V((.023*sin(a-.6*s),s*.017*sin(a+.3),.018*sin(a-1.3*s)))
        e,w=two_link(shoulder_pos,wrist,pole,(V(P[up][1])-V(P[up][0])).length,(V(P[fr][1])-V(P[fr][0])).length)
        aim(up,shoulder_pos,e); rotate(f'att_shoulder.{side}')
        aim(fr,e,w); framed(hn,hand_q,w)
    rotate('att_hand.R')
    # Optional exact hand anchor for a horse that supports updating its reins
    # after both poses. The knight itself only requires the saddle contract.
    K['rein_grip_world']=rig.matrix_world @ goals['hand.L'] @ inv['hand.L'] @ REIN_GRIP

    # Keep the anchored leading cloth at its chest position, then propagate
    # lateral/vertical waves down the remaining chain. This also keeps the
    # cape from pitching into a flagpole during the forward attack lean.
    framed('cloak.01',Quaternion(Z,-.027*wind+.019*sway) @ Quaternion(Y,.019*rock-.12*pitch+.024*hit))
    for i in range(2,5):
        ph=a-1.13*i
        rotate(f'cloak.{i:02d}',Quaternion(X,(.084+.019*give)*sin(ph-.66)*move)
               @ Quaternion(Y,(.050+.011*i+.010*give)*sin(ph)*move+.024*hit*sin(i))
               @ Quaternion(Z,(.039+.013*give)*sin(ph+1.04)*move-.017*wind))
    for i in range(1,4):
        ph=a-1.36*i
        rotate(f'plume.{i:02d}',Quaternion(Y,(.040+.015*i)*sin(ph+.31)*move+.045*hit*sin(i*.86))
               @ Quaternion(Z,(.028+.014*i)*sin(ph-1.4)*move-.029*wind))

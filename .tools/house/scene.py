"""
Cut-away of a two-level flat at dusk for the home page of Obwodnik.
Builds the rooms and furniture, then renders one dark base picture and one picture per lamp group,
plus the camera projection of every cable. 
Usage: python scene.py <out dir> <width> <samples> [lamp names]. The site uses 2400 and 200.
back() builds the back wall of a room with an optional window (x0, x1, z0, z1), part() a partition
with a doorway from d0 to d1, and WIRES holds the cable runs from the consumer unit to every lamp.
Furniture and textures from polyhaven.com (CC0); the rest is modelled here.
"""
import bpy, os, sys, math, json, random
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

OUT, W, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection; random.seed(4)
D = 3.4; H = 2.6; SL = .26; Z2 = H + SL; TOP = Z2 + H; X = (0, 3.1, 6.5, 10.8)

def link(o): col.objects.link(o); return o
def mat(name, rgb=(.8, .8, .8), rough=.6, metal=0, tex=None, scale=1, tint=None, coat=0, emit=None, power=0, trans=0, bump=.35, rot=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Transmission Weight'].default_value = trans
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = power
    if tex:
        g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/scale,)*3; mp.inputs['Rotation'].default_value = (0, 0, rot); l.new(g.outputs['Position'], mp.inputs['Vector'])
        for k, sock in (('col', 'Base Color'), ('rough', 'Roughness'), ('nor', 'Normal')):
            p = f'{HERE}/tex/{tex}_{k}.jpg'
            if not os.path.exists(p): continue
            t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p, check_existing=True); t.projection = 'BOX'; t.projection_blend = .1; l.new(mp.outputs[0], t.inputs[0])
            if k != 'col': t.image.colorspace_settings.name = 'Non-Color'
            if k == 'nor':
                nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = bump; l.new(t.outputs[0], nm.inputs['Color']); l.new(nm.outputs[0], b.inputs['Normal'])
            elif k == 'col' and tint:
                mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; l.new(t.outputs[0], mx.inputs['A']); mx.inputs['B'].default_value = (*tint, 1); l.new(mx.outputs['Result'], b.inputs['Base Color'])
            else: l.new(t.outputs[0], b.inputs[sock])
    return m

WALL = mat('wall', (.80, .79, .76), .85); CUT = mat('cut', (.36, .37, .38), .9); OUTW = mat('outw', (.70, .70, .69), .9)
SAGE = mat('sage', (.30, .38, .33), .85); CLAY = mat('blue', (.20, .27, .34), .85)
OAKF = mat('floor', tex='laminate_floor_02', scale=2.2, tint=(1, .95, .88)); PARQ = mat('parq', tex='herringbone_parquet', scale=1.8, tint=(1, .97, .92))
TILE = mat('tile', tex='long_white_tiles', scale=1.3, bump=.6); BATHF = mat('bathf', tex='large_floor_tiles_02', scale=2.0, tint=(.75, .78, .8))
OAK = mat('oak', tex='oak_veneer_01', scale=1.4, rough=.45); WHITE = mat('white', (.82, .82, .80), .35); GLOSS = mat('gloss', (.9, .9, .9), .12, coat=.5)
GREEN = mat('green', (.085, .16, .13), .45); BLACK = mat('black', (.015, .016, .018), .35); STEEL = mat('steel', (.62, .63, .64), .28, 1); CHROME = mat('chrome', (.85, .85, .86), .08, 1)
GLASSB = mat('glassb', (.01, .012, .015), .06, coat=1); LINEN = mat('linen', (.70, .67, .61), .95); SOFA = mat('sofa', (.17, .23, .25), .95); MUST = mat('must', (.62, .33, .06), .9)
RUG = mat('rug', (.50, .47, .42), 1); BRASS = mat('brass', (.75, .55, .28), .25, 1); DUVET = mat('duvet', (.78, .78, .76), .95); MARBLE = mat('marble', tex='marble_01', scale=2)
GROUND = mat('ground', (.085, .105, .125), .36)

def box(a, b, m, bev=.004, name='box', seg=2):
    me = bpy.data.meshes.new(name); x0, y0, z0 = a; x1, y1, z1 = b; c = Vector(((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)); h = ((x1-x0)/2, (y1-y0)/2, (z1-z0)/2)
    v = [(sx*h[0], sy*h[1], sz*h[2]) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); me.materials.append(m)
    o = link(bpy.data.objects.new(name, me)); o.location = c
    if bev:
        q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = seg; q.limit_method = 'NONE'
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new('w', 'WEIGHTED_NORMAL')
    return o
def soft(a, b, m, r=.06, puff=.0):
    o = box(a, b, m, r, 'soft', 5)
    if puff:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
        t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = .35; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = puff; d.texture_coords = 'GLOBAL'
    return o
def cyl(p, r, h, m, r2=None, seg=48, axis='z', bev=0, cap=True):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, end_fill_type='NGON' if cap else 'NOTHING')
    o = bpy.context.object; o.data.materials.append(m)
    if axis == 'x': o.rotation_euler = (0, math.pi/2, 0)
    if axis == 'y': o.rotation_euler = (math.pi/2, 0, 0)
    for q in o.data.polygons: q.use_smooth = len(q.vertices) == 4
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; q.limit_method = 'ANGLE'
    return o
def ball(p, r, m, s=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(m)
    for q in o.data.polygons: q.use_smooth = True
    return o
def rod(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b-a; o = cyl((a+b)/2, r, d.length, m, seg=12); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def picture(x, z, w, h, k):
    box((x-w/2, D-.03, z-h/2), (x+w/2, D-.002, z+h/2), BLACK, .003); box((x-w/2+.015, D-.033, z-h/2+.015), (x+w/2-.015, D-.029, z+h/2-.015), WHITE, 0)
    a, b, c = ((MUST, SOFA, SAGE), (GREEN, MUST, CLAY), (SOFA, LINEN, MUST))[k]
    cyl((x-w*.05, D-.035, z+h*.14), w*.22, .003, a, axis='y'); box((x-w*.32, D-.037, z-h*.32), (x+w*.12, D-.034, z-h*.02), b, 0); box((x-w*.02, D-.039, z-h*.32), (x+w*.32, D-.036, z+h*.06), c, 0)
def model(name, loc, rot=0, s=1, tint=None):
    bpy.ops.object.select_all(action='DESELECT'); bpy.ops.import_scene.gltf(filepath=f'{HERE}/models/{name}/{name}.gltf')
    new = list(bpy.context.selected_objects); e = link(bpy.data.objects.new(name, None))
    for o in new:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, math.radians(rot)); e.scale = (s,)*3; return e

T = .22; P = .12
def back(x0, x1, z, m, win=None):
    if not win: box((x0, D, z), (x1, D+T, z+H), m, 0); return
    a, b, c, d = win; box((x0, D, z), (a, D+T, z+H), m, 0); box((b, D, z), (x1, D+T, z+H), m, 0); box((a, D, z), (b, D+T, z+c), m, 0); box((a, D, z+d), (b, D+T, z+H), m, 0)
    f = .05
    for p, q in (((a, z+c), (a+f, z+d)), ((b-f, z+c), (b, z+d)), ((a, z+c), (b, z+c+f)), ((a, z+d-f), (b, z+d)), (((a+b)/2-.02, z+c), ((a+b)/2+.02, z+d))): box((p[0], D+.08, p[1]), (q[0], D+.14, q[1]), WHITE, .003)
    box((a-.05, D-.12, z+c-.035), (b+.05, D+.08, z+c), WHITE, .006)
back(X[0], X[1], 0, WALL, (.35, 1.25, 1.15, 2.15)); back(X[1], X[2], 0, WALL); back(X[2], X[3], 0, SAGE, (9.4, 10.4, .75, 2.2))
back(X[0], X[1], Z2, TILE); back(X[1], X[2], Z2, WALL, (3.95, 4.8, .9, 2.2)); back(X[2], X[3], Z2, CLAY)
for z in (0, Z2):
    box((-T, 0, z), (0, D+T, z+H), OUTW, 0); box((X[3], 0, z), (X[3]+T, D+T, z+H), OUTW, 0)
box((-.004, .004, Z2), (.012, D, Z2+H), TILE, 0)
def part(x, z, d0, d1, dh=2.05):
    for a, b in ((0, d0), (d1, D)): box((x-P/2, a, z), (x+P/2, b, z+H), WALL, 0)
    box((x-P/2, d0, z+dh), (x+P/2, d1, z+H), WALL, 0)
    for y in (d0, d1): box((x-P/2-.012, y-.03, z), (x+P/2+.012, y+.03, z+dh+.03), WHITE, .004)
    box((x-P/2-.012, d0, z+dh-.03), (x+P/2+.012, d1, z+dh+.03), WHITE, .004)
part(X[1], 0, .7, 1.65); part(X[2], 0, .6, 2.0, 2.2); part(X[1], Z2, .55, 1.4); part(X[2], Z2, .55, 1.4)
box((X[1]+P/2+.001, .55+.0, Z2), (X[1]+P/2+.002, .56, Z2+.01), WHITE, 0)
hole = (3.75, X[2]-P/2, 2.42, D)
def slab(z, h, cut=True):
    a = (-T, 0, z); b = (X[3]+T, D+T, z+h)
    if not cut: box(a, b, CUT, 0); return
    box(a, (hole[0], b[1], z+h), CUT, 0); box((hole[1], 0, z), b, CUT, 0); box((hole[0], 0, z), (hole[1], hole[2], z+h), CUT, 0); box((hole[0], D, z), (hole[1], D+T, z+h), CUT, 0)
slab(-.3, .3-.02, False); slab(H, SL-.02); slab(TOP, .24, False)
for x0, x1 in zip(X, X[1:]):
    a = x0+P/2 if x0 else 0; b = x1-P/2 if x1 < X[3] else X[3]
    if x0 != X[1]: box((a, .004, H-.01), (b, D, H-.001), WALL, 0)
    box((a, .004, TOP-.01), (b, D, TOP-.001), WALL, 0)
box((X[1]+P/2, .004, H-.01), (X[2]-P/2, hole[2], H-.001), WALL, 0)
box((0, .0, -.02), (X[1], D, 0), BATHF, 0); box((X[1], 0, -.02), (X[3], D, 0), OAKF, 0)
box((0, 0, Z2-.02), (X[1], D, Z2), BATHF, 0); box((X[2], 0, Z2-.02), (X[3], D, Z2), PARQ, 0); box((X[1], 0, Z2-.02), (X[2], hole[2], Z2), PARQ, 0); box((X[1], hole[2], Z2-.02), (hole[0], D, Z2), PARQ, 0)
for z, a, b in ((0, X[1]+.06, X[2]-.06), (0, X[2]+.06, X[3]), (Z2, X[2]+.06, X[3])): box((a, D-.014, z), (b, D, z+.08), WHITE, .003)
box((-T-.12, -.1, TOP+.24), (X[3]+T+.12, D+T+.1, TOP+.33), OUTW, .01)

N = 14; RUN = .225; x0 = 3.32
for i in range(N):
    z = (i+1)*Z2/(N+1); box((x0+i*RUN-.02, 2.5, z-.045), (x0+(i+1)*RUN+.01, D-.01, z), OAK, .004)
for y in (2.49, D-.035):
    me = bpy.data.meshes.new('str'); k = Z2/(N+1); a = [(x0, 0), (x0+.2, 0), (x0+N*RUN, Z2-k-.22), (x0+N*RUN, Z2-.02), (x0, k-.0)]
    v = [(x, y+dy, z) for dy in (0, .03) for x, z in a]; n = len(a)
    me.from_pydata(v, [], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]); me.materials.append(WHITE); link(bpy.data.objects.new('str', me))
rod((x0+.1, 2.5, 1.02), (x0+N*RUN, 2.5, Z2+.9), .018, OAK)
for i in range(0, N): rod((x0+(i+.5)*RUN, 2.5, (i+1)*Z2/(N+1)), (x0+(i+.5)*RUN, 2.5, 1.02+(i+.1)*(Z2-.12)/(N-.4)), .007, BLACK)
rod((hole[0], 2.4, Z2+.95), (hole[1]-.75, 2.4, Z2+.95), .018, OAK); rod((hole[0], 2.4, Z2+.95), (hole[0], D, Z2+.95), .018, OAK)
for i in range(18): rod((hole[0]+i*(hole[1]-.75-hole[0])/17, 2.4, Z2), (hole[0]+i*(hole[1]-.75-hole[0])/17, 2.4, Z2+.95), .007, BLACK)

BX, BZ = 5.82, 1.42
box((BX-.26, D-.09, BZ-.36), (BX+.26, D, BZ+.36), BLACK, .012); box((BX-.225, D-.094, BZ-.325), (BX+.225, D-.088, BZ+.325), CLAY, .004)
for r in (.18, 0, -.18):
    box((BX-.2, D-.12, BZ+r-.055), (BX+.2, D-.09, BZ+r+.055), GLOSS, .004)
    for i in range(9): box((BX-.187+i*.043, D-.135, BZ+r-.018), (BX-.16+i*.043, D-.115, BZ+r+.022), MUST if (i, r) == (0, .18) else BLACK, .002)
box((5.2, 2.95, .0), (6.35, 3.3, .42), WHITE, .006); box((5.2, 2.93, .42), (6.35, 3.32, .45), OAK, .004)
for i in (1, 2): box((5.2+i*.383-.002, 2.945, .02), (5.2+i*.383+.002, 2.951, .41), BLACK, 0)
model('wicker_basket_01', (5.45, 3.12, .45), 0, 1); model('potted_plant_04', (6.2, 3.12, .45), 0, 1)
box((3.5, .7, .002), (5.6, 1.7, .012), RUG, .004)

def fronts(a, b, z0, z1, y, n, m=GREEN, pull=True):
    w = (b-a)/n
    for i in range(n):
        box((a+i*w+.002, y-.02, z0+.002), (a+(i+1)*w-.002, y, z1-.002), m, .002)
        if pull: box((a+i*w+w*.3, y-.035, z1-.05), (a+(i+1)*w-w*.3, y-.02, z1-.04), BRASS, .002)
KY = D-.6
box((.05, KY, .08), (2.38, D, .87), GREEN, .002); box((.05, KY+.05, 0), (2.38, D, .08), BLACK, 0)
fronts(.05, .65, .08, .87, KY, 1); fronts(.65, 1.25, .08, .87, KY, 1); fronts(1.85, 2.38, .08, .34, KY, 1); fronts(1.85, 2.38, .34, .6, KY, 1); fronts(1.85, 2.38, .6, .87, KY, 1)
box((.03, KY-.03, .87), (2.4, D, .91), OAK, .003); box((0, D-.012, .91), (2.4, D-.001, 1.15), TILE, 0); box((1.25, D-.012, .91), (2.4, D-.001, 1.6), TILE, 0)
box((1.27, KY-.025, .12), (1.83, KY, .84), GLASSB, .004); rod((1.33, KY-.05, .76), (1.77, KY-.05, .76), .008, STEEL); box((1.27, KY-.027, .79), (1.83, KY-.02, .84), BLACK, .002)
box((1.27, KY+.05, .911), (1.83, KY+.54, .917), GLASSB, .002)
box((.38, KY+.09, .905), (.98, KY+.5, .914), STEEL, .003); box((.42, KY+.13, .908), (.94, KY+.46, .9145), BLACK, .003)
rod((.68, D-.09, .91), (.68, D-.09, 1.16), .013, BLACK); rod((.68, D-.09, 1.155), (.68, D-.3, 1.155), .013, BLACK); rod((.68, D-.3, 1.16), (.68, D-.3, 1.10), .013, BLACK)
box((1.3, D-.42, 1.62), (1.8, D, 1.7), BLACK, .004); box((1.42, D-.28, 1.7), (1.68, D, H-.01), BLACK, .003)
box((1.85, D-.34, 1.55), (2.38, D, 2.3), GREEN, .002); fronts(1.85, 2.38, 1.55, 2.3, D-.34, 1, pull=False)
box((2.42, D-.66, .02), (3.02, D, 2.02), STEEL, .008); box((2.42, D-.664, .72), (3.02, D-.655, .728), BLACK, 0); rod((2.48, D-.69, .8), (2.48, D-.69, 1.5), .009, CHROME); rod((2.48, D-.69, .35), (2.48, D-.69, .66), .009, CHROME)
model('ceramic_vase_02', (2.15, D-.2, .91), 0, .7); cyl((1.42, D-.42, .99), .09, .13, STEEL, bev=.01); cyl((2.0, D-.45, .925), .12, .02, OAK, bev=.004)
def chair(x, y, r, m=BLACK):
    e = link(bpy.data.objects.new('chair', None)); k = [soft((-.21, -.21, .43), (.21, .21, .465), OAK, .015), soft((-.2, .18, .58), (.2, .205, .84), OAK, .012)]
    for sx in (-1, 1):
        k += [rod((sx*.17, -.17, .44), (sx*.2, -.2, 0), .013, m), rod((sx*.18, .19, .82), (sx*.2, .21, 0), .013, m)]
    for o in k: o.parent = e
    e.location = (x, y, 0); e.rotation_euler = (0, 0, math.radians(r))
TX, TY = 1.05, 1.2
cyl((TX, TY, .735), .5, .03, OAK, bev=.008); cyl((TX, TY, .37), .035, .7, BLACK); cyl((TX, TY, .012), .26, .022, BLACK, bev=.008)
chair(TX-.62, TY+.05, 84); chair(TX+.62, TY-.02, -96); model('potted_plant_04', (TX+.05, TY+.08, .75), 20, .8); cyl((TX-.2, TY-.15, .79), .035, .08, WHITE, bev=.004); cyl((TX+.24, TY-.1, .79), .035, .08, MUST, bev=.004)

model('modern_wooden_cabinet', (8.15, D-.3, 0)); box((7.6, D-.1, 1.0), (8.9, D-.05, 1.75), BLACK, .006)
model('ceramic_vase_02', (9.15, D-.3, .68), 0, .8); model('potted_plant_02', (10.35, 2.95, 0), 40, .95)
box((7.3, .55, .002), (9.9, 2.45, .016), RUG, .006); model('modern_coffee_table_01', (8.55, 1.45, .016), 90, 1.0)
sx0, sx1, sy0, sy1 = 9.75, 10.7, .55, 2.55
soft((sx0, sy0, .12), (sx1, sy1, .34), SOFA, .05); soft((sx1-.24, sy0, .3), (sx1, sy1, .84), SOFA, .09)
for a, b in ((sy0, sy0+.2), (sy1-.2, sy1)): soft((sx0, a, .12), (sx1, b, .62), SOFA, .08)
for i in range(2): y = sy0+.21+i*.79; soft((sx0-.02, y, .33), (sx1-.22, y+.78, .49), SOFA, .06, .012); soft((sx1-.4, y+.03, .46), (sx1-.18, y+.75, .88), SOFA, .1, .02)
q = soft((-.22, -.07, -.22), (.22, .07, .22), MUST, .068, .01); q.location = (10.22, .98, .70); q.rotation_euler = (.1, .45, 1.45)
q = soft((-.2, -.07, -.2), (.2, .07, .2), LINEN, .068, .01); q.location = (10.22, 2.12, .69); q.rotation_euler = (-.1, .4, 1.7)
for x in (sx0+.06, sx1-.06):
    for y in (sy0+.08, sy1-.08): cyl((x, y, .06), .02, .12, OAK)
model('mid_century_lounge_chair', (7.55, 1.1, 0), 118, .92)
for a in (9.25, 10.52): soft((a-.16, D-.1, .05), (a+.16, D-.04, 2.38), LINEN, .03, .05)
rod((9.05, D-.07, 2.4), (10.72, D-.07, 2.4), .012, BLACK)

z = Z2
o = soft((.1, 2.62, z+.02), (1.72, D-.02, z+.57), GLOSS, .05)
inn = soft((.18, 2.70, z+.16), (1.64, D-.10, z+.7), GLOSS, .12); bo = o.modifiers.new('x', 'BOOLEAN'); bo.object = inn; bo.solver = 'EXACT'; inn.hide_render = True
rod((.9, D-.0, z+.8), (.9, D-.16, z+.8), .014, CHROME); rod((.9, D-.05, z+.8), (.9, D-.05, z+1.95), .009, CHROME); rod((.9, D-.05, z+1.95), (.9, D-.28, z+1.95), .009, CHROME); cyl((.9, D-.28, z+1.93), .1, .015, CHROME)
box((1.84, D-.48, z+.38), (2.46, D, z+.78), OAK, .003); box((1.84, D-.482, z+.578), (2.46, D-.478, z+.582), BLACK, 0); soft((1.82, D-.5, z+.78), (2.48, D, z+.86), GLOSS, .02); cyl((2.15, D-.27, z+.868), .17, .02, WHITE, bev=.004)
rod((2.15, D-.05, z+.86), (2.15, D-.05, z+1.02), .013, CHROME); rod((2.15, D-.05, z+1.01), (2.15, D-.19, z+1.01), .012, CHROME)
cyl((2.15, D-.02, z+1.52), .33, .02, mat('mirror', (.9, .92, .93), .02, 1), axis='y', seg=96)
box((2.5, D-.6, z+.01), (3.02, D, z+.86), GLOSS, .012); cyl((2.76, D-.605, z+.42), .185, .03, CHROME, axis='y', bev=.006); cyl((2.76, D-.615, z+.42), .15, .03, GLASSB, axis='y'); box((2.52, D-.604, z+.74), (3.0, D-.598, z+.845), WHITE, .002); cyl((2.72, D-.61, z+.79), .028, .03, CHROME, axis='y')
ball((.40, 1.55, z+.31), .2, GLOSS, (1.15, .88, .62)); cyl((.34, 1.55, z+.13), .11, .26, GLOSS, r2=.14, bev=.01); cyl((.41, 1.55, z+.42), .2, .035, WHITE, bev=.012).scale = (1.15, .9, 1); box((0, 1.35, z+.1), (.16, 1.75, z+.95), WHITE, .01); box((.16, 1.46, z+.98-.1), (.165, 1.64, z+.93), CHROME, .003)
box((1.0, 1.75, z+.002), (1.75, 2.35, z+.025), RUG, .01); rod((3.03, 1.75, z+1.1), (3.03, 2.35, z+1.1), .01, BLACK); soft((2.98, 1.85, z+.55), (3.02, 2.25, z+1.12), LINEN, .015, .02)
model('potted_plant_04', (2.36, D-.12, z+.86), 0, .75)

model('modern_arm_chair_01', (4.05, 1.55, z), 38, .95); box((3.4, .75, z+.002), (5.5, 2.1, z+.014), RUG, .005)
cyl((3.62, 2.22, z+.012), .14, .022, BLACK, bev=.006); rod((3.62, 2.22, z), (3.62, 2.22, z+1.45), .011, BLACK)
model('side_table_01', (4.85, 1.85, z), 0, .75); cyl((4.8, 1.82, z+.45), .036, .08, WHITE, bev=.004); model('book_encyclopedia_set_01', (4.72, 1.98, z+.41), 0, .55) 
picture(5.6, z+1.6, .62, .84, 0)

bx0, bx1 = 7.92, 9.6
box((bx0-.05, D-.08, z), (bx1+.05, D-.01, z+1.08), OAK, .01); box((bx0, D-2.08, z+.12), (bx1, D-.08, z+.30), OAK, .01); soft((bx0+.02, D-2.05, z+.3), (bx1-.02, D-.09, z+.52), WHITE, .06)
for x in (bx0+.1, bx1-.1): cyl((x, D-1.95, z+.06), .025, .12, BLACK)
me = bpy.data.meshes.new('duvet'); nx, ny = 90, 90; V = []
for j in range(ny+1):
    for i in range(nx+1):
        u = i/nx*2-1; v = j/ny; x = (bx0+bx1)/2+u*1.02; y = D-2.16+v*1.42
        edge = max(0, abs(u)*1.02-.83); zz = z+.60-min(.34, (edge/.19)**1.6*.34) - max(0, (.09-v))/.09*.32*(1-min(1, (edge/.19)**1.6))
        x = (bx0+bx1)/2+math.copysign(min(abs(u)*1.02, .87+.02*math.sin(v*17)), u); y = max(y, D-2.11+.008*math.sin(u*14))
        V.append((x, y, zz+.012*math.sin(x*9+3*math.sin(y*5))+.010*math.sin(y*13+2*math.sin(x*6))+.007*random.random()*0))
me.from_pydata(V, [], [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]); me.materials.append(DUVET); me.materials.append(MUST)
for p in me.polygons: p.material_index = int(18 < p.index//nx < 42)
o = link(bpy.data.objects.new('duvet', me)); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .05; so.offset = -1; ss = o.modifiers.new('s', 'SUBSURF'); ss.levels = ss.render_levels = 1
for p in me.polygons: p.use_smooth = True
for i in range(2): q = soft((-.36, -.09, -.22), (.36, .09, .22), DUVET, .088, .02); q.location = (bx0+.44+i*.82, D-.3, z+.72); q.rotation_euler = (-.45, 0, .04-.08*i)
for x in (bx0-.4, bx1+.4): model('side_table_01', (x, D-.28, z), 0, .7); cyl((x, D-.26, z+.41), .055, .012, BRASS); rod((x, D-.26, z+.40), (x, D-.26, z+.60), .008, BRASS)
box((7.2, 1.0, z+.002), (10.0, 2.6, z+.014), RUG, .005); picture(8.38, z+1.66, .46, .62, 1); picture(9.12, z+1.66, .46, .62, 2)
model('steel_frame_shelves_02', (10.49, 3.05, z), 0, .98); model('wicker_basket_01', (10.49, 3.05, z+.95), 0, 1.0); model('potted_plant_04', (10.49, 3.05, z+1.43), 0, 1.0); model('potted_plant_01', (6.95, 2.9, z), 60, .95)
for k, x in enumerate((10.29, 10.34, 10.39, 10.45, 10.51, 10.56)): box((x, 2.95, z+.43), (x+.045, 3.13, z+.65+.03*(k % 3)), (MUST, SOFA, LINEN, GREEN, WHITE, CLAY)[k], .003)

bpy.ops.mesh.primitive_plane_add(size=160, location=(5, 20, -.31)); bpy.context.object.data.materials.append(GROUND)
gn = GROUND.node_tree.nodes; gl = GROUND.node_tree.links; g = gn.new('ShaderNodeNewGeometry'); ds = gn.new('ShaderNodeVectorMath'); ds.operation = 'DISTANCE'; ds.inputs[1].default_value = (5.4, 1, -.31)
mr = gn.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHERSTEP'; mr.inputs['From Min'].default_value = 7; mr.inputs['From Max'].default_value = 17; tr = gn.new('ShaderNodeBsdfTransparent'); mx = gn.new('ShaderNodeMixShader')
gl.new(g.outputs['Position'], ds.inputs[0]); gl.new(ds.outputs['Value'], mr.inputs['Value']); gl.new(mr.outputs[0], mx.inputs[0]); gl.new(gn['Principled BSDF'].outputs[0], mx.inputs[1]); gl.new(tr.outputs[0], mx.inputs[2]); gl.new(mx.outputs[0], gn['Material Output'].inputs['Surface'])
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; bg = n['Background']
tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); cr = n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs[2], cr.inputs[0]); l.new(cr.outputs[0], bg.inputs[0])
mg = n.new('ShaderNodeMapRange'); mg.inputs['From Min'].default_value = -.35; mg.inputs['From Max'].default_value = .45; l.new(sp.outputs[2], mg.inputs[0]); l.new(mg.outputs[0], cr.inputs[0])
e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.012, .020, .030, 1); e[1].position = 1; e[1].color = (.010, .020, .036, 1); m2 = e.new(.44); m2.color = (.085, .125, .165, 1); m3 = e.new(.22); m3.color = (.018, .028, .040, 1); m4 = e.new(.7); m4.color = (.030, .052, .082, 1)
fd = bpy.data.lights.new('fill', 'AREA'); fd.size = 14; fd.energy = 620; fd.color = (.45, .66, 1); fo = link(bpy.data.objects.new('fill', fd)); fo.location = (-4, -16, 13); fo.rotation_euler = (Vector((5.4, 1, 2.6))-fo.location).to_track_quat('-Z', 'Y').to_euler(); fo.visible_camera = False
bg.inputs[1].default_value = .8

def kelvin(k):
    return {2700: (1, .56, .25), 3000: (1, .64, .34), 3500: (1, .73, .47), 4000: (1, .81, .61), 6500: (1, .98, 1)}[k]
LAMPS = {}
def light(g, p, watt, k=3000, r=.06):
    d = bpy.data.lights.new(g, 'POINT'); d.energy = watt; d.color = kelvin(k); d.shadow_soft_size = r; o = link(bpy.data.objects.new(g, d)); o.location = p; o.visible_camera = False; LAMPS.setdefault(g, []).append((o, None)); return o
def area(g, p, sx, sy, watt, rot, k=3000):
    d = bpy.data.lights.new(g, 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = watt; d.color = kelvin(k); o = link(bpy.data.objects.new(g, d)); o.location = p; o.rotation_euler = rot; o.visible_camera = False; LAMPS.setdefault(g, []).append((o, None))
def glow(g, name, k, power, off=(.7, .7, .68)):
    m = mat(name, off, .4, emit=kelvin(k), power=power); LAMPS.setdefault(g, []).append((None, m)); return m
def dome(g, x, y, ztop, drop, r, shade, watt=60, k=3000):
    rod((x, y, ztop), (x, y, ztop-drop), .004, BLACK); cyl((x, y, ztop-.012), .05, .024, shade)
    o = cyl((x, y, ztop-drop-r*.35), r, r*.75, shade, r2=.035, cap=False, seg=64); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .006
    ball((x, y, ztop-drop-r*.45), .05, glow(g, g+'b', k, 26)); light(g, (x, y, ztop-drop-r*.62), watt, k)
def globe(g, x, y, zc, r, ztop, watt, k=3000):
    rod((x, y, ztop), (x, y, zc+r), .005, BRASS); cyl((x, y, ztop-.012), .05, .024, BRASS); ball((x, y, zc), r, glow(g, g+'g', k, 7)); light(g, (x, y, zc-r-.03), watt, k, .1); light(g, (x, y-.3, zc), watt*.35, k, .1)
dome('kitchen', TX, TY, H-.01, .78, .2, BLACK, 55); light('kitchen', (TX, 2.0, 2.35), 22, 3000, .15)
globe('hall', 4.75, 1.3, 2.2, .13, H-.01, 48)
globe('living', 8.4, 1.55, 2.08, .17, H-.01, 75)
cyl((1.5, 1.7, TOP-.045), .2, .06, glow('bath', 'bathg', 4000, 6), bev=.02); light('bath', (1.5, 1.7, TOP-.16), 62, 4000, .15)
globe('landing', 4.9, 1.15, Z2+2.12, .13, TOP-.01, 40)
dome('bed', 8.76, 1.6, TOP-.01, .45, .27, LINEN, 62, 3000); light('bed', (8.76, 1.6, TOP-.35), 9, 3000, .1)
scr = glow('tv', 'screen', 6500, 2.4, (.01, .011, .013)); nt = scr.node_tree; b = nt.nodes['Principled BSDF']
ge = nt.nodes.new('ShaderNodeNewGeometry'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.9, 1, 1.6); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; r2 = nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(ge.outputs['Position'], mp.inputs[0]); nt.links.new(mp.outputs[0], no.inputs[0]); nt.links.new(no.outputs[0], r2.inputs[0]); nt.links.new(r2.outputs[0], b.inputs['Emission Color'])
c = r2.color_ramp.elements; c[0].position = .35; c[0].color = (.01, .05, .10, 1); c[1].position = .68; c[1].color = (.75, .55, .30, 1); q = c.new(.5); q.color = (.05, .30, .42, 1)
box((7.62, D-.104, 1.02), (8.88, D-.099, 1.73), scr, 0); area('tv', (8.25, D-.14, 1.38), 1.2, .65, 16, (math.pi/2, 0, math.pi), 6500)
def shade(g, x, y, zc, r, h, watt):
    m = mat(g+'s', (.75, .70, .60), .9, emit=kelvin(2700), power=2.6); LAMPS.setdefault(g, []).append((None, m)); o = cyl((x, y, zc), r, h, m, r2=r*.75, cap=False); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .004
    light(g, (x, y, zc+h*.55), watt, 2700, .04); light(g, (x, y, zc-h*.55), watt, 2700, .04)
shade('floorlamp', 3.62, 2.22, Z2+1.5, .19, .26, 11)
for x in (bx0-.4, bx1+.4): shade('bedside', x, D-.26, Z2+.68, .11, .16, 6)
area('worktop', (1.8, D-.2, 1.545), 1.0, .03, 9, (0, 0, 0), 4000); area('worktop', (1.55, D-.22, 1.615), .4, .2, 9, (0, 0, 0), 4000)
ov = glow('worktop', 'oven', 2700, .9, (.012, .012, .014)); box((1.36, KY-.03, .28), (1.74, KY-.026, .66), ov, .003)
rg = glow('mirror', 'ring', 4000, 9, (.8, .8, .8)); bpy.ops.mesh.primitive_torus_add(major_radius=.345, minor_radius=.012, major_segments=96, location=(2.15, D-.02, Z2+1.52), rotation=(math.pi/2, 0, 0)); bpy.context.object.data.materials.append(rg)
light('mirror', (2.15, D-.42, Z2+1.6), 9, 4000, .2); area('mirror', (2.15, D-.06, Z2+1.52), .6, .6, 9, (math.pi/2, 0, math.pi), 4000)
wm = glow('mirror', 'wm', 6500, 4, (.02, .02, .02)); box((2.8, D-.612, Z2+.775), (2.92, D-.604, Z2+.81), wm, 0)

ca = bpy.data.cameras.new('c'); cam = link(bpy.data.objects.new('c', ca)); sc.camera = cam
tgt = Vector((5.4, 1.2, 2.72)); cam.location = (.2, -21.5, 5.5); cam.rotation_euler = (tgt-cam.location).to_track_quat('-Z', 'Y').to_euler()
RATIO = .56; ca.sensor_width = 36; ca.lens = 41; ca.shift_x = -.165; ca.shift_y = -.052
r = sc.render; r.resolution_x = W; r.resolution_y = round(W*RATIO/2)*2; r.engine = 'CYCLES'; cy = sc.cycles; cy.samples = SAMPLES; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 7; cy.diffuse_bounces = 5; cy.sample_clamp_indirect = 6; cy.caustics_reflective = cy.caustics_refractive = False
r.use_persistent_data = True; r.threads_mode = 'FIXED'; r.threads = 5
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'METAL'
    cy.device = 'GPU'
except Exception as ex: print('cpu', ex)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'

power = {id(o or m): (o.data.energy if o else m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value) for g in LAMPS.values() for o, m in g}
def lit(names):
    for g, items in LAMPS.items():
        for o, m in items:
            v = power[id(o or m)] if g in names else 0
            if o: o.data.energy = v
            else: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = v
bpy.context.view_layer.update()
def p2(p): v = world_to_camera_view(sc, cam, Vector(p)); return [round(v.x, 4), round(1-v.y, 4)]
y = D-.005
CE = H-.01; UP = Z2+2.38; LO = .32
def lamp(x, ly, z0, zl): return [(x, y, z0), (x, y, z0+.2), (x, ly, z0+.2), (x, ly, zl)]
WIRES = {
 'down': [[(BX, y, BZ+.36), (BX, y, 2.38), (4.75, y, 2.38)]+lamp(4.75, 1.3, 2.38, 2.33), [(4.75, y, 2.38), (TX, y, 2.38)]+lamp(TX, TY, 2.38, 1.8), [(BX, y, 2.38), (8.4, y, 2.38)]+lamp(8.4, 1.55, 2.38, 2.25)],
 'up': [[(BX+.1, y, BZ+.36), (BX+.1, y, 2.2), (6.32, y, 2.2), (6.32, y, UP), (4.9, y, UP)]+lamp(4.9, 1.15, UP, Z2+2.25), [(4.9, y, UP), (1.5, y, UP)]+lamp(1.5, 1.7, UP, Z2+2.52), [(6.32, y, UP), (8.76, y, UP)]+lamp(8.76, 1.6, UP, Z2+2.12)],
 'sockets': [[(BX, y, BZ-.36), (BX, y, LO), (8.25, y, LO), (8.25, y, 1.0)], [(BX+.18, y, BZ+.36), (BX+.18, y, 2.05), (6.25, y, 2.05), (6.25, y, Z2+LO), (3.62, y, Z2+LO)], [(6.25, y, Z2+LO), (bx1+.4, y, Z2+LO), (bx1+.4, y, Z2+.5)]],
 'kitchen': [[(BX-.12, y, BZ-.36), (BX-.12, y, LO+.1), (1.55, y, LO+.1), (1.55, y, .92)], [(1.55, y, .92), (1.55, y, 1.62), (1.95, y, 1.62)]],
 'bath': [[(BX-.1, y, BZ+.36), (BX-.1, y, 2.29), (6.16, y, 2.29), (6.16, y, Z2+2.2), (2.76, y, Z2+2.2), (2.76, y, Z2+.95)], [(2.76, y, Z2+2.2), (2.15, y, Z2+2.2), (2.15, y, Z2+1.88)]]}
json.dump({'wires': {k: [[p2(q) for q in w] for w in v] for k, v in WIRES.items()}, 'ratio': r.resolution_y/r.resolution_x, 'rooms': {k: [p2(q) for q in ((a+.06, 0, z), (b-.06, 0, z), (b-.06, 0, z+H), (a+.06, 0, z+H))] for k, a, b, z in (('kitchen', X[0], X[1], 0), ('hall', X[1], X[2], 0), ('living', X[2], X[3], 0), ('bath', X[0], X[1], Z2), ('landing', X[1], X[2], Z2), ('bed', X[2], X[3], Z2))}, 'board': p2((BX, y-.07, BZ))}, open(f'{OUT}/map.json', 'w'))
for name, on in [('base', [])] + [(g, [g]) for g in LAMPS] + [('all', list(LAMPS))]:
    if ONLY and name not in ONLY: continue
    lit(on); r.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print('RENDERED', name, flush=True)

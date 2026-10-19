"""Free, deterministic Bloom opening. Run with Blender --background --python.

Uses the approved artwork as UV textures on deforming meshes, not a cloth
simulation. No customer text is baked into the render. Output stays outside Git.
"""
import bpy
import math
import os
from pathlib import Path
from mathutils import Vector

REPO = Path(__file__).resolve().parents[1]
ART = REPO / 'public/velora/collections'
OUT = Path(os.environ.get('VELORA_RENDER_OUTPUT', str(REPO.parents[1] / 'outputs/bloom-blender')))
W, H, FPS, FRAMES = 10.24, 15.36, 24, 108


def smooth(a, b, f):
    t = max(0, min(1, (f-a)/(b-a)))
    return t*t*(3-2*t)


def material(name, filename):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial')
    mix = nodes.new('ShaderNodeMixShader')
    clear = nodes.new('ShaderNodeBsdfTransparent')
    ink = nodes.new('ShaderNodeEmission')
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(str(ART / filename), check_existing=True)
    alpha = nodes.new('ShaderNodeMath')
    alpha.operation = 'MULTIPLY'
    opacity = nodes.new('ShaderNodeValue')
    opacity.outputs[0].default_value = 1
    links.new(tex.outputs['Color'], ink.inputs['Color'])
    links.new(tex.outputs['Alpha'], alpha.inputs[0])
    links.new(opacity.outputs[0], alpha.inputs[1])
    links.new(alpha.outputs[0], mix.inputs[0])
    links.new(clear.outputs[0], mix.inputs[1])
    links.new(ink.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], out.inputs[0])
    mat.surface_render_method = 'DITHERED'
    return mat, opacity


def fade(value, keys):
    for frame, strength in keys:
        value.outputs[0].default_value = strength
        value.outputs[0].keyframe_insert('default_value', frame=frame)


def polygon_clip(poly, boundary):
    # Clip a small grid cell against the convex cutout boundary.
    for a, b in zip(boundary, boundary[1:] + boundary[:1]):
        source, poly = poly, []
        if not source:
            break
        cross = lambda p: (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
        for p, q in zip(source, source[1:] + source[:1]):
            cp, cq = cross(p), cross(q)
            if cp >= -1e-8:
                poly.append(p)
            if (cp >= 0) != (cq >= 0):
                t = cp/(cp-cq)
                poly.append((p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t))
    return poly


def mesh(name, filename, boundary, z, subdivisions=32):
    verts, coords, faces = [], [], []
    xmin, xmax = min(p[0] for p in boundary), max(p[0] for p in boundary)
    ymin, ymax = min(p[1] for p in boundary), max(p[1] for p in boundary)
    for y in range(subdivisions):
        for x in range(subdivisions):
            l, r = xmin+(xmax-xmin)*x/subdivisions, xmin+(xmax-xmin)*(x+1)/subdivisions
            t, b = ymin+(ymax-ymin)*y/subdivisions, ymin+(ymax-ymin)*(y+1)/subdivisions
            poly = polygon_clip([(l,t),(r,t),(r,b),(l,b)], boundary)
            if len(poly) < 3:
                continue
            base = len(verts)
            for u, v in poly:
                coords.append((u,v))
                verts.append(((u-.5)*W, (.5-v)*H, z))
            faces.append(tuple(range(base, len(verts))))
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    uv = data.uv_layers.new()
    for loop in data.loops:
        u, v = coords[loop.vertex_index]
        uv.data[loop.index].uv = (u, 1-v)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    mat, opacity = material(name, filename)
    data.materials.append(mat)
    return obj, opacity, coords


def rect(name, filename, l, r, t, b, z):
    return mesh(name, filename, [(l,t),(r,t),(r,b),(l,b)], z, 1)




def ribbon(name, side, start):
    # Continuous silk strip with a contracting loop and a following free tail.
    # Hand-keyed deformation is deterministic on every device; no paid service.
    def bezier(a,b,c,d,t):
        return Vector(a)*(1-t)**3+Vector(b)*3*(1-t)**2*t+Vector(c)*3*(1-t)*t*t+Vector(d)*t**3
    def path(t,p):
        if t < .5:
            q=bezier((0,1.8,.4),(side*3.9,5,.7),(side*4.9,1.3,.9),(0,1.8,.55),t*2)
        else:
            q=bezier((0,1.8,.55),(side*.7,.8,.6),(side*2.1,-.7,.4),(side*3.6,-3.1,.35),(t-.5)*2)
        u=bezier((side*8.3,2.4,.6),(side*5.3,3.4,1.1),(side*2.7,1.1,.8),(side*7,-3.1,.4),t)
        return q.lerp(u,p)
    def points(p):
        result=[]
        for i in range(121):
            t=i/120
            center=path(t,p)
            tangent=(path(min(1,t+.001),p)-path(max(0,t-.001),p)).normalized()
            across=Vector((-tangent.y,tangent.x,0)).normalized()
            twist=.3*math.sin(t*9+p*4)+.5*p*math.sin(t*6)
            width=.76*(.85+.15*math.sin(t*math.pi))
            for j in range(7):
                v=j/6-.5
                point=center+across*(v*width*math.cos(twist))
                point.z+=v*width*math.sin(twist)+.06*math.cos(v*math.pi)*math.sin(t*12+p*5)
                result.append(tuple(point))
        return result
    data=bpy.data.meshes.new(name)
    faces=[(i*7+j,i*7+j+1,(i+1)*7+j+1,(i+1)*7+j) for i in range(120) for j in range(6)]
    data.from_pydata(points(0),[],faces); data.update()
    for face in data.polygons: face.use_smooth=True
    obj=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(obj)
    mat=bpy.data.materials.new(name+' silk'); mat.use_nodes=True
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    bsdf=nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value=(.72,.16,.085,1)
    bsdf.inputs['Roughness'].default_value=.33
    bsdf.inputs['Sheen Weight'].default_value=.5
    if 'Anisotropic IOR Level' in bsdf.inputs:
        bsdf.inputs['Anisotropic IOR Level'].default_value=.7
    noise=nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=190
    bump=nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.16; bump.inputs['Distance'].default_value=.018
    links.new(noise.outputs['Fac'],bump.inputs['Height']); links.new(bump.outputs[0],bsdf.inputs['Normal'])
    clear=nodes.new('ShaderNodeBsdfTransparent'); mix=nodes.new('ShaderNodeMixShader'); value=nodes.new('ShaderNodeValue')
    links.new(clear.outputs[0],mix.inputs[1]); links.new(bsdf.outputs[0],mix.inputs[2]); links.new(value.outputs[0],mix.inputs[0])
    links.new(mix.outputs[0],nodes.get('Material Output').inputs[0]); mat.surface_render_method='DITHERED'
    data.materials.append(mat)
    fade(value,[(1,0),(4,0),(13,1),(51,1),(65,0)])
    obj.shape_key_add(name='Tied')
    for frame in range(1,70,3):
        shape=obj.shape_key_add(name=f'Unthread {frame}')
        for vertex,co in zip(shape.data,points(smooth(start,start+46,frame))): vertex.co=co
        shape.value=0; shape.keyframe_insert('value',frame=max(1,frame-3))
        shape.value=1; shape.keyframe_insert('value',frame=frame)
        shape.value=0; shape.keyframe_insert('value',frame=frame+3)


bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'frames').mkdir(exist_ok=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x, scene.render.resolution_y = 720, 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, FRAMES
scene.render.filepath = str(OUT / 'frames/frame_')
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.world.color = (.8,.8,.8)
bpy.ops.object.camera_add(location=(0,0,30))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = H

rect('Live hero background', 'bloom-v2-hero.png', 0,1,0,1,0)
_, opacity, _ = rect('Floral setting', 'bloom-opening-paper.png', 0,1,0,1,.05)
fade(opacity, [(1,1),(52,1),(90,0)])
for side, l, r, hinge in [(-1,.16,.505,.16),(1,.505,.87,.87)]:
    obj, opacity, coords = rect(f'Paper {side}', 'bloom-opening-paper.png', l,r,.06,.69,.12)
    obj.shape_key_add(name='Closed')
    for frame in range(49, 97, 3):
        p = smooth(49+(side==1)*3, 94, frame)
        key = obj.shape_key_add(name=f'Paper {frame}')
        angle = side*p*math.radians(105)
        for i,(u,v) in enumerate(coords):
            dx = (u-hinge)*W
            key.data[i].co = ((hinge-.5)*W+dx*math.cos(angle),(.5-v)*H,.12-dx*math.sin(angle))
        key.value=0; key.keyframe_insert('value', frame=frame-3)
        key.value=1; key.keyframe_insert('value', frame=frame)
        key.value=0; key.keyframe_insert('value', frame=frame+3)
    fade(opacity, [(1,1),(80,1),(96,0)])

ribbon('Left continuous silk',-1,9)
ribbon('Right continuous silk',1,13)
seal, opacity, _ = mesh('Original wax seal','bloom-opening-ribbon.png',[(.48,.313),(.56,.318),(.60,.35),(.608,.405),(.56,.444),(.48,.444),(.43,.42),(.415,.37),(.435,.33)],.5)
for f, x,y,z,angle in [(1,0,0,0,0),(9,0,.12,.2,-.03),(27,.6,-.8,.6,.14),(40,1.1,-2,.8,.26)]:
    seal.location=(x,y,z)
    seal.rotation_euler=(0,angle,angle)
    seal.keyframe_insert('location', frame=f)
    seal.keyframe_insert('rotation_euler', frame=f)
fade(opacity,[(1,1),(22,1),(39,0)])
_, opacity, _ = rect('Approved cover', 'bloom-v2-cover.png', 0,1,0,1,2)
fade(opacity,[(1,1),(4,1),(14,0)])
for loc,power,size in [((-3,4,10),650,7),((4,-3,8),400,6)]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    light=bpy.context.object; light.data.energy=power; light.data.size=size
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'bloom-opening.blend'))
bpy.ops.render.render(animation=True)

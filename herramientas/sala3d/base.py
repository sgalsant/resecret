# Piezas comunes: materiales, cajas, cilindros, luces, cámara y ajustes del render.
import bpy, math, random
from mathutils import Vector
random.seed(4)
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n, col, rough=.5, metal=0, bump=0, esc=40, tex=None, emi=None, fuerza=0, coat=0, var=0, ecol=None):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    def im(p,cs='sRGB'):
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(p,check_existing=True); i.image.colorspace_settings.name=cs; i.extension='EXTEND'; return i
    if tex: i=im(tex); t.links.new(i.outputs[0],b.inputs['Base Color'])
    if tex and bump:
        k=t.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value=bump; k.inputs['Distance'].default_value=.02; t.links.new(i.outputs[0],k.inputs['Height']); t.links.new(k.outputs[0],b.inputs['Normal'])
    if emi: e=im(emi); t.links.new(e.outputs[0],b.inputs['Emission Color'])
    elif ecol: b.inputs['Emission Color'].default_value=(*ecol,1)
    b.inputs['Emission Strength'].default_value=fuerza
    if var or (bump and not tex):
        c=t.nodes.new('ShaderNodeTexCoord'); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=esc; z.inputs['Detail'].default_value=6; t.links.new(c.outputs['Object'],z.inputs['Vector'])
        if var:
            r=t.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.3; r.inputs['From Max'].default_value=.7; r.inputs['To Min'].default_value=max(.02,rough-var); r.inputs['To Max'].default_value=rough+var; t.links.new(z.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Roughness'])
        if bump:
            k=t.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value=bump; k.inputs['Distance'].default_value=.01; t.links.new(z.outputs[0],k.inputs['Height']); t.links.new(k.outputs[0],b.inputs['Normal'])
    return m
def obj(n, vs, fs, m, lg=None, uv=None, bisel=0, loc=(0,0,0), rot=(0,0,0), padre=None):
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    if uv:
        l=me.uv_layers.new()
        for i,c in enumerate(uv): l.data[i].uv=c
    o.location=loc; o.rotation_euler=rot
    if bisel:
        b=o.modifiers.new('b','BEVEL'); b.width=bisel; b.segments=2; b.limit_method='ANGLE'
    if lg: o.lightgroup=lg
    if padre: o.parent=padre
    return o
def caja(c, d, m, bisel=.008, **k):
    x,y,z=[v/2 for v in d]; v=[(a*x,b*y,e*z) for a in(-1,1) for b in(-1,1) for e in(-1,1)]
    return obj('caja',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,bisel=bisel,loc=c,**k)
def plano(p, m, **k): # 4 puntos: abajo-izq, abajo-der, arriba-der, arriba-izq
    return obj('plano',p,[(0,1,2,3)],m,uv=[(0,0),(1,0),(1,1),(0,1)],**k)
def prisma(perfil, x0, x1, m, bisel=.01, **k): # perfil (y,z) extruido en x
    n=len(perfil); v=[(x0,*p) for p in perfil]+[(x1,*p) for p in perfil]
    f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    o=obj('prisma',v,f,m,bisel=bisel,**k); 
    import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free(); return o
def cil(c, r, h, m, eje='z', n=32, r2=None, bisel=0, **k):
    r2=r if r2 is None else r2; v=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),-h/2) for i in range(n)]+[(r2*math.cos(2*math.pi*i/n),r2*math.sin(2*math.pi*i/n),h/2) for i in range(n)]
    rot={'z':(0,0,0),'x':(0,math.pi/2,0),'y':(math.pi/2,0,0)}[eje]
    o=obj('cil',v,[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m,loc=c,rot=k.pop('rot',rot),bisel=bisel,**k)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
def area(c, mira, sx, sy, W, col, lg=None, spread=None):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=W; l.color=col
    if spread: l.spread=math.radians(spread)
    o=bpy.data.objects.new('a',l); bpy.context.scene.collection.objects.link(o); o.location=c; o.rotation_euler=(Vector(mira)-Vector(c)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
    if lg: o.lightgroup=lg
    return o
def camara(c, mira, lente, sensor=36):
    k=bpy.data.cameras.new('c'); k.lens=lente; k.sensor_width=sensor; k.sensor_fit='HORIZONTAL'; o=bpy.data.objects.new('c',k); bpy.context.scene.collection.objects.link(o); o.location=c; o.rotation_euler=(Vector(mira)-Vector(c)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
def motor(w,h,spp,vt='AgX'):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.max_bounces=7; s.cycles.diffuse_bounces=4; s.cycles.glossy_bounces=4; s.cycles.sample_clamp_indirect=6; s.cycles.caustics_reflective=s.cycles.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.view_settings.view_transform=vt
    if not s.world: s.world=bpy.data.worlds.new('w')
    return s

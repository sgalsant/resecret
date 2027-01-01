# Personas: cuerpo, ropa, postura y paso. Se crean de nuevo en cada fotograma.
from base import *
import bmesh
from mathutils import Matrix, Quaternion
PI=math.pi
_m={}
def tela(c,r=.85):
    if (c,r) not in _m or _m[c,r].name not in bpy.data.materials: _m[c,r]=mat('tela',c,r)
    return _m[c,r]
VIVOS=[]
def borra():
    for o in VIVOS:
        d=o.data; bpy.data.objects.remove(o); 
        if isinstance(d,bpy.types.Mesh): bpy.data.meshes.remove(d)
        elif isinstance(d,bpy.types.Light): bpy.data.lights.remove(d)
    VIVOS.clear()
def tubo(bm,pts,n=14): # pts: (centro, rx, ry); anillos orientados por el recorrido, con extremos redondeados
    P=[Vector(p[0]) for p in pts]; an=[]; N=len(P)
    for i,(c,rx,ry) in enumerate([(P[i],*pts[i][1:]) for i in range(N)]):
        d=(P[min(i+1,N-1)]-P[max(i-1,0)]).normalized(); q=Vector((1,0,0)); q=(q-d*q.dot(d)); q=q.normalized() if q.length>.2 else Vector((0,1,0)); w=d.cross(q)
        an.append([bm.verts.new(c+q*rx*math.cos(2*PI*k/n)+w*ry*math.sin(2*PI*k/n)) for k in range(n)])
    for a,b in zip(an,an[1:]):
        for k in range(n): bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k]))
    bm.faces.new(an[0][::-1]); bm.faces.new(an[-1])
def capsula(bm,a,b,r1,r2,ap=1):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); L=[(a-d*r1*.92,r1*.35),(a-d*r1*.6,r1*.8),(a,r1),(b,r2),(b+d*r2*.6,r2*.8),(b+d*r2*.92,r2*.35)]; tubo(bm,[(p,r,r*ap) for p,r in L])
def bola(bm,c,r): bmesh.ops.create_uvsphere(bm,u_segments=18,v_segments=12,radius=1,matrix=Matrix.Translation(Vector(c))@Matrix.Diagonal((*r,1)))
def cierra(bm,m,M,vox=0,arr=0):
    me=bpy.data.meshes.new('pe'); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('pe',me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); o.matrix_world=M
    for p in me.polygons: p.use_smooth=True
    if vox:
        r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True; s=o.modifiers.new('s','SMOOTH'); s.iterations=3
        if arr:
            t=bpy.data.textures.get('arr') or bpy.data.textures.new('arr','CLOUDS'); t.noise_scale=.11; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=arr; d.mid_level=.5; d.texture_coords='LOCAL'
    VIVOS.append(o); return o
def rx(v,a): return Vector((v[0],v[1]*math.cos(a)-v[2]*math.sin(a),v[1]*math.sin(a)+v[2]*math.cos(a)))
def brazo(h,s,p,c,ab): # p: hombro adelante, c: codo, ab: apertura lateral (hacia +y se mira)
    d=rx(Vector((s*math.sin(ab),0,-math.cos(ab))),p); cod=h+d*.29; e=rx(Vector((s*math.sin(ab)*.4,0,-1)).normalized(),p+c); return cod,cod+e*.25
def persona(x,y,giro,fase=None,alt=1.76,chaq=(.05,.07,.1),pant=(.04,.045,.06),piel=(.42,.27,.19),pelo=(.03,.02,.015),gorra=None,casco=None,chaleco=None,bata=False,br=None,incl=0,z=0,agach=0,mira=0,tablet=False,mochila=False,coleta=False):
    """Mira hacia +y antes de girar. fase: radianes del paso (None = quieto)."""
    k=alt/1.76; M=Matrix.Translation((x,y,z))@Matrix.Rotation(giro,4,'Z')@Matrix.Scale(k,4); an=fase is not None; f=fase or 0
    piernas=[]; 
    for s,ph in((-1,f),(1,f+PI)):
        if an: a=.46*math.sin(ph); kn=.12+.95*max(0,math.sin(ph+PI*.62))**2*(1 if math.cos(ph)>-.4 else .5)
        else: a=.04*s+agach*1.5; kn=.06+agach*(2.1 if s>0 else 2.5)
        piernas.append((s,a,kn))
    def pata(cad,a,kn): m2=rx((0,0,-.43),a); ro=cad+m2; to=ro+rx((0,0,-.43),a-kn); return ro,to,a-kn
    cz=.9; baj=min(pata(Vector((0,0,cz)),a,kn)[1].z for _,a,kn in piernas)-.07; cz-=baj; cad0=Vector((0,0,cz))
    bm=bmesh.new(); bz=bmesh.new()
    for s,a,kn in piernas:
        c=cad0+Vector((s*.095,0,0)); ro,to,an2=pata(c,a,kn); capsula(bm,c,ro,.088,.062); capsula(bm,ro,to,.064,.047); pie=.0 if not an else max(-.5,min(.6,an2*.9)); pu=to+rx((0,.15,-.045),pie*.8); capsula(bz,to+rx((0,-.03,-.03),pie),pu,.046,.037)
    tubo(bm,[(cad0+Vector((0,0,-.1)),.1,.08),(cad0+Vector((0,0,-.03)),.165,.115),(cad0+Vector((0,0,.08)),.165,.112),(cad0+Vector((0,0,.13)),.14,.1)]); cierra(bm,tela(pant),M,.017,.018); cierra(bz,tela((.015,.014,.013),.5),M)
    T=lambda v: cad0+rx(Vector(v),-incl) # tronco inclinado hacia delante
    bm=bmesh.new(); tubo(bm,[(T((0,0,.0)),.158,.11),(T((0,0,.05)),.168,.118),(T((0,0,.2)),.153,.108),(T((0,.005,.36)),.182,.122),(T((0,0,.48)),.175,.108),(T((0,-.005,.55)),.1,.075),(T((0,0,.59)),.055,.055)])
    if bata: tubo(bm,[(cad0+Vector((0,.0,-.33)),.205,.2),(cad0+Vector((0,0,-.1)),.185,.165),(cad0+Vector((0,0,.05)),.168,.12)])
    hz=bmesh.new(); manos=[]
    for s in(-1,1):
        h=T((s*.17,0,.475)); 
        if br: p,c,ab=br[0 if s<0 else 1]
        elif an: p=-.42*math.sin(f+(0 if s<0 else PI)); c=.35+.2*max(0,math.sin(p)); ab=.12
        else: p,c,ab=.03,.18,.12
        co,mu=brazo(h,s,p-incl*.3,c,ab); capsula(bm,h,co,.057,.047); capsula(bm,co,mu,.049,.036); dd=(mu-co).normalized(); capsula(hz,mu+dd*.02,mu+dd*.1,.033,.03,.6); manos.append(mu+dd*.07)
    cierra(bm,tela(chaq),M,.017,.022)
    if chaleco:
        bv=bmesh.new(); tubo(bv,[(T((0,0,.06)),.184,.136),(T((0,0,.2)),.172,.127),(T((0,.005,.36)),.2,.14),(T((0,0,.5)),.17,.12)]); cierra(bv,tela(chaleco),M)
        br2=bmesh.new()
        for zz in(.13,.29): tubo(br2,[(T((0,0,zz-.022)),.186+.006*(zz>.2),.14),(T((0,0,zz+.022)),.187+.008*(zz>.2),.141)],22)
        cierra(br2,tela((.95,.95,.9),.3),M)
    H=T((0,.02,.695)); R=Matrix.Rotation(mira,4,'Z'); bola(hz,H,(.076,.094,.113)); capsula(hz,T((0,0,.55)),T((0,.01,.64)),.053,.05); bola(hz,H+Vector((0,.095,-.015)),(.014,.02,.02))
    for s in(-1,1): bola(hz,H+Vector((s*.077,-.005,-.005)),(.012,.022,.032))
    cierra(hz,tela(piel,.55),M)
    bm=bmesh.new()
    if casco: bola(bm,H+Vector((0,-.005,.045)),(.108,.13,.095)); tubo(bm,[(H+Vector((0,.01,.03)),.125,.155),(H+Vector((0,.01,.042)),.122,.15)],20); cierra(bm,tela(casco,.3),M)
    elif gorra: bola(bm,H+Vector((0,-.01,.05)),(.088,.106,.075)); tubo(bm,[(H+Vector((0,.1,.045)),.07,.07),(H+Vector((0,.105,.053)),.066,.066)]); cierra(bm,tela(gorra),M)
    else: bola(bm,H+Vector((0,-.018,.028)),(.084,.097,.1)); cierra(bm,tela(pelo),M)
    if coleta: bm=bmesh.new(); capsula(bm,H+Vector((0,-.11,.05)),H+Vector((0,-.15,-.12)),.035,.02); bola(bm,H+Vector((0,-.02,.03)),(.087,.1,.1)) if not(casco or gorra) else None; cierra(bm,tela(pelo),M)
    if tablet:
        c=(manos[0]+manos[1])/2; bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation(c+Vector((0,.05,.03)))@Matrix.Rotation(.6,4,'X')@Matrix.Diagonal((.24,.17,.012,1))); cierra(bm,tela((.02,.02,.02),.2),M)
    if mochila: bm=bmesh.new(); tubo(bm,[(T((0,-.17,.12)),.13,.07),(T((0,-.18,.3)),.14,.09),(T((0,-.16,.47)),.11,.06)]); cierra(bm,tela((.03,.035,.03)),M,.02)
    return M,manos
def caj(c,d,m,giro=0,bis=.01): o=caja(c,d,m,bisel=bis); o.rotation_euler=(0,0,giro); VIVOS.append(o); return o
def ruta(pts,d): # posición y rumbo tras recorrer d metros
    for a,b in zip(pts,pts[1:]):
        L=math.dist(a,b)
        if d<=L or b is pts[-1]: 
            t=d/L; return a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,math.atan2(-(b[0]-a[0]),b[1]-a[1])
        d-=L
def giro_suave(pts,d): # suaviza las esquinas
    q=[ruta(pts,max(0,d+e)) for e in(-.45,-.15,.15,.45)]; return sum(a[0] for a in q)/4,sum(a[1] for a in q)/4,math.atan2(sum(math.sin(a[2]) for a in q),sum(math.cos(a[2]) for a in q))
paso=lambda d: d*2*PI/1.45

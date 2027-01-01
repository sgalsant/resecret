# 4. Sala de control: sala.py CARPETA ANCHO MUESTRAS DESTINO [holo]. Guarda la luz de cada acceso por separado.
# Con «holo» calcula solo la mesa táctica; así el holograma apagado no deja rastro en el resto.
import sys; sys.path.insert(0,sys.argv[1]); from base import *
import numpy as np, time
D=sys.argv[1]; W=int(sys.argv[2]); SPP=int(sys.argv[3]); OUT=sys.argv[4]; T=D+'/tex/'
limpia(); Gs=[f'g{i:02d}' for i in range(24)]
CY=(.07,.45,1); AM=(1,.27,.025); RJ=(1,.045,.02); BL=(.86,.94,1)
suelo=mat('suelo',(.055,.06,.066),.2,var=.12,esc=1.6,coat=.3); t=suelo.node_tree; b=t.nodes['Principled BSDF']
k=t.nodes.new('ShaderNodeTexBrick'); k.offset=0; k.squash=1; co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],k.inputs['Vector'])
for n,v in dict(Scale=1,**{'Mortar Size':.006,'Brick Width':.6,'Row Height':.6}).items(): k.inputs[n].default_value=v
k.inputs['Color1'].default_value=(.055,.06,.066,1); k.inputs['Color2'].default_value=(.075,.08,.088,1); k.inputs['Mortar'].default_value=(.006,.006,.007,1); t.links.new(k.outputs['Color'],b.inputs['Base Color'])
bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.004; bu.invert=True; t.links.new(k.outputs['Fac'],bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal'])
pared=mat('pared',(.15,.17,.19),.5,.1,var=.12,esc=3); oscuro=mat('oscuro',(.035,.038,.042),.4,.3,var=.1,esc=8); metal=mat('metal',(.32,.34,.36),.32,.9,var=.1,esc=12); techo=mat('techo',(.07,.075,.08),.7); gris=mat('gris',(.19,.205,.22),.38,.35,var=.08,esc=10); negro=mat('negro',(.012,.012,.013),.35); cuero=mat('cuero',(.03,.028,.027),.42,bump=.35,esc=90); cab=[mat('cab',c,.6) for c in[(.02,.02,.022),(.02,.06,.16),(.25,.05,.02),(.22,.15,.03)]]
_l={}
def luz(c,f):
    if (c,f) not in _l: _l[(c,f)]=mat('luz',(.6,.6,.6),.3,ecol=c,fuerza=f*.45)
    return _l[(c,f)]
def tira(c,d,col,f,g): return caja(c,d,luz(col,f),bisel=0,lg=Gs[g])
def pantalla(c,w,h,img,g,f=2.2,incl=0,giro=0,marco=.03,fondo=.05):
    p=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(p); p.location=c; p.rotation_euler=(incl,0,giro)
    caja((0,fondo/2+.004,0),(w+2*marco,fondo,h+2*marco),negro,padre=p,bisel=.01)
    m=mat('pan',(.008,.009,.01),.28,emi=T+img,fuerza=f*.62); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.22; plano([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],m,lg=Gs[g],padre=p); return p
# sala
caja((0,0,-.05),(8.4,14,.1),suelo,bisel=0); caja((0,0,6.1),(8.4,14,.2),techo,bisel=0); caja((0,6.1,3),(8.4,.2,6.2),pared,bisel=0); caja((0,-6.9,3),(8.4,.2,6.2),oscuro,bisel=0)
for s in(-1,1):
    caja((s*4.1,0,3),(.2,14,6.2),pared,bisel=0)
    for y in np.arange(-2.5,6,1.65): caja((s*3.97,y,4.5),(.1,1.58,2.7),gris,bisel=.02); caja((s*3.88,y+.82,3),(.22,.14,6),oscuro,bisel=.02)
for y in(-1.6,.2,2,3.8,5.5): caja((0,y,5.82),(8.2,.2,.36),oscuro,bisel=.02); caja((0,y,5.63),(8.2,.34,.03),oscuro)
for s in(-1,1):
    cil((s*2.75,0,5.28),.27,12,metal,'y',n=40)
    for y in np.arange(-3,6,1.2): cil((s*2.75,y,5.28),.29,.05,metal,'y',n=40); caja((s*2.75,y,5.75),(.03,.03,.5),oscuro,bisel=0)
    for dx in(0,.12,.24): cil((s*(1.55+dx),0,5.5),.035,12,metal,'y',n=12)
    # bandeja de cables sobre los armarios
    for dx in(-.3,.3): caja((s*3.45+dx,2.8,3.2),(.03,6,.1),metal)
    for y in np.arange(0,5.8,.3): caja((s*3.45,y,3.17),(.6,.03,.02),metal,bisel=0)
    for i in range(9): cil((s*3.45-.24+i*.06,2.8,3.215+.02*(i%2)),.026,6,cab[i%4],'y',n=10)
# tarima del fondo
caja((0,4.35,.07),(6.1,3.3,.14),suelo,bisel=.01)
# pared del fondo: paneles
for x in(-3.25,3.25): caja((x,5.97,3),(1.2,.08,5.2),gris,bisel=.02)
for z in(5.25,): 
    for x in(-2,-.67,.67,2): caja((x,5.97,z),(1.28,.08,.62),gris,bisel=.02)
caja((0,5.93,2.665),(5.5,.12,.08),oscuro); caja((0,5.93,1.42),(5.5,.2,.08),oscuro); caja((0,5.95,.7),(5.5,.12,1.3),gris,bisel=.02)
# 1 emergencia
for s in(-1,1): tira((s*3.06,2.8,3.06),(.035,5.3,.035),RJ,26,0); tira((s*2.72,5.9,4.95),(.16,.1,.16),RJ,40,0)
# 2 corriente: cuadro eléctrico y focos cálidos
for i in range(18): tira((-2.3+i*.27,5.875,1.17),(.15,.02,.05),RJ if i%7==4 else AM,16,1)
for x in(-2.3,-.78,.78,2.3): cil((x,4.95,5.6),.1,.16,oscuro); cil((x,4.95,5.515),.075,.01,luz((1,.72,.42),45),lg=Gs[1]); area((x,4.95,5.5),(x,5.5,0),.14,.14,46,(1,.68,.38),Gs[1],85)
# 3 ventilación
caja((0,1.1,5.93),(2.5,1.3,.1),negro)
for i in range(30): caja((-1.2+i*.083,1.1,5.84),(.02,1.2,.13),metal,bisel=0)
for a,b2 in(((0,.44,5.84),(2.56,.06,.16)),((0,1.76,5.84),(2.56,.06,.16)),((-1.26,1.1,5.84),(.06,1.3,.16)),((1.26,1.1,5.84),(.06,1.3,.16))): caja(a,b2,metal)
tira((0,1.1,5.875),(2.3,1.15,.01),CY,1.7,2); area((0,1.1,5.7),(0,1.1,0),2.2,1.1,60,(.35,.75,1),Gs[2],120)
# 4 guías del suelo
for s in(-1,1):
    for y in np.arange(-3.9,2.5,.64): cil((s*.98,y,.003),.034,.008,metal,n=20); cil((s*.98,y,.006),.02,.008,luz((1,.55,.22),7),n=16,lg=Gs[3])
tira((0,2.694,.125),(5.9,.008,.008),(1,.55,.22),3.5,3)
# consolas
def consola(x,y,z,w,g,col,imgs,gi=0,ph=.44,taza=0):
    p=bpy.data.objects.new('c',None); bpy.context.scene.collection.objects.link(p); p.location=(x,y,z); p.rotation_euler=(0,0,gi)
    prisma([(-.5,.7),(-.5,.76),(.12,.9),(.2,1.0),(.55,1.0),(.6,0),(.15,0),(.05,.66)],-w/2,w/2,gris,padre=p,bisel=.012)
    for s in(-1,1): prisma([(-.54,.0),(-.54,.8),(.14,.95),(.2,1.05),(.6,1.05),(.64,0)],s*w/2-.03,s*w/2+.03,oscuro,padre=p)
    m=mat('tec',(.02,.02,.02),.45,tex=T+'tecc.png',bump=.4,emi=T+'tece.png',fuerza=3.5); n=math.atan2(.14,.62)
    for i in range(2):
        a=-w/2+.08+i*(w/2-.02); e=a+w/2-.14; plano([(a,-.44,.776),(e,-.44,.776),(e,.06,.889),(a,.06,.889)],m,lg=Gs[g],padre=p)
    for i,im in enumerate(imgs):
        pw=w/2-.12; q=pantalla(((-.5+i)*w/2,.3,1.04+ph/2+.03),pw,ph,im,g,2.6,-.12,0,.018,.035); q.parent=p
    tira((0,-.02,.67),(w-.2,.02,.02),col,12,g).parent=p; tira((0,-.506,.73),(w-.1,.008,.018),col,7,g).parent=p
    if taza: cil((w/2-.14,.1,.98),.04,.09,mat('taza',(.7,.7,.68),.25),padre=p)
def silla(x,y,z,g=0,esc=1,mando=None):
    p=bpy.data.objects.new('s',None); bpy.context.scene.collection.objects.link(p); p.location=(x,y,z); p.rotation_euler=(0,0,g); p.scale=(esc,)*3; k=dict(padre=p)
    caja((0,0,.5),(.52,.5,.11),cuero,bisel=.045,**k); cil((0,0,.27),.03,.36,metal,n=16,**k)
    for i in range(5):
        a=i*1.2566; o=caja((.15*math.cos(a),.15*math.sin(a),.07),(.3,.045,.035),oscuro,**k); o.rotation_euler=(0,0,a); cil((.3*math.cos(a),.3*math.sin(a),.03),.03,.04,negro,'x',n=14,**k)
    o=caja((0,-.27,.9),(.5,.09,.66),cuero,bisel=.042,**k); o.rotation_euler=(.14,0,0); caja((0,-.25,.6),(.07,.05,.3),metal,**k)
    for s in(-1,1): caja((s*.3,-.02,.72),(.07,.34,.045),negro,bisel=.02,**k); caja((s*.3,0,.6),(.035,.05,.22),metal,**k)
    if mando is not None:
        o=caja((0,-.33,1.32),(.34,.1,.2),cuero,bisel=.05,**k); o.rotation_euler=(.14,0,0)
        o=caja((0,-.33,.92),(.56,.03,.74),gris,bisel=.014,**k); o.rotation_euler=(.14,0,0)
        for s in(-1,1):
            caja((s*.4,.12,.74),(.2,.56,.07),gris,bisel=.02,**k); m=mat('tm',(.02,.02,.02),.3,emi=T+('sen2.png' if s>0 else 'gua2.png'),fuerza=1.3); plano([(s*.4-.08,-.02,.779),(s*.4+.08,-.02,.779),(s*.4+.08,.36,.779),(s*.4-.08,.36,.779)],m,lg=Gs[mando],**k); tira((s*.508,.12,.74),(.01,.5,.02),AM,6,mando).parent=p
            o=tira((s*.285,-.35,.95),(.012,.02,.66),AM,5,mando); o.parent=p; o.rotation_euler=(.14,0,0)
consola(-1.85,3.75,.14,1.9,4,CY,['gua1.png','gua2.png'],.12); consola(1.85,3.75,.14,1.9,5,AM,['reg1.png','reg2.png'],-.12)
silla(-2.1,2.95,.14,.25); silla(1.65,2.95,.14,-.35)
consola(-2.02,-.95,0,1.86,18,RJ,['com1.png','com2.png'],.2,.5,1); consola(2.02,-.95,0,1.86,19,AM,['sen1.png','sen2.png'],-.2,.5)
# 7-12 armarios
for k2,(s,j) in enumerate([(-1,0),(-1,1),(-1,2),(1,2),(1,1),(1,0)]):
    g=6+k2; y0=.3+j*1.68; col=CY if k2%2==0 else (.1,.45,1)
    for c in range(2):
        y=y0+.41+c*.81; xf=s*3.05
        caja((s*3.5,y,1.4),(.86,.79,2.7),oscuro,bisel=.01); 
        for e in(-1,1): caja((xf,y+e*.37,1.4),(.06,.045,2.7),negro)
        caja((xf,y,2.72),(.06,.79,.07),negro); caja((xf,y,.08),(.06,.79,.07),negro)
        pts=[(xf,y-.345,.13),(xf,y+.345,.13),(xf,y+.345,2.67),(xf,y-.345,2.67)]
        if s<0: pass
        else: pts=[pts[1],pts[0],pts[3],pts[2]]
        pts=[(a+s*.018,b3,c3) for a,b3,c3 in pts]
        plano(pts,mat('srv',(.02,.02,.02),.35,.5,tex=T+'rackc.png',bump=.5,emi=T+'racke.png',fuerza=8),lg=Gs[g])
        caja((xf-s*.02,y+.33,1.35),(.03,.02,.22),metal)
        for i in range(4): cil((s*3.4,y-.1+i*.05,2.98),.018,.5,cab[i],n=10)
    tira((xf-s*.032,y0+.815,1.4),(.008,.022,2.5),col,15,g); tira((xf-s*.032,y0+.815,2.725),(.008,1.45,.03),BL,9,g)
# 13-16 cámaras
for i in range(4): pantalla((-2.295+i*1.53,5.84,2.03),1.45,1.027,f'cctv{i+1}.png',12+i,2.4)
# 17, 18 colgadas
for s,im,g in((-1,'radar.png',16),(1,'sat.png',17)):
    for dx in(-.3,.3): cil((s*2.2+dx,2.36,5.5),.02,.9,metal,n=12)
    caja((s*2.2,2.36,5.05),(.9,.12,.08),metal); pantalla((s*2.22,2.3,4.62),1.35,1.01,im,g,2.3,-.22,-s*.16,.04,.09)
# 19 y 20 antenas; 21 mesa táctica
cil((0,1,.03),.72,.06,oscuro,n=8); cil((0,1,.42),.34,.76,gris,n=8,r2=.5); cil((0,1,.86),.9,.14,gris,n=48,bisel=.015); cil((0,1,.932),.84,.012,negro,n=64)
def aro(r,z,g,f,col=CY,gr=.02):
    n=72; v=[(q*math.cos(2*math.pi*i/n),1+q*math.sin(2*math.pi*i/n),z) for q in(r,r-gr) for i in range(n)]; obj('aro',v,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],luz(col,f),lg=Gs[g])
aro(.8,.941,20,16); aro(.55,.941,20,7); aro(.905,.9,20,10,gr=.03)
m=bpy.data.materials.new('holo'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(.15,.7,1,1); e.inputs[1].default_value=2; tr=t.nodes.new('ShaderNodeBsdfTransparent'); ad=t.nodes.new('ShaderNodeAddShader'); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],ad.inputs[0]); t.links.new(tr.outputs[0],ad.inputs[1]); t.links.new(ad.outputs[0],o.inputs[0])
m2=m.copy(); m2.node_tree.nodes['Emission'].inputs[1].default_value=.16
from mathutils import noise
n=44; R=.74; vs=[]; idx={}; fs=[]
def alt(x,y): 
    r=math.hypot(x,y)/R; return 1.0+max(0,(1-r**2.5))*(.06+.95*abs(noise.fractal(Vector((x*1.7+3.1,y*1.7+.4,.3)),1,2,5))+.55*math.exp(-((x-.12)**2+(y-.1)**2)*16))
for i in range(n+1):
    for j in range(n+1):
        x,y=(i/n*2-1)*R,(j/n*2-1)*R
        if x*x+y*y<=R*R: idx[i,j]=len(vs); vs.append((x,1+y,alt(x,y)))
for i in range(n):
    for j in range(n):
        q=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
        if all(a in idx for a in q): fs.append(tuple(idx[a] for a in q))
o=obj('holo',vs,fs,m,lg=Gs[20]); w=o.modifiers.new('w','WIREFRAME'); w.thickness=.0045; obj('holo2',vs,fs,m2,lg=Gs[20]); area((0,1,1.3),(0,1,5),.9,.9,14,(.2,.7,1),Gs[20])
# 22 puesto de mando
silla(0,-2.55,.0,0,1.12,21); cil((0,-2.55,.02),.75,.04,oscuro,n=48)
n2=72; v=[(q*math.cos(2*math.pi*i/n2),-2.55+q*math.sin(2*math.pi*i/n2),.045) for q in(.72,.69) for i in range(n2)]; obj('aro',v,[(i,(i+1)%n2,(i+1)%n2+n2,i+n2) for i in range(n2)],luz(AM,14),lg=Gs[21]); area((0,-2.2,5.5),(0,-2.45,0),.25,.25,24,(1,.82,.6),Gs[21],40)
# 23 pantalla principal
caja((0,5.93,3.7),(5.3,.1,1.98),negro,bisel=.02); pantalla((0,5.84,3.7),5.0,1.875,'main.png',22,2.6,0,0,.05)
# 24 control total
for s in(-1,1):
    for y in(-.7,1.1,2.9,4.65): tira((s*1.95,y,5.7),(.5,1.25,.03),BL,6,23); area((s*1.95,y,5.66),(s*1.95,y,0),.5,1.25,34,BL,Gs[23])
    tira((s*3.9,2,5.98),(.04,8,.04),CY,16,23); tira((s*2.95,2.8,.02),(.03,5.1,.03),CY,16,23)
tira((0,5.98,5.66),(7.8,.03,.03),CY,16,23)
# luz mínima de base
area((0,-5.4,4.6),(0,3,1.2),6,2.5,66,(.45,.65,1),'amb'); area((0,1.5,5.4),(0,1.5,0),3,6,44,(.45,.65,1),'amb')
# cámara y salida
s=motor(W,int(W*10/9),SPP); s.cycles.transparent_max_bounces=40; s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[1].default_value=0; s.render.film_transparent=False
camara((0,-5.05,2.72),(0,4,1.95),26.5); vl=s.view_layers[0]; vl.cycles.denoising_store_passes=True
for g in ['amb']+Gs: vl.lightgroups.add(name=g)
s.cycles.use_denoising=False; s.use_nodes=True; t=s.node_tree; t.nodes.clear(); rl=t.nodes.new('CompositorNodeRLayers'); fo=t.nodes.new('CompositorNodeOutputFile'); fo.base_path=OUT; fo.format.file_format='OPEN_EXR'; fo.format.color_depth='16'; fo.format.exr_codec='ZIP'; fo.file_slots.clear(); cm=t.nodes.new('CompositorNodeComposite'); t.links.new(rl.outputs[0],cm.inputs[0])
for g in (['g20'] if len(sys.argv)>5 else ['amb']+Gs):
    d=t.nodes.new('CompositorNodeDenoise'); t.links.new(rl.outputs['Combined_'+g],d.inputs['Image']); t.links.new(rl.outputs['Denoising Normal'],d.inputs['Normal']); t.links.new(rl.outputs['Denoising Albedo'],d.inputs['Albedo']); fo.file_slots.new(g+'_'); t.links.new(d.outputs[0],fo.inputs[-1])
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update()
for i in range(4):
    q=[wv(s,s.camera,Vector((-2.295+i*1.53+a*.725,5.84,2.03+b3*.5135))) for a in(-1,1) for b3 in(-1,1)]; print('CAMARA',round(min(a.x for a in q)*100,3),round((1-max(a.y for a in q))*100,3),round((max(a.x for a in q)-min(a.x for a in q))*100,3),round((max(a.y for a in q)-min(a.y for a in q))*100,3))
s.render.filepath=OUT+'/comb.png'; HOLO=len(sys.argv)>5
if not HOLO:
    for o in list(bpy.data.objects):
        if o.name.startswith('holo'): o.hide_render=True
t0=time.time(); bpy.ops.render.render(); print('LISTO',time.time()-t0)

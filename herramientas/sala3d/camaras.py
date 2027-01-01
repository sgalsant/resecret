# 2. Fotogramas de una cámara: camaras.py CARPETA CÁMARA FOTOGRAMAS DESTINO [ANCHO]. 10 s a 5 por segundo.
import sys,re,time,os; sys.path.insert(0,sys.argv[1]); from personas import *
D=sys.argv[1]; NC=int(sys.argv[2]); FR=eval(sys.argv[3]); OUT=sys.argv[4]; FPS,T=5,10; W=int(sys.argv[5]) if len(sys.argv)>5 else 560; SPP=int(os.environ.get('MUESTRAS','24'))
src=open(D+'/escenarios.py').read(); sec=re.split(r'\n# (?:pasillo|garaje|muelle|almacén)\n',src)[1:][NC-1]; cam=[]
def saca(n,c,esp=0): cam[:]=[c,esp]
exec(sec)
Ob=lambda: [o for o in bpy.context.scene.objects if o.type=='MESH']
def quita(f):
    for o in Ob():
        if f(o.location): bpy.data.objects.remove(o)
PX=[(.42,.27,.19),(.2,.115,.075),(.55,.38,.29),(.3,.18,.12)]; HV=(.9,.38,.04); AMA=(.8,.58,.06); AZ=(.05,.07,.11)
if NC==1:
    ce=lambda a,b: abs(a-b)<.02
    quita(lambda l: ce(abs(l.x),1.55) and ce(l.y,8)); quita(lambda l: ce(abs(l.x),1.47) and ce(l.y,8)); quita(lambda l: l.z>.5 and l.z<2 and ((l.x<-1.3 and ce(l.y,11.4)) or (l.x>1.3 and ce(l.y,8.4))))
    for s_,yd in((-1,11.4),(1,8.4)):
        a,b=yd-.55,yd+.55
        for y0,y1 in((-2,a),(b,18)): caja((s_*1.55,(y0+y1)/2,1.4),(.1,y1-y0,3),P,bisel=0); caja((s_*1.47,(y0+y1)/2,.9),(.03,y1-y0,.12),K,bisel=0)
        caja((s_*1.55,yd,2.5),(.1,1.1,.8),P,bisel=0); caja((s_*3,yd,-.05),(3,3,.1),G); caja((s_*4,yd,1.4),(.1,3,3),P); caja((s_*3,yd+1.5,1.4),(3,.1,3),P); area((s_*2.9,yd,2.6),(s_*2.9,yd,0),1,1,45,(1,1,1))
        o=caja((s_*1.98,b+.02,1.05),(.85,.05,2.1),K)
if NC==2: caja((-3.3,5.75,.28),(.12,.2,.3),L); area((-3.3,5.9,.5),(-2.4,6.8,.5),.25,.25,26,(1,1,1))
if NC==3:
    for o in Ob():
        l=o.location
        if abs(l.x-7)<1.45 and l.y>10.3 and l.z>0: l.y+=1.5
    BAR=[o for o in Ob() if (o.name.startswith('b') and not o.name.startswith('base')) or (-6<o.location.x<-1 and o.location.y>5)]; Z0={o.name:o.location.z for o in BAR}
if NC==4:
    quita(lambda l: l.x<-1.7 and l.x>-4.4 and 10.1<l.y<12.95 and l.z<6); quita(lambda l: abs(l.x-.5)<.01 and abs(l.y-9)<.01); caja((-5.9,11.5,1.5),(.1,6,7),P)
onda=lambda t,p,f=0: math.sin(2*PI*t/p+f)
def escena(t):
    if NC==1:
        d=1.575*t; x,y,g=giro_suave([(-.35,-1.8),(-.45,11.4),(-3.2,11.4)],d); persona(x,y,g,paso(d),bata=True,chaq=(.72,.74,.76),pant=(.1,.1,.13),br=[(.62,1.35,-.12)]*2,tablet=True,piel=PX[1],coleta=True,alt=1.7)
        d=1.52*(t-1.1)
        if 0<=d<=12.9:
            x,y,g=giro_suave([(3.1,8.4),(.6,8.4),(.62,-1.4)],d); M,_=persona(x,y,g,paso(d),chaq=(.12,.16,.22),piel=PX[0],br=[(.75,.85,.02)]*2,alt=1.8); p=M@Vector((0,.44,1.09)); caj(p,(.46,.34,.3),tela((.5,.36,.22)),g)
        persona(-1.0,15.4,PI+.12*onda(t,10),None,gorra=(.02,.025,.04),chaq=AZ,piel=PX[2],br=[(.35,.5+.05*onda(t,5),-.02)]*2,mira=.5*onda(t,10,1),alt=1.84)
    if NC==2:
        d=1.58*t; x,y,g=giro_suave([(2.4,-2.2),(2.6,3),(3.6,5),(3.6,11.2),(1.4,11.2)],d); M,ma=persona(x,y,g,paso(d),gorra=(.02,.025,.04),chaq=AZ,piel=PX[2],br=[(.1-.3*math.sin(paso(d)),.35,.12),(.45,.85,.05)],alt=1.82)
        a=M@ma[1]; f=M.to_3x3()@Vector((.55*onda(t,5),1,-.28)); l=bpy.data.lights.new('li','SPOT'); l.energy=420; l.spot_size=.62; l.spot_blend=.5; l.shadow_soft_size=.03; o=bpy.data.objects.new('li',l); bpy.context.scene.collection.objects.link(o); f.normalize(); o.location=a+f*.16; o.rotation_euler=f.to_track_quat('-Z','Y').to_euler(); VIVOS.append(o)
        persona(-2.95,6.75,-PI/2,None,agach=.92,incl=.45+.05*onda(t,2.5),chaq=(.12,.22,.4),pant=(.1,.18,.33),piel=PX[3],br=[(1.25+.12*onda(t,1.25),.55,0),(1.05+.2*onda(t,1.25,2),.8,0)],mira=.15*onda(t,5))
    if NC==3:
        b=.05*onda(t,5)
        for o in BAR: o.location.z=Z0[o.name]+b
        d=1.56*t; x,y,g=giro_suave([(6.5,10.85),(4.3,10.85),(3.9,-2.9)],d); M,_=persona(x,y,g,paso(d),casco=AMA,chaleco=HV,chaq=AZ,piel=PX[0],coleta=True,br=[(.75,.85,.02)]*2,alt=1.72); caj(M@Vector((0,.44,1.08)),(.5,.36,.32),tela((.5,.36,.22)),g)
        q=1.35+.75*onda(t,2); M,ma=persona(3.25,8.2,PI/2,None,casco=(.85,.85,.85),chaleco=HV,chaq=AZ,piel=PX[1],br=[(.3,q*.9,.9+.3*onda(t,2)),(.3,q*.9,.9+.3*onda(t,2))],alt=1.82)
        for s_,h in zip((-1,1),ma): e=M@h; o=cil(e+Vector((0,0,.2)),.028,.36,BAS,n=12); VIVOS.append(o)
        persona(-3.3,18.6,-PI/2-.3,None,z=1+b,chaq=(.5,.5,.48),piel=PX[2],incl=.18+.1*onda(t,2.5),br=[(.9+.4*onda(t,2.5),.5,0),(.9+.4*onda(t,2.5,PI),.5,0)],alt=1.78)
    if NC==4:
        d=1.59*t; x,y,g=giro_suave([(-3.3,11.5),(-.1,11.5),(-.05,-1.6)],d); M,_=persona(x,y,g,paso(d),casco=AMA,chaleco=HV,chaq=AZ,piel=PX[3],incl=.1,br=[(.7,.25,-.08)]*2)
        for c,dm,m in(((0,1.35,.12),(.72,1.15,.1),O),((-.02,1.35,.45),(.66,.9,.54),C_[0]),((.05,1.3,.9),(.5,.55,.36),C_[3]),((0,.72,.6),(.06,.06,1.0),K_)): caj(M@Vector(c),dm,m,g)
        persona(1.22,5.6,-PI/2,None,chaq=(.13,.2,.32),piel=PX[1],coleta=True,br=[(1.5+.45*onda(t,5),.35,0),(1.5+.45*onda(t,5),.35,0)],mira=.2*onda(t,5),alt=1.7); caj((1.95,5.6,1.62+.16*onda(t,5)),(.36,.4,.28),C_[2],0)
        persona(-1.15,3.4,PI/2+.5,None,gorra=(.3,.3,.3),chaq=(.6,.6,.6),piel=PX[0],br=[(.68,1.3,-.1),(.68+.06*onda(t,1),1.3,-.1)],tablet=True,mira=.45*onda(t,10))
if NC==3: BAS=mat('bas',(1,.4,.1),ecol=(1,.45,.15),fuerza=14)
if NC==4: C_=C
cam[0]={1:((1.1,-.6,2.55),(-.3,7,.75),21),2:((3.2,-1.6,2.75),(-.5,8,.75),22.5),3:((3.6,-6,4.9),(1.0,9,.9),30),4:((.9,-3.2,4.2),(-.1,8,1.0),27)}[NC]
K_=tela((.05,.05,.05)); camara(*cam[0]); s=motor(W,round(W*.708),SPP,'Standard'); s.world.use_nodes=True; n=s.world.node_tree.nodes['Background']; n.inputs[0].default_value=(.5,.6,.7,1); n.inputs[1].default_value=cam[1]; s.view_settings.exposure=.3; s.render.use_persistent_data=True; s.cycles.max_bounces=5; s.render.image_settings.color_mode='RGB'
for f in FR:
    t0=time.time(); borra(); escena(f/FPS); s.cycles.seed=f; s.render.filepath=f'{OUT}/c{NC}_{f:03d}.png'; bpy.ops.render.render(write_still=True); print('CUADRO',NC,f,round(time.time()-t0,1),flush=True)

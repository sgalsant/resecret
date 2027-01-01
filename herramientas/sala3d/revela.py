# 5. Revela las fotos de la sala: revela.py ORIGEN DESTINO ANCHO [comparar]
# Las luces se abren por niveles (F fácil, M medio, D difícil), y cada nivel en su orden. Hay una foto por
# nivel y número de luces; el juego apila las tres con mezcla «screen». La sala completa tiene foto propia.
import sys, glob, bpy, numpy as np
from PIL import Image
IN,OUT,AN=sys.argv[1],sys.argv[2],int(sys.argv[3])
def lee(g):
    i=bpy.data.images.load(glob.glob(f'{IN}/{g}_*.exr')[0]); w,h=i.size; a=np.empty(w*h*4,'f'); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1,:,:3]
AMB=lee('amb'); L=[lee(f'g{i:02d}') for i in range(24)]
def borr(a,r): # gaussiana por FFT
    h,w,_=a.shape; m=int(r*3)+1; a=np.pad(a,((m,m),(m,m),(0,0)),'edge'); H,Wd,_=a.shape
    fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(Wd)[None]; k=np.exp(-2*(np.pi*r)**2*(fx**2+fy**2))[...,None]
    return np.fft.irfft2(np.fft.rfft2(a,axes=(0,1))*k,s=(H,Wd),axes=(0,1))[m:m+h,m:m+w]
def tono(x): # curva de película, con altas luces que se desaturan
    A=np.array([[.59719,.35458,.04823],[.076,.90834,.01566],[.0284,.13383,.83777]]); B=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]])
    x=x@A.T; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return np.clip(x@B.T,0,1)
rng=np.random.default_rng(2)
def revela(x,e,grano=.006):
    x=x*e; h,w,_=x.shape; br=np.minimum(np.maximum(x-.7,0),6); x=x+.16*borr(br,w*.006)+.13*borr(br,w*.022)+.08*borr(br,w*.07)
    yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j]; x*=(1-.28*np.clip((xx**2+yy**2)/2,0,1))[...,None]
    y=tono(x); y=np.where(y<=.0031308,12.92*y,1.055*np.maximum(y,1e-9)**(1/2.4)-.055); return np.clip(y+rng.normal(0,grano,(h,w,1)) if grano else y,0,1)
def guarda(n,y):
    im=Image.fromarray((y*255).astype('uint8')); w,h=im.size
    if AN!=w: im=im.resize((AN,AN*h//w),Image.LANCZOS)
    im.save(f'{OUT}/{n}.png')
NIVEL={'f':(0,6,3.3,1),'m':(6,18,2.5,0),'d':(18,23,2.3,0)} # primera luz, última, exposición, con luz de base
def capa(c,k):
    a,b,e,base=NIVEL[c]; x=AMB*(1.2 if base else 0)
    for q in L[a:a+k]: x=x+q
    return revela(x,e,.006 if base else 0)
if 'comparar' in sys.argv: # enseña al lado la suma exacta de las luces
    pan=lambda a,b: 1-(1-a)*(1-b)
    for f,m,d in((6,0,0),(1,3,0),(0,0,5),(3,8,2),(6,12,0),(2,1,5),(6,12,5)):
        n=f+m+d; x=AMB*(1+.05*n)
        for q in L[:f]+L[6:6+m]+L[18:18+d]: x=x+q
        real=revela(x,3.6*(1-.45*(n/24)**.8)); y=capa('f',f)
        if m: y=pan(y,capa('m',m))
        if d: y=pan(y,capa('d',d))
        print(f,m,d,'error medio',round(float(np.abs(y-real).mean())*255,1),'brillo',round(float(y.mean()*255),1),'real',round(float(real.mean()*255),1)); guarda(f'x{f}-{m}-{d}',np.concatenate([y,real],1))
else:
    for c,(a,b,_,base) in NIVEL.items():
        for k in range(0 if base else 1,b-a+1): guarda(f'{c}{k}',capa(c,k))
    x=AMB*2.2
    for q in L: x=x+q
    guarda('final',revela(x,3.6*.55))

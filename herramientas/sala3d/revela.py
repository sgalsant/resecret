# 5. Suma la luz de los accesos abiertos y revela cada foto: revela.py ORIGEN DESTINO 0,1,2... ANCHO
import sys, glob, bpy, numpy as np
from PIL import Image, ImageFilter
IN,OUT=sys.argv[1],sys.argv[2]; EST=[int(x) for x in sys.argv[3].split(',')]; AN=int(sys.argv[4])
def lee(g):
    i=bpy.data.images.load(glob.glob(f'{IN}/{g}_*.exr')[0]); w,h=i.size; a=np.empty(w*h*4,'f'); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1,:,:3]
M={'amb':1.0}; K=[1]*24
P=[lee('amb')]+[lee(f'g{i:02d}')*K[i] for i in range(24)]
def borr(a,r): # gaussiana por FFT
    h,w,_=a.shape; m=int(r*3)+1; a=np.pad(a,((m,m),(m,m),(0,0)),'edge'); H,Wd,_=a.shape
    fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(Wd)[None]; k=np.exp(-2*(np.pi*r)**2*(fx**2+fy**2))[...,None]
    return np.fft.irfft2(np.fft.rfft2(a,axes=(0,1))*k,s=(H,Wd),axes=(0,1))[m:m+h,m:m+w]
def tono(x): # curva de película, con altas luces que se desaturan
    A=np.array([[.59719,.35458,.04823],[.076,.90834,.01566],[.0284,.13383,.83777]]); B=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]])
    x=x@A.T; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return np.clip(x@B.T,0,1)
acc=P[0].copy(); rng=np.random.default_rng(2)
for n in range(25):
    if n: acc=acc+P[n]+P[0]*.05
    if n not in EST: continue
    e=3.6*(1-.45*(n/24)**.8); x=acc*e; h,w,_=x.shape; br=np.minimum(np.maximum(x-.7,0),6); x=x+.16*borr(br,w*.006)+.13*borr(br,w*.022)+.08*borr(br,w*.07)
    yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j]; x*=(1-.28*np.clip((xx**2+yy**2)/2,0,1))[...,None]
    y=tono(x); y=np.where(y<=.0031308,12.92*y,1.055*np.maximum(y,1e-9)**(1/2.4)-.055)+rng.normal(0,.006,(h,w,1)); im=Image.fromarray((np.clip(y,0,1)*255).astype('uint8')); 
    if AN!=w: im=im.resize((AN,AN*h//w),Image.LANCZOS)
    im.save(f'{OUT}/{n:02d}.png')

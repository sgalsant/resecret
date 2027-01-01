# 3. Une los fotogramas de c2/ en vídeos y deja en tex/ la imagen fija de cada monitor.
import sys,glob,subprocess,numpy as np,imageio_ffmpeg
from PIL import Image
FF=imageio_ffmpeg.get_ffmpeg_exe(); DST=sys.argv[1]
for c in range(1,5):
    fs=sorted(glob.glob(f'c2/c{c}_*.png')); L=[]
    for f in fs:
        a=np.asarray(Image.open(f).convert('RGB'),float)/255; g=a@np.array([.3,.59,.11]); a=g[...,None]*.42+a*.58; a=np.clip(a*{1:1.1,2:1.35,3:1.25,4:1.3}[c],0,1)**.84*np.array([.93,1,1.0])*.97+np.array([.008,.018,.022]); L.append((np.clip(a,0,1)*255).astype('uint8'))
    Image.fromarray(L[{1:19,2:20,3:33,4:28}[c]]).save(f'tex/cctv{c}.png'); Image.fromarray(L[{1:19,2:20,3:33,4:28}[c]]).save(f'{DST}/cam{c}.webp',quality=80)
    h,w,_=L[0].shape; raw=b''.join(x.tobytes() for x in L); b=[FF,'-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','5','-i','-','-pix_fmt','yuv420p','-vf','crop=trunc(iw/2)*2:trunc(ih/2)*2','-g','25']
    subprocess.run(b+['-c:v','libvpx-vp9','-crf','33','-b:v','0',f'{DST}/cam{c}.webm'],input=raw,check=True); subprocess.run(b+['-c:v','libx264','-crf','25','-preset','slow','-movflags','+faststart',f'{DST}/cam{c}.mp4'],input=raw,check=True); print(c,len(L),w,h)

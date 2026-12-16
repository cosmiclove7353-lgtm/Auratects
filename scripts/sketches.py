import cv2, numpy as np, sys, json
from PIL import Image
out=sys.argv[1]; keys=sys.argv[2:]
meta={}
for k in keys:
  im=cv2.imread(f'{out}/{k}.webp'); h,w=im.shape[:2]
  sc=1800/max(h,w); im=cv2.resize(im,(int(w*sc),int(h*sc)),interpolation=cv2.INTER_AREA)
  g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
  inv=255-g; bl=cv2.GaussianBlur(inv,(0,0),8)
  sk=cv2.divide(g,255-bl,scale=256); sk=np.clip(sk,0,255).astype(np.float32)/255
  sk=np.power(sk,2.4)
  hh,ww=g.shape; yy,xx=np.mgrid[0:hh,0:ww]
  hatch=(np.sin((xx+yy)*0.9)*0.5+0.5)
  dark=1-g.astype(np.float32)/255
  tone=np.clip((dark-0.4)*1.5,0,1)*(hatch>0.7)*0.4
  a=np.clip((1-sk)*1.15+tone,0,1); a=np.where(a<0.06,0,a)
  # composite onto paper so it's opaque (used in compare slider)
  paper=np.array([239,237,232],np.float32)/255; ink=np.array([44,43,41],np.float32)/255
  rgb=paper*(1-a[...,None])+ink*a[...,None]
  Image.fromarray((rgb*255).astype(np.uint8)).save(f'{out}/sketch-{k}.webp',quality=80,method=6)
  meta[f'sketch-{k}']=(rgb.shape[1],rgb.shape[0]); print(k,rgb.shape[:2])
print(json.dumps(meta))

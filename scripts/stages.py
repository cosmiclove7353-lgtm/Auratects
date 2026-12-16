import cv2, numpy as np, sys
from PIL import Image
src=sys.argv[1]; out=sys.argv[2]
im=cv2.imread(src); im=cv2.resize(im,(2000,1500),interpolation=cv2.INTER_AREA)
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
# technical linework
sm=cv2.bilateralFilter(im,9,60,60); sm=cv2.bilateralFilter(sm,9,60,60)
gs=cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY)
ed=cv2.Canny(gs,40,110)
# keep longer segments: remove tiny components
n,lab,st,_=cv2.connectedComponentsWithStats(ed,8)
keep=np.zeros_like(ed)
for i in range(1,n):
  if st[i,cv2.CC_STAT_AREA]>=38: keep[lab==i]=255
ed=cv2.GaussianBlur(keep,(3,3),0)
a=np.clip(ed.astype(np.float32)/255*1.6,0,1)
rgba=np.dstack([np.full_like(g,22),np.full_like(g,24),np.full_like(g,26),(a*255).astype(np.uint8)])
Image.fromarray(rgba,'RGBA').save(out+'/stage-lines.webp',quality=85,method=6, lossless=False)
# pencil sketch
inv=255-g; bl=cv2.GaussianBlur(inv,(0,0),9)
sk=cv2.divide(g,255-bl,scale=256); sk=np.clip(sk,0,255).astype(np.float32)/255
sk=np.power(sk,2.2)  # darken strokes
# hatching texture
h,w=g.shape; yy,xx=np.mgrid[0:h,0:w]
hatch=(np.sin((xx+yy)*0.9)*0.5+0.5)
dark=1-g.astype(np.float32)/255
tone=np.clip((dark-0.45)*1.6,0,1)*(hatch>0.72)*0.35
alpha=np.clip((1-sk)*1.15+tone,0,1)
alpha=np.where(alpha<0.06,0,alpha)
rgba=np.dstack([np.full_like(g,48),np.full_like(g,46),np.full_like(g,44),(alpha*255).astype(np.uint8)])
Image.fromarray(rgba,'RGBA').save(out+'/stage-sketch.webp',quality=82,method=6)
# clay / massing model
st_=cv2.edgePreservingFilter(im,flags=1,sigma_s=80,sigma_r=0.35)
cg=cv2.cvtColor(st_,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
cg=0.62+cg*0.4
cg=np.clip(cg,0,1)
clay=np.dstack([cg*0.985,cg*0.975,cg*0.955])
clay=clay*(1-a[...,None]*0.55)
clayi=(np.clip(clay,0,1)*255).astype(np.uint8)
Image.fromarray(clayi).save(out+'/stage-form.webp',quality=82,method=6)
print('ok')

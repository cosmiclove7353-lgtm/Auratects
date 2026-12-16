import sys, os
from PIL import Image, ImageEnhance, ImageOps
import numpy as np
S='/home/claude/srcimg/'; S2='/home/claude/srcimg2/'; T=S+'archi-free-architect-portfolio-html-css-template/images/'
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
M = {
 # exteriors
 'villa-pool-day':      (S2+'Villa-Website/src/assets/Slider-Img/Slide3.jpg', .78, None),
 'house-dusk-render':   (S+'Interior_Design_Website/images/1.jpg', .80, None),
 'house-night-timber':  (S2+'EstateAgency/assets/img/slide-3.jpg', .85, None),
 'house-modern-facade': (S+'Faname--RealEstate/img/bg2.jpg', .80, None),
 'villa-mediterranean': (S2+'Villa-Website/src/assets/Slider-Img/Slide2.jpg', .72, None),
 'cabin-night':         (T+'main-banner3.jpg', .85, None),
 'white-house':         (T+'main-banner1.jpg', .80, None),
 'white-facade':        (T+'portfolio-image-2.jpg', .80, None),
 'bronze-fins':         (T+'portfolio-image-4.jpg', .85, None),
 'glass-tower':         (S+'Faname--RealEstate/img/f2.jpg', .75, None),
 'tower-grid':          (S+'Faname--RealEstate/img/pexels-josé-francisco-garcía-1927012.jpg', .75, None),
 # hospitality / landscape
 'resort-garden':       (S2+'Roberto---Hotel-Resort/images/news2.jpg', .72, None),
 'infinity-deck':       (S2+'beach-resort-hotel_cappa_html_template/img/slider/3.jpg', .70, None),
 'beach-restaurant':    (S2+'beach-resort-hotel_cappa_html_template/img/restaurant/1.jpg', .78, None),
 'terrace-dusk':        (S2+'beach-resort-hotel_cappa_html_template/img/restaurant/2.jpg', .75, None),
 'suite-mountain':      (S2+'Roberto---Hotel-Resort/images/news1.jpg', .85, None),
 'suite-sea':           (S2+'beach-resort-hotel_cappa_html_template/img/rooms/2.jpg', .78, None),
 'garden-path-night':   (S2+'vision-luxury-villas-website/img/Gallery/gallery-2.jpg', .80, None),
 'pool-garden':         (S2+'vision-luxury-villas-website/img/Villas/villa-3.jpg', .70, None),
 'pool-city':           (S2+'vision-luxury-villas-website/img/Villas/villa-5.jpg', .72, None),
 'courtyard-pavilion':  (S2+'vision-luxury-villas-website/img/hero.jpg', .78, None),
 'lodge-pool':          (S2+'vision-luxury-villas-website/img/Gallery/gallery-7.jpg', .80, None),
 # interiors
 'living-minimal':      (S+'cosy-lines/img/interior-design.jpg', .85, None),
 'dining-pendant':      (S+'cosy-lines/img/gallery/gallery5.jpg', .85, None),
 'dining-daylight':     (S+'cosy-lines/img/shop/products-1.jpg', .85, None),
 'lounge-sunlit':       (S+'cosy-lines/img/shop/products-3.jpg', .85, None),
 'chair-study':         (S+'cosy-lines/img/shop/products-4.jpg', .85, None),
 'dining-garden':       (S+'Faname--RealEstate/img/block1.jpg', .82, None),
 'living-white':        (S+'modernspace-interior-design-html-template/assets/images/banner_bg.jpg', .85, None),
 'living-window':       (S+'InteriorWebsite/img/about/archi.jpg', .85, None),
 'living-open':         (S2+'EstateAgency/assets/img/slide-1.jpg', .82, None),
 'stair-living':        (S+'Interior_Design_Website/images/6.jpg', .85, None),
 'executive-office':    (S2+'Roberto---Hotel-Resort/images/pic-welcome.jpg', .80, None),
 'open-office':         (S+'InteriorWebsite/img/slider-images/image4.jpg', .80, None),
 'workspace-loft':      (S+'InteriorWebsite/img/slider-images/image3.jpg', .80, None),
 'lounge-bar':          (S+'InteriorWebsite/img/slider-images/image6.jpg', .70, None),
 # drawings / construction
 'plan-drawing':        (S+'Faname--RealEstate/img/bg3.jpg', .85, None),
 'site-helmet':         (S+'InteriorWebsite/img/about/cons.jpg', .80, None),
}
def grade(im, sat):
    im = ImageEnhance.Color(im).enhance(sat)
    a = np.asarray(im).astype(np.float32)/255
    # gentle filmic S-curve + lifted blacks + warm highlights / cool shadows
    a = 0.5 + (a-0.5)*1.04
    a = a*0.965 + 0.022
    lum = a.mean(2, keepdims=True)
    warm = np.array([1.018,1.0,0.972]); cool=np.array([0.985,1.0,1.02])
    a = a*(lum*warm + (1-lum)*cool)
    return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
import json
meta={}
for name,(src,sat,_) in M.items():
    if not os.path.exists(src): print('MISSING',name,src); continue
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    im = grade(im, sat)
    L = im.copy(); L.thumbnail((2400,2400), Image.LANCZOS); L.save(f'{OUT}/{name}.webp', quality=80, method=6)
    s = im.copy(); s.thumbnail((960,960), Image.LANCZOS); s.save(f'{OUT}/{name}-sm.webp', quality=78, method=6)
    meta[name]={'w':L.size[0],'h':L.size[1]}
    print(name, L.size)
json.dump(meta, open(f'{OUT}/_meta.json','w'), indent=1)

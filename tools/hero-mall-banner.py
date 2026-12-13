# Hero slide 2 (קניון המוצרים): tilted cards of the V2 mall images on the dark brand background.
import random, math, sys
from PIL import Image, ImageDraw, ImageFilter
SRC = sys.argv[1]; OUT = sys.argv[2]
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def bg(W,H,ox,oy,seed):
    # horizontal brand gradient: coral → plum → navy (left → right)
    stops=[(0,(226,128,108)),(0.18,(160,86,112)),(0.42,(74,48,98)),(0.65,(30,34,82)),(1,(18,24,62))]
    row=Image.new('RGB',(W,1))
    for x in range(W):
        t=x/(W-1)
        for i in range(len(stops)-1):
            if stops[i][0]<=t<=stops[i+1][0]:
                u=(t-stops[i][0])/(stops[i+1][0]-stops[i][0]); row.putpixel((x,0),lerp(stops[i][1],stops[i+1][1],u)); break
    im=row.resize((W,H)).convert('RGBA')
    # vertical darkening top/bottom
    v=Image.new('L',(1,H))
    for y in range(H): v.putpixel((0,y),int(60*abs(y/H-0.5)*2))
    im=Image.alpha_composite(im,Image.merge('RGBA',[Image.new('L',(W,H),0)]*3+[v.resize((W,H))]))
    # gold light rays from behind the cards
    rays=Image.new('L',(W,H),0); d=ImageDraw.Draw(rays); R=max(W,H)*1.6
    for k in range(28):
        a=k/28*2*math.pi; w=0.045
        d.polygon([(ox,oy),(ox+R*math.cos(a-w),oy+R*math.sin(a-w)),(ox+R*math.cos(a+w),oy+R*math.sin(a+w))],fill=34 if k%2 else 20)
    rays=rays.filter(ImageFilter.GaussianBlur(H*0.012))
    import numpy as np
    yy,xx=np.mgrid[0:H,0:W]; dist=np.hypot(xx-ox,yy-oy)
    fall=np.clip(1-dist/(H*0.95),0,1)**1.4
    rays=Image.fromarray((np.asarray(rays,dtype=np.float32)*fall*1.6).clip(0,255).astype('uint8'))
    im=Image.alpha_composite(im,Image.merge('RGBA',[Image.new('L',(W,H),c) for c in (255,214,140)]+[rays]))
    # bokeh
    rnd=random.Random(seed); bk=Image.new('RGBA',(W,H),(0,0,0,0)); bd=ImageDraw.Draw(bk)
    for _ in range(46):
        x=rnd.uniform(0,W); y=rnd.uniform(0,H); r=rnd.uniform(H*0.006,H*0.022)
        col=rnd.choice([(255,214,150),(255,190,170),(220,200,255)]); bd.ellipse((x-r,y-r,x+r,y+r),fill=col+(rnd.randint(30,80),))
    im=Image.alpha_composite(im,bk.filter(ImageFilter.GaussianBlur(H*0.004)))
    return im
def sparkle(im,x,y,s):
    sp=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(sp); c=(251,200,90,255)
    d.polygon([(x,y-s),(x+s*0.22,y-s*0.22),(x+s,y),(x+s*0.22,y+s*0.22),(x,y+s),(x-s*0.22,y+s*0.22),(x-s,y),(x-s*0.22,y-s*0.22)],fill=c)
    glow=sp.filter(ImageFilter.GaussianBlur(s*0.6))
    return Image.alpha_composite(Image.alpha_composite(im,glow),sp)
def card(path,size,angle,border,radius):
    ss=3; S=size*ss
    ph=Image.open(path).convert('RGB').resize((S-2*border*ss,S-2*border*ss),Image.LANCZOS)
    c=Image.new('RGBA',(S,S),(255,255,255,255)); c.paste(ph,(border*ss,border*ss))
    m=Image.new('L',(S,S),0); ImageDraw.Draw(m).rounded_rectangle((0,0,S-1,S-1),radius*ss,fill=255)
    im=Image.new('RGBA',(S,S),(0,0,0,0)); im.paste(c,(0,0),m)
    # rounded inner photo corners
    mi=Image.new('L',(S,S),0); ImageDraw.Draw(mi).rounded_rectangle((border*ss,border*ss,S-border*ss-1,S-border*ss-1),max(1,(radius-border))*ss,fill=255)
    white=Image.new('RGBA',(S,S),(255,255,255,255)); inner=Image.composite(im,white,mi); im=Image.composite(inner,Image.new('RGBA',(S,S),(0,0,0,0)),m)
    im=im.resize((size,size),Image.LANCZOS)
    return im.rotate(angle,Image.BICUBIC,expand=True)
def place(im,cd,cx,cy):
    W,H=im.size; sh=Image.new('RGBA',im.size,(0,0,0,0))
    a=cd.split()[3].point(lambda p:int(p*0.55)); blk=Image.new('RGBA',cd.size,(8,10,40,255)); blk.putalpha(a)
    sh.paste(blk,(int(cx-cd.width/2),int(cy-cd.height/2+cd.height*0.04)),blk)
    im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(cd.height*0.05)))
    lay=Image.new('RGBA',im.size,(0,0,0,0)); lay.paste(cd,(int(cx-cd.width/2),int(cy-cd.height/2)),cd)
    return Image.alpha_composite(im,lay)
def build(W,H,layout,sparks,ox,oy,name,sizes):
    im=bg(W,H,ox,oy,7)
    for key,cx,cy,s,ang in layout:
        im=place(im,card(f'{SRC}/{key}.webp',int(s),ang,max(4,int(s*0.035)),int(s*0.08)),cx,cy)
    for x,y,s in sparks: im=sparkle(im,x,y,s)
    im=im.convert('RGB')
    for w in sizes: im.resize((w,int(H*w/W)),Image.LANCZOS).save(f'{OUT}/{name}-{w}.webp' if 'wide' in name or True else '',quality=82,method=6)
# wide 3:1 desktop (2400x800); cards in the left 55% (text sits on the right, navy side)
k=2
build(2400,800,[
  ('fashion',160*k,130*k,150*k,8),('home',185*k,277*k,150*k,-5),('electronics',360*k,200*k,222*k,3),
  ('electric',545*k,125*k,176*k,-4),('kids',545*k,287*k,166*k,3)],
  [(74*k,55*k,6*k),(380*k,45*k,5*k),(60*k,215*k,5*k),(665*k,70*k,8*k),(650*k,345*k,7*k),(280*k,372*k,4*k)],720,400,'hero-c2m-wide',[2400,1600])
# 16:9 mobile (1600x900)
build(1600,900,[
  ('fashion',115*k,165*k,150*k,8),('home',150*k,332*k,150*k,-5),('electronics',280*k,225*k,212*k,3),
  ('electric',430*k,150*k,176*k,-4),('kids',435*k,315*k,162*k,3)],
  [(70*k,72*k,5*k),(350*k,63*k,6*k),(45*k,260*k,5*k),(530*k,85*k,7*k),(520*k,380*k,7*k),(210*k,410*k,4*k)],560,460,'hero-c2m',[1600,800])

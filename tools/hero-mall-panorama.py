from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter1d
L=Image.open('/home/claude/v4/electric.png').convert('RGB'); R=Image.open('/home/claude/v4/electronics.png').convert('RGB')
def make(W,H,S,top,ov,out):
    a=np.asarray(L.resize((S,S),Image.LANCZOS).crop((0,top,S,top+H))).astype(np.float32)
    b=np.asarray(R.resize((S,S),Image.LANCZOS).crop((0,top,S,top+H))).astype(np.float32)
    # match the right shot's tone to the left one, per row, using the strips that meet at the seam
    la=gaussian_filter1d(a[:,-60:,:].mean(axis=1),40,axis=0); rb=gaussian_filter1d(b[:,:60,:].mean(axis=1),40,axis=0)
    gain=np.clip(la/np.maximum(rb,1),0.85,1.15)
    ramp=np.clip(1-np.arange(S)/(S*0.55),0,1)[None,:,None]
    b=b*(1+(gain[:,None,:]-1)*ramp)
    w=2*S-ov; c=np.zeros((H,max(W,w),3),np.float32)
    c[:,:S]=a
    t=np.clip((np.arange(S)-0)/ov,0,1)[None,:,None]  # right image fades in over the overlap
    region=c[:,S-ov:S-ov+S].copy()
    c[:,S-ov:S-ov+S]=region*(1-t)+b*t
    if W>w:
        edge=gaussian_filter1d(b[:,-40:,:].mean(axis=1),25,axis=0)
        c[:,w:]=edge[:,None,:]
        bw=160
        for i in range(bw):
            k=i/bw; x=w-bw+i; c[:,x]=c[:,x]*(1-k)+edge*k
    Image.fromarray(c[:,:W].clip(0,255).astype('uint8')).save(out)
make(1600,900,920,10,110,'/home/claude/v5/p169.png')
make(2400,800,1000,120,110,'/home/claude/v5/p31.png')

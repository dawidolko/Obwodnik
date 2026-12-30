"""
Cuts every lamp picture to the part it lights, fades its edge to black, saves it as webp and writes
src/lib/content/house.ts from the boxes and the camera map. Run from the root of the repository after
scene.py: python .tools/house/layers.py <render dir>. Then format the written file with prettier.
"""
import sys,json,os
import numpy as np
from PIL import Image, ImageFilter
src,out=sys.argv[1],'public/house'; os.makedirs(out,exist_ok=True)
G=['kitchen','hall','living','bath','landing','bed','tv','floorlamp','bedside','worktop','mirror']
base=np.asarray(Image.open(f'{src}/base.png').convert('RGB')).astype(int); H,W=base.shape[:2]; info={}; total=0
for g in G:
    im=np.asarray(Image.open(f'{src}/{g}.png').convert('RGB')).astype(int); d=(im-base).max(2)
    m=Image.fromarray(np.clip(d,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(4)); a=np.asarray(m)>3
    ys=np.where(a.mean(1)>.002)[0]; xs=np.where(a.mean(0)>.002)[0]; x0,x1=max(0,xs[0]-24)//8*8,min(W,xs[-1]+32)//8*8; y0,y1=max(0,ys[0]-24)//8*8,min(H,ys[-1]+32)//8*8
    k=np.asarray(Image.fromarray(((np.asarray(m)>2)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(8))).astype(float)/255
    f=np.ones((H,W)); r=24
    for i in range(r):
        v=i/r
        if y0>0: f[y0+i]*=v
        if y1<H: f[y1-1-i]*=v
        if x0>0: f[:,x0+i]*=v
        if x1<W: f[:,x1-1-i]*=v
    c=(im*(k*f)[...,None]).astype('uint8')[y0:y1,x0:x1]
    Image.fromarray(c).save(f'{out}/{g}.webp',quality=84,method=6); n=os.path.getsize(f'{out}/{g}.webp'); total+=n
    info[g]=[int(x0),int(y0),int(x1-x0),int(y1-y0)]; print(g,info[g],n//1024,'kB')
b=Image.open(f'{src}/base.png').convert('RGB')
for w in (2400,1600,1100): b.resize((w,round(w*H/W)),Image.LANCZOS).save(f'{out}/dusk-{w}.webp',quality=86,method=6); print(w,os.path.getsize(f'{out}/dusk-{w}.webp')//1024)
M=json.load(open(f'{src}/map.json'))
pt=lambda p:(round(p[0]*W),round(p[1]*H))
def path(w):
    o=[]
    for p in map(pt,w):
        if not o or o[-1]!=p: o.append(p)
    return 'M'+'L'.join(f'{x} {y}' for x,y in o)
poly=lambda r:' '.join('%d,%d'%pt(p) for p in r)
LAMPS={'down':['kitchen','hall','living'],'up':['bath','landing','bed'],'sockets':['tv','floorlamp','bedside'],'kitchen':['worktop'],'bath':['mirror']}
AMPS={'down':10,'up':10,'sockets':16,'kitchen':16,'bath':16}
F='src/lib/content/house.ts'; t=open(F).read(); t=t[:t.index('export const HOUSE_CIRCUITS')]
t+='export const HOUSE_CIRCUITS: readonly HouseCircuit[] = [\n'
for k in LAMPS:
    t+=f"{{ id: '{k}', amps: {AMPS[k]}, lamps: ["+''.join(f"{{ id: '{g}', box: {info[g]} }}," for g in LAMPS[k])+'], wires: ['+''.join(f"'{path(w)}'," for w in M['wires'][k])+'] },\n'
t+='];\n\nexport const HOUSE_ROOMS: readonly { id: RoomId; circuit: CircuitId; shape: string }[] = [\n'
for r in LAMPS['up']+LAMPS['down']:
    t+=f"{{ id: '{r}', circuit: '{'up' if r in LAMPS['up'] else 'down'}', shape: '{poly(M['rooms'][r])}' }},\n"
open(F,'w').write(t+'];\n')

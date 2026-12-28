"""步骤 D：高程瓦片 → Miller 投影灰度浮雕（陆地=晕渲，海洋=水深）+ 各省地形"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
O, RAW, OUTIMG = sys.argv[1:4]
Z = 32*256; y0t, y1t = 3, 23
M = np.zeros(((y1t-y0t)*256, Z), 'float32')
for x in range(32):
    for y in range(y0t, y1t):
        a = np.asarray(Image.open(f'{RAW}/tiles/{x}_{y}.png').convert('RGB'), 'float32')
        M[(y-y0t)*256:(y-y0t+1)*256, x*256:x*256+256] = a[..., 0]*256+a[..., 1]+a[..., 2]/256-32768
mil = lambda d: 1.25*np.log(np.tan(np.pi/4+.4*np.radians(d)))
inv = lambda y: np.degrees(2.5*(np.arctan(np.exp(.8*y))-np.pi/4))
W = 6144; top, bot = mil(84), mil(-57); H = int(round(W*(top-bot)/(2*np.pi)))
la = inv(top-(np.arange(H)+.5)/H*(top-bot)); r = np.radians(la)
my = (1-np.log(np.tan(r)+1/np.cos(r))/np.pi)/2*Z-y0t*256
YY = np.repeat(my[:, None], W, 1); XX = np.repeat(((np.arange(W)+.5)/W*Z-.5)[None], H, 0)
E = nd.map_coordinates(M, [YY, XX], order=1, mode='nearest'); del M
prov = np.load(f'{O}/prov.npy'); PH = prov.shape[0]
iy = np.clip(((84-la)*60).astype(int), 0, PH-1); ix = ((np.arange(W)+.5)/W*prov.shape[1]).astype(int)
pid = prov[iy][:, ix]; land = pid > 0
def shade(e, ex):
    gy, gx = np.gradient(e); s = ex/np.cos(r)[:, None].clip(.25); gx = gx*s; gy = gy*s
    n = np.sqrt(gx*gx+gy*gy+1); al = np.radians(48)
    return (np.sin(al)+np.cos(al)*(gx+gy)*.7071)/n  # 光从西北来
Ep = np.where(land, np.maximum(E, 0), 0)
s1 = shade(Ep, 1/900); s2 = shade(nd.gaussian_filter(Ep, 3), 1/420)
sh = .55*s1+.45*s2; flat = np.sin(np.radians(48)); v = 150+(sh-flat)*210-np.clip(Ep/5000, 0, 1)*10
Eo = np.minimum(E, 0); so = shade(nd.gaussian_filter(Eo, 1.2), 1/2600)
o = 200-np.clip(-Eo/6500, 0, 1)**.55*120+(so-flat)*120
img = np.where(land, v, o).clip(0, 255).astype('uint8')
Image.fromarray(img).save(OUTIMG, quality=62, method=6)
Image.fromarray(img).resize((1536, H//4)).save(f'{O}/relief_small.png')
n = int(pid.max())+1; f = pid.ravel(); c = np.bincount(f, minlength=n).clip(1)
me = np.bincount(f, Ep.ravel(), n)/c; gy, gx = np.gradient(Ep); ru = np.bincount(f, np.hypot(gx, gy).ravel(), n)/c
json.dump(dict(elev=me.round().tolist(), rough=ru.round(1).tolist(), H=H, W=W), open(f'{O}/terr.json', 'w'))
import os; print(img.shape, os.path.getsize(OUTIMG), np.percentile(ru, [25, 50, 75, 90]))

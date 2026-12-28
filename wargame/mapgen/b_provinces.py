"""步骤 B：生成省份。切分过大的省 → 用历史国界切开 → 合并过小的碎片。输出 prov.npy + prov.json"""
import sys, json, heapq, collections
import numpy as np
from scipy import ndimage as nd
from rasterio.features import rasterize
from rasterio.transform import from_origin
from shapely.geometry import Polygon
from shapely.validation import make_valid
O, RAW = sys.argv[1], sys.argv[2]
W, H, TOP = 21600, 8460, 84
T = from_origin(-180, TOP, 1/60, 1/60)
rng = np.random.default_rng(1918)
lat = TOP - (np.arange(H) + .5) / 60
KM2 = (1.853 ** 2) * np.cos(np.radians(lat))
L = lambda n: np.load(f'{O}/{n}.npy')
a1 = L('a1'); m = json.load(open(f'{O}/a1.json'))
a0names = sorted({x['a0'] for x in m if x}); a0i = {n: i for i, n in enumerate(a0names)}

# ---- 单元表：units[i] = {a0, zh, en, reg}
units = [None] + [dict(x) for x in m[1:]]
base = a1.astype('int32')
def replace(country, layer, meta, reg):
    lut = np.array([0] + [1 if u['a0'] == country else 0 for u in units[1:]], 'uint8')
    mask = lut[base] > 0 if base.max() < len(lut) else None
    ys, xs = np.where(mask); y0, y1, x0, x1 = ys.min(), ys.max()+1, xs.min(), xs.max()+1
    sub = layer[y0:y1, x0:x1]; mk = mask[y0:y1, x0:x1]
    idx = nd.distance_transform_edt(sub == 0, return_distances=False, return_indices=True)
    near = sub[idx[0], idx[1]].astype('int32')
    off = len(units)
    b = base[y0:y1, x0:x1]; b[mk] = near[mk] + off - 1
    for u in meta[1:]: units.append(dict(a0=country, zh=u.get('zh', ''), en=u.get('en', ''), reg=reg(u)))
nm = json.load(open(f'{O}/nuts.json')); nuts = L('nuts')
de = np.array([0]+[1 if u['id'][:2]=='DE' else 0 for u in nm[1:]]); 
replace('DEU', np.where(de[nuts]>0, nuts, 0), nm, lambda u: u['id'][:3])
replace('POL', np.where(de[nuts]>0, 0, nuts), nm, lambda u: u['id'][:4]); del nuts
cm = json.load(open(f'{O}/cn.json')); replace('CHN', L('cn'), cm, lambda u: u['prov'])
base[L('lakes') > 0] = 0
print('units', len(units), flush=True)

# ---- 面积上/下限 (km²)
CAP = dict(UKR=14e3, BLR=16e3, FIN=36e3, SWE=36e3, NOR=36e3, ISL=6e4, USA=7e4, CAN=3e5, MEX=6e4, BRA=1.5e5, ARG=1.1e5, CHL=9e4, AUS=2.6e5, GRL=9e5,
  EGY=9e4, LBY=1.4e5, DZA=1.5e5, SAU=1.2e5, IRN=5e4, IND=4e4, PAK=4e4, AFG=5e4, MNG=1.3e5, KAZ=1.1e5, CHN=1.3e5, JPN=2e4, KOR=1.4e4, PRK=1.4e4, TUR=3e4,
  ISR=1.2e4, SYR=2e4, IRQ=3e4, JOR=4e4, MMR=3.2e4, THA=3e4, VNM=2.5e4, LAO=3e4, KHM=3e4, PHL=3e4, IDN=5e4, MYS=3e4, NZL=5e4, PNG=9e4, SDN=1.1e5, ETH=9e4, COD=1.2e5, ZAF=1e5,
  UZB=8e4, TKM=1e5, KGZ=6e4, TJK=5e4, GEO=2e4, AZE=2e4, ARM=2e4, NPL=5e4, BGD=2.5e4, LKA=3e4, TWN=2e4)
EUR = 'GBR IRL FRA ESP PRT BEL NLD LUX DEU POL CZE SVK AUT CHE ITA HUN ROU BGR SRB MKD ALB GRC HRV SVN BIH MNE KOS MDA LTU LVA EST DNK'.split()
for c in EUR: CAP[c] = 1.4e4
LAT = 'COL VEN PER ECU BOL PRY URY GUY SUR GUF CUB HTI DOM GTM HND SLV NIC CRI PAN BLZ'.split()
for c in LAT: CAP[c] = 7e4
def cap(a, lon, la):
    if a == 'RUS':
        if lon < 48 and la < 62: return 2.4e4
        if lon < 62: return 5e4
        if la < 58: return 1.2e5
        return 5e5
    if a == 'USA' and la > 50: return 4.5e5
    if a == 'CAN' and la > 54: return 8e5
    return CAP.get(a, 9e4)
def amin(a, lon, la):
    c = cap(a, lon, la)
    if a in EUR: return 5e3 if a not in ('GBR','ITA') else 5.5e3
    if a in ('TUR','THA','PHL','JPN','KOR','PRK','TWN','ISR','AZE','GEO','ARM','LKA','MYS','KHM','VNM'): return {'JPN':4e3,'KOR':5e3,'TWN':5e3,'ISR':2.5e3}.get(a, 9e3)
    if a == 'CHN': return 8e3
    if a in ('UKR','BLR'): return 6e3
    return min(c * .22, 5e4)

def geom_stats(lab, n):
    ar = np.zeros(n); 
    for y0 in range(0, H, 500):
        s = lab[y0:y0+500]; ar += np.bincount(s.ravel(), weights=np.repeat(KM2[y0:y0+500], W), minlength=n)
    return ar
def centers(lab, n):
    c = np.bincount(lab.ravel(), minlength=n).astype(float); 
    sy = np.zeros(n)
    sx = np.zeros(n)
    X = np.arange(W, dtype='float64')
    for y0 in range(0, H, 500):
        s = lab[y0:y0+500].ravel(); k = len(s)//W
        sy += np.bincount(s, weights=np.repeat(np.arange(y0, y0+k, dtype=float), W), minlength=n)
        sx += np.bincount(s, weights=np.tile(X, k), minlength=n)
    c[c == 0] = 1
    return sx/c/60-180, TOP-sy/c/60

# ---- 1. 过大的单元按城市做带噪声的 Voronoi 切分
pp = [(f['geometry']['coordinates'], f['properties']) for f in json.load(open(f'{RAW}/pp.geojson'))['features']]
plon = np.array([p[0][0] for p in pp]); plat = np.array([p[0][1] for p in pp]); ppop = np.array([max(p[1]['POP_MAX'], 1) for p in pp])
pxs = np.clip(((plon+180)*60).astype(int), 0, W-1); pys = np.clip(((TOP-plat)*60).astype(int), 0, H-1)
n = len(units); ar = geom_stats(base, n); clon, clat = centers(base, n)
prov = base; parent = list(range(n))
boxes = nd.find_objects(base)
city_unit = base[pys, pxs]
def split(u, k, box):
    s = prov[box]; mk = s == u; ys, xs = np.where(mk); y0, x0 = box[0].start, box[1].start
    cl = np.cos(np.radians(clat[u])); area = mk.sum()*cl; sp = np.sqrt(area/k)
    seeds = []
    ci = np.where(city_unit == u)[0]; ci = ci[np.argsort(-ppop[ci])]
    for i in ci:
        p = (pys[i]-y0, pxs[i]-x0)
        if all(((p[0]-q[0])**2+((p[1]-q[1])*cl)**2) > (sp*.75)**2 for q in seeds): seeds.append(p)
        if len(seeds) >= k: break
    if len(seeds) < k:  # 最远点补足
        sel = rng.choice(len(ys), min(4000, len(ys)), replace=False); Y, X = ys[sel].astype(float), xs[sel].astype(float)
        if not seeds: seeds.append((Y.mean(), X.mean()))
        while len(seeds) < k:
            d = np.min([(Y-q[0])**2+((X-q[1])*cl)**2 for q in seeds], 0); j = d.argmax(); seeds.append((Y[j], X[j]))
        for _ in range(3):
            d = np.array([(Y-q[0])**2+((X-q[1])*cl)**2 for q in seeds]); a = d.argmin(0); f = min(len(ci), k)
            seeds = [q if j < f and len(ci) else ((Y[a==j].mean(), X[a==j].mean()) if (a==j).any() else q) for j, q in enumerate(seeds)]
    hh, ww = s.shape; st = max(1, int(sp/60))
    def noise():
        z = np.zeros((hh//st+2, ww//st+2))
        for f, amp in ((.33, 1), (.14, .55), (.05, .3)):
            g = nd.gaussian_filter(rng.standard_normal(z.shape), max(1, sp*f/st*.6), mode='wrap'); z += g/(g.std()+1e-9)*amp
        return nd.zoom(z, st, order=1)[:hh, :ww]*sp*.10 if st > 1 else z[:hh, :ww]*sp*.10
    ny, nx = noise(), noise(); Y = ys+ny[ys, xs]; X = xs+nx[ys, xs]/cl
    best = np.full(len(ys), 1e18); who = np.zeros(len(ys), int)
    for j, q in enumerate(seeds):
        d = (Y-q[0])**2+((X-q[1])*cl)**2; w = d < best; best[w] = d[w]; who[w] = j
    ids = [u]+[len(parent)+j for j in range(len(seeds)-1)]; parent.extend([u]*(len(seeds)-1))
    s[ys, xs] = np.array(ids)[who]
for u in range(1, n):
    if ar[u] == 0 or boxes[u-1] is None: continue
    c = cap(units[u]['a0'], clon[u], clat[u])
    if ar[u] > c*1.55: split(u, max(2, int(round(ar[u]/c))), boxes[u-1])
print('after split', len(parent), flush=True)

# ---- 2. 历史国界 + 战线切割
P = lambda *a: Polygon(a)
CUT18 = [
 P((2.7,51.25),(2.95,50.85),(2.9,50.68),(2.83,50.43),(2.87,50.28),(3.1,50.1),(3.2,49.85),(3.35,49.65),(3.7,49.45),(4.05,49.3),(4.6,49.2),(5.35,49.25),(5.5,48.9),(5.9,48.92),(6.4,48.75),(6.9,48.45),(7.1,48.0),(7.1,47.5),(7.6,47.5),(8,50),(6.6,51.9),(4,51.7)),
 P((11.5,45.92),(11.8,45.87),(12.2,45.85),(12.5,45.7),(12.75,45.4),(13.7,45.4),(13.9,46.8),(12,46.9),(11.7,46.3)),
 P((23.3,41.6),(23.5,41.1),(23.85,40.7),(25,40.75),(24.9,41.6)),
 P((27.7,59.9),(28.2,59.0),(28.5,57.7),(28.8,55.6),(30.4,54.6),(30.5,53.5),(31.2,52.4),(33,52.3),(34.3,51.6),(36,50.4),(38.3,49.9),(40,49.8),(40,47.6),(38.3,47),(37,45.9),(33,43.8),(28,44),(18,48),(16,55),(20,60)),
 P((34.4,32.15),(35.5,31.95),(35.55,30.9),(35.2,29.4),(34,29),(33.5,32)),
 P((42.3,33.6),(43.4,34.1),(44.4,34.9),(45.9,34.7),(48.8,31),(48.6,29.4),(46,29.2),(43.5,31.5)),
 P((39.5,41.9),(41.0,42.0),(41.9,41.6),(43.3,41.2),(43.8,40.2),(44.6,39.6),(43,39),(42,40)),  # 布列斯特条约割让给奥斯曼的卡尔斯/巴统
]
CUT39 = [P((18.42,54.55),(18.8,54.5),(19.45,54.45),(19.28,54.25),(19.05,54.05),(18.85,53.98),(18.55,54.15),(18.35,54.3))]
CUT25 = [P((38.35,50.1),(38.05,49.6),(37.95,49.1),(38.15,48.85),(38.1,48.6),(37.85,48.45),(37.7,48.3),(37.3,48.2),(37.25,48.0),(36.9,47.85),(36.6,47.65),(35.9,47.5),(35.3,47.5),(34.9,47.55),(34.4,47.4),(33.6,47.0),(33.2,46.75),(32.6,46.6),(32.2,46.4),(31.4,46.4),(31.4,45.8),(33,45.5),(40.5,46.5),(41,50.1))]
def jag(p, amp=.05):  # 分形抖动，让战线不是直线
    pts = list(p.exterior.coords)
    for r in range(4):
        q = []
        for a, b in zip(pts[:-1], pts[1:]):
            L_ = np.hypot(b[0]-a[0], b[1]-a[1]); d = rng.normal(0, amp*L_)*(L_ > .12)
            q += [a, ((a[0]+b[0])/2-(b[1]-a[1])/(L_+1e-9)*d, (a[1]+b[1])/2+(b[0]-a[0])/(L_+1e-9)*d)]
        pts = q+[pts[-1]]
    r = Polygon(pts); return r if r.is_valid else make_valid(r)
def cutras(ps): return rasterize([(jag(p), i+1) for i, p in enumerate(ps)], out_shape=(H, W), transform=T, fill=0, dtype='uint8')
def cutby(lay, rad_km, amin_km2, name):
    """lay: 每像素类别(0=未知)。把跨多个类别的省切开，去掉假性窄条。"""
    global prov
    n = len(parent); lay = lay.astype('int64'); K = 10000
    key = prov.astype('int64')*K+lay; key[prov == 0] = 0
    u, cnt = np.unique(key[::3, ::3], return_counts=True)
    by = collections.defaultdict(list)
    for k, c in zip(u, cnt):
        if k and k % K: by[k//K].append((k % K, c*9))
    bx = nd.find_objects(prov); made = 0
    for p, gs in by.items():
        if len(gs) < 2 or bx[p-1] is None: continue
        gs = [g for g in gs if g[1] > 60]
        if len(gs) < 2: continue
        s = prov[bx[p-1]]; h = lay[bx[p-1]]; mk = s == p
        la = TOP-(bx[p-1][0].start+bx[p-1][0].stop)/120; cl = np.cos(np.radians(la)); px = 3.43*cl
        seed = np.zeros(s.shape, 'int32'); keep = []
        for g, c in gs:
            gm = mk & (h == g)
            if gm.sum()*px < amin_km2: continue
            d = nd.distance_transform_edt(np.pad(gm, 1), sampling=(1.853, 1.853*cl))[1:-1, 1:-1]
            if d.max() < rad_km: continue
            core = d > min(rad_km*.6, d.max()*.6); keep.append(g); seed[core] = len(keep)
        if len(keep) < 2: continue
        idx = nd.distance_transform_edt(seed == 0, return_distances=False, return_indices=True)
        full = seed[idx[0], idx[1]]
        for j in range(1, len(keep)):
            q = len(parent); parent.append(p); s[mk & (full == j+1)] = q; made += 1
    print('cut', name, made, len(parent), flush=True)
h18, h39 = L('h18'), L('h39')
k18, k39, k25 = cutras(CUT18), cutras(CUT39), cutras(CUT25)
ua = np.array(['']+[units[(lambda q: q)(i)]['a0'] for i in range(1, len(units))])
rt = np.array([i if i < len(units) else parent[i] for i in range(len(parent))])
only = np.isin(ua, ['RUS', 'BLR'])[rt]; k18[(k18 == 4) & ~only[prov]] = 0
k18[(k18 == 4) & (np.arange(H)[:, None] > (TOP-51.4)*60)] = 0
only = np.isin(ua, ['GEO', 'ARM', 'TUR'])[rt]; k18[(k18 == 7) & ~only[prov]] = 0
k25[np.isin(ua, ['UKR'], invert=True)[rt][prov]] = 0
cutby(h18, 6, 900, 'h18'); cutby(h39, 6, 900, 'h39')
cutby(np.where(k18 > 0, k18+1, 1), 6, 900, 'k18'); cutby(np.where(k39 > 0, 2, 1), 3, 300, 'k39'); cutby(np.where(k25 > 0, 2, 1), 6, 900, 'k25')

# ---- 3. 统计 + 合并
def major(lay, n, K):
    m = np.zeros((n, K), 'float32')
    np.add.at(m, (prov.ravel()[::2], lay.ravel()[::2]), 1)
    m[:, 0] *= .001
    return m.argmax(1)
n = len(parent); uq = np.unique(np.concatenate([h18[::4, ::4].ravel(), h39[::4, ::4].ravel()])); 
uq = np.unique(np.concatenate([uq, np.unique(h18), np.unique(h39)])); lut = np.zeros(10000, 'uint16'); lut[uq] = np.arange(len(uq))
g18 = uq[major(lut[h18], n, len(uq))]; g39 = uq[major(lut[h39], n, len(uq))]
c18 = major(k18+1, n, 12); c25 = major(k25+1, n, 4); c39 = major(k39+1, n, 4); del h18, h39
def root(u):
    while parent[u] != u: u = parent[u]
    return u
U = [units[root(i)] if i else None for i in range(n)]
ar = geom_stats(prov, n); clon, clat = centers(prov, n)
adj = collections.defaultdict(collections.Counter)
for A, B in ((prov[:, :-1], prov[:, 1:]), (prov[:-1], prov[1:])):
    d = (A != B) & (A > 0) & (B > 0); a, b = A[d].astype('int64'), B[d].astype('int64')
    k, c = np.unique(np.minimum(a, b)*100000+np.maximum(a, b), return_counts=True)
    for x, y in zip(k, c): i, j = int(x//100000), int(x % 100000); adj[i][j] += int(y); adj[j][i] += int(y)
grp = [None if not i or not U[i] else (U[i]['a0'], int(g18[i]), int(g39[i]), int(c18[i]), int(c39[i]), int(c25[i])) for i in range(n)]
into = list(range(n))
def find(i):
    while into[i] != i: into[i] = into[into[i]]; i = into[i]
    return i
heap = [(ar[i], i) for i in range(1, n) if ar[i] > 0]; heapq.heapify(heap)
alive = ar > 0
def join(i, j):
    into[i] = j; alive[i] = False; w = ar[i]+ar[j]
    clon[j] = (clon[i]*ar[i]+clon[j]*ar[j])/w if abs(clon[i]-clon[j]) < 90 else clon[j]; clat[j] = (clat[i]*ar[i]+clat[j]*ar[j])/w; ar[j] = w
    for k, c in adj.pop(i, {}).items():
        if k in adj: adj[k].pop(i, None)
        if k != j: adj[j][k] += c; adj[k][j] += c
    adj[j].pop(i, None); heapq.heappush(heap, (ar[j], j))
bya0 = collections.defaultdict(list)
for i in range(1, n):
    if alive[i]: bya0[grp[i][0]].append(i)
while heap:
    a, i = heapq.heappop(heap)
    if not alive[i] or a != ar[i]: continue
    a0 = grp[i][0]
    if a >= amin(a0, clon[i], clat[i]): continue
    nb = [(j, c) for j, c in adj[i].items() if alive[j] and grp[j][0] == a0]
    same = [(j, c) for j, c in nb if grp[j] == grp[i]]
    if same:
        def sc(t):
            j, c = t; s = c/np.sqrt(min(ar[i], ar[j]))/(1+ar[j]/amin(a0, clon[i], clat[i]))
            return s*(2.2 if U[j]['reg'] == U[i]['reg'] and U[i]['reg'] else 1)
        join(i, max(same, key=sc)[0]); continue
    if nb and a < 700: join(i, max(nb, key=lambda t: t[1])[0]); continue
    if not nb and a < (1500 if a0 in EUR+['JPN','KOR','CHN','USA','NOR','FIN','SWE'] else 900):  # 小岛并到最近的同国省
        c = [j for j in bya0[a0] if alive[j] and j != i and grp[j][1:3] == grp[i][1:3]]
        if c:
            d = [(clon[j]-clon[i])**2*np.cos(np.radians(clat[i]))**2+(clat[j]-clat[i])**2 for j in c]; k = int(np.argmin(d))
            if d[k] < 36: join(i, c[k])
fin = np.array([find(i) for i in range(n)]); live = [i for i in range(1, n) if alive[i]]
new = np.zeros(n, 'int32'); 
for k, i in enumerate(live): new[i] = k+1
prov = new[fin][prov]; prov[0:0] = 0
print('final', len(live), flush=True)
np.save(f'{O}/prov.npy', prov.astype('uint16'))
# ---- 4. 省份元数据
N = len(live)+1; mem = collections.defaultdict(list)
ar0 = geom_stats(prov, N); lo, la = centers(prov, N)
for i in range(1, n):
    if fin[i] != i or alive[i]: mem[new[fin[i]]].append(i)
pc = prov[pys, pxs]; cities = collections.defaultdict(list)
for k in np.argsort(-ppop): 
    if pc[k]: cities[int(pc[k])].append(int(k))
out = [None]
for k, i in enumerate(live):
    p = k+1; cs = cities.get(p, [])
    out.append(dict(a0=grp[i][0], h18=grp[i][1], h39=grp[i][2], c18=grp[i][3], c39=grp[i][4], c25=grp[i][5], area=round(ar0[p]), lon=round(lo[p], 3), lat=round(la[p], 3),
      zh=U[i]['zh'], en=U[i]['en'], reg=U[i]['reg'],
      cities=[dict(zh=pp[c][1]['NAME_ZH'] or '', en=pp[c][1]['NAME'], pop=int(pp[c][1]['POP_MAX']), lon=round(plon[c], 3), lat=round(plat[c], 3), cap=pp[c][1]['ADM0CAP']) for c in cs[:6]], cpop=int(sum(ppop[c] for c in cs))))
json.dump(out, open(f'{O}/prov.json', 'w'), ensure_ascii=False)
print(collections.Counter(x['a0'] for x in out[1:]).most_common(70))

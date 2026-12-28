"""步骤 E：命名、邻接、海峡、归属 → 打包 map.json + 弧段二进制"""
import sys, json, re, base64, collections, numpy as np
from scipy import ndimage as nd
from opencc import OpenCC
import eras
O, OUT = sys.argv[1], sys.argv[2]; cc = OpenCC('t2s').convert
p = np.load(f'{O}/prov.npy'); m = json.load(open(f'{O}/prov.json')); te = json.load(open(f'{O}/terr.json')); n = len(m)
H, W = p.shape
# ---- 名称
strip = lambda s: re.sub(r'(维吾尔|哈萨克|蒙古|回族|藏族|羌族|彝族|土家族|苗族|侗族|布依族|壮族|傣族|景颇族|白族|哈尼族|傈僳族|朝鲜族|柯尔克孜)+(?=自治)', '', re.sub(r'\(.*?\)|（.*?）', '', cc(s or '')))
def short(s):
    s = strip(s); t = re.sub(r'(自治共和国|共和国|自治州|自治区|边疆区|自治市|特别市|广域市|广域|直辖市|联邦管区|大区|地区|地方政府|首都区|大都会|县级市|省级市|行政区|行政省|专区)$', '', s)
    t2 = re.sub(r'(?<=..)(省|州|县|市|区|郡|盟|府|都|道|镇)$', '', t) if t == s else t
    return t2 or s
SP = {'北海道':'北海道','京都府':'京都','东京都':'东京','大阪府':'大阪'}
for q in m[1:]:
    q['u'] = SP.get(cc(q['zh']), short(q['zh'])); q['cs'] = [dict(c, z=short(c['zh']) if c['zh'] else '') for c in q['cities']]
FIX = {'HaZafon':'加利利','Sigmaringen':'锡格马林根','Heilbronn, Landkreis':'海尔布隆','Borken':'明斯特兰','Weilheim-Schongau':'上巴伐利亚','Bad Kissingen':'下弗兰肯','Harz':'哈茨','Anhalt-Bitterfeld':'安哈尔特','Mecklenburgische Seenplatte':'新勃兰登堡',
 'Krośnieński':'克罗斯诺','Nowosądecki':'新松奇','Sandomiersko-jędrzejowski':'桑多梅日','Chełmsko-zamojski':'扎莫希奇','Bialski':'比亚瓦-波德拉斯卡','Łomżyński':'沃姆扎','Piotrkowski':'彼得库夫','Radomski':'拉多姆','Siedlecki':'谢德尔采','Jeleniogórski':'耶莱尼亚古拉','Sieradzki':'谢拉兹','Leszczyński':'莱什诺','Gorzowski':'大波兰地区戈茹夫','Słupski':'斯武普斯克','Ciechanowski':'切哈努夫','Ostrołęcki':'奥斯特罗文卡','Koniński':'科宁','Chojnicki':'霍伊尼采','Northern Areas':'吉尔吉特'}
FIX['Gorzowski'] = '戈茹夫'
cnt = collections.Counter((q['a0'], q['u']) for q in m[1:])
used = set(); 
for q in sorted(m[1:], key=lambda q: -q['cpop']):
    big = next((c['z'] for c in q['cs'] if c['z'] and re.match(r'^[\u4e00-\u9fff·\-]+$', c['z'])), '')
    cand = [big, q['u']] if (q['a0'] not in ('CHN','JPN') ) else ([q['u'], big] if cnt[(q['a0'], q['u'])] == 1 else [big, q['u']])
    if q['u'] and big and q['a0'] not in ('CHN','JPN') and cnt[(q['a0'], q['u'])] == 1 and q['cpop'] < 60000: cand = [q['u'], big]
    fx = FIX.get(q['en'], '')
    cand = ([fx] if fx else [])+[c for c in cand if c and re.match(r'^[\u4e00-\u9fff·\-]+$', c)]
    same = [r for r in m[1:] if r['a0'] == q['a0'] and r['zh'] == q['zh']]
    ax, ay = np.mean([r['lon'] for r in same]), np.mean([r['lat'] for r in same]); an = int(round(np.degrees(np.arctan2(q['lat']-ay, (q['lon']-ax)*np.cos(np.radians(ay))))/45)) % 8
    b = re.sub('(省|邦)$', '', cand[-1]) if cand else '边区'
    cand += [b+d for d in [['东部','东北部','北部','西北部','西部','西南部','南部','东南部'][an], '内陆', '边区', '高地', '河谷', '前沿', '腹地', '外围']]
    q['name'] = next((c for c in cand if (q['a0'], c) not in used), cand[0]); used.add((q['a0'], q['name']))
RN = {('USA','华盛顿哥伦比亚特'):'华盛顿',('USA','墨西卡利'):'圣迭戈',('USA','维珍尼亚海滩'):'诺福克',('USA','穆尔黑德'):'格兰德福克斯',('JPN','神奈川'):'东京',('JPN','和歌山'):'大阪',('JPN','兵库'):'神户',('JPN','爱知'):'名古屋',('JPN','宫城'):'仙台',('PRK','新义'):'新义州',('PRK','开城特级'):'开城',('VNM','顺化市社'):'顺化',('TUR','伊兹密尔次分'):'伊兹密尔',('TUR','凡城'):'凡城',('DEU','美因河畔法兰克福'):'法兰克福',('GBR','泰恩河畔纽卡斯尔'):'纽卡斯尔',('GBR','特伦特河畔斯托克'):'斯托克',('GBR','滨海绍森德'):'绍森德',('IND','中央西部'):'中央邦西部',('FRA','阿列'):'维希',('BEL','布鲁塞尔首都'):'布鲁塞尔',('RUS','顿河畔罗斯托夫'):'罗斯托夫',('RUS','克拉斯诺亚尔斯克南部'):'埃文基',('RUS','边区东部'):'亚马尔',('RUS','十月'):'斯捷尔利塔马克',('IND','戈奇'):'科钦',('IND','卢迪亚纳'):'旁遮普',('IND','维沙卡帕特南'):'维沙卡帕特南'}
for q in m[1:]: q['name'] = RN.get((q['a0'], q['name']), q['name'])
# ---- 归属
E = {}
for k, f in (('18', eras.era18), ('39', eras.era39), ('25', eras.era25)): E[k] = [f(q) for q in m[1:]]
tags = sorted({t for v in E.values() for r in v for t in r}); ti = {t: i for i, t in enumerate(tags)}
json.dump({f'o{k}{j}': ['']+[r[j] for r in v] for k, v in E.items() for j in range(3)}, open(f'{O}/own.json', 'w'))
# ---- 陆地邻接
adj = collections.Counter()
for A, B in ((p[:, :-1], p[:, 1:]), (p[:-1], p[1:]), (p[:, -1:], p[:, :1])):
    d = (A != B) & (A > 0) & (B > 0); a, b = A[d].astype('int64'), B[d].astype('int64')
    k, c = np.unique(np.minimum(a, b)*5000+np.maximum(a, b), return_counts=True)
    for x, y in zip(k, c): adj[(int(x//5000), int(x % 5000))] += int(y)
adj = {k: v for k, v in adj.items() if v >= 3}
# ---- 海岸 / 海峡 (半分辨率)
q2 = p[::2, ::2]; wl, _ = nd.label(q2 == 0); sz = np.bincount(wl.ravel()); sz[0] = 0
at = lambda lo, la: wl[int((84-la)*30), int((lo+180)*30)]
ocean = {int(sz.argmax())} | {int(at(*c)) for c in ((-150, 0), (34, 43.5), (36.8, 46), (28.2, 40.7), (20, 57.5), (18, 40), (35, 34), (52, 26.5), (38, 20), (-40, 30), (150, 10), (135, 40), (-88, 25), (-85, 60), (28.0, 60))}
oc = np.isin(wl, list(ocean-{0})) & (q2 == 0)
idx = nd.distance_transform_edt(q2 == 0, return_indices=True); dist, idx = idx
near = q2[idx[0], idx[1]]; coast = np.zeros(n, bool); coast[np.unique(near[oc & (dist <= 1.5)])] = True; coast[0] = False
st = collections.Counter()
for sl in ((slice(None), slice(None, -1), slice(None), slice(1, None)), (slice(None, -1), slice(None), slice(1, None), slice(None))):
    A, B = near[sl[0], sl[1]], near[sl[2], sl[3]]; d = (A != B) & (dist[sl[0], sl[1]] <= 4.5) & (dist[sl[2], sl[3]] <= 4.5) & (q2[sl[0], sl[1]] == 0) & (q2[sl[2], sl[3]] == 0)
    a, b = A[d].astype('int64'), B[d].astype('int64'); k, c = np.unique(np.minimum(a, b)*5000+np.maximum(a, b), return_counts=True)
    for x, y in zip(k, c): st[(int(x//5000), int(x % 5000))] += int(y)
strait = [k for k in st if k not in adj]
extra = [((28.95, 41.05), (29.3, 40.95)), ((-5.5, 36.2), (-5.6, 35.5)), ((1.3, 51.1), (1.9, 50.7)), ((43.3, 12.7), (43.0, 11.8))]
print('land', len(adj), 'strait', len(strait), 'coast', coast.sum())
# ---- 内点
lab = p[::2, ::2]; e = np.zeros(lab.shape, bool); e[:, 1:] |= lab[:, 1:] != lab[:, :-1]; e[1:] |= lab[1:] != lab[:-1]; e |= lab == 0
d = nd.distance_transform_edt(~e, sampling=(1, .7)); pos = nd.maximum_position(d, lab, range(1, n))
# ---- 地形
def terr(i, q):
    el, ru = te['elev'][i], te['rough'][i]; lo, la = q['lon'], q['lat']
    if ru > 165 or (el > 2800 and ru > 60): return 2
    des = (la > 15 and la < 33 and -18 < lo < 60 and not (la < 17 and lo < 0 and lo > -8 and False)) or (36 < la < 47 and 75 < lo < 112 and q['cpop'] < 4e5) or (-31 < la < -19 and 118 < lo < 143) or (-28 < la < -18 and 13 < lo < 23) or (38 < la < 44 and 53 < lo < 66) or (24 < la < 30 and 67 < lo < 73) or (30 < la < 37 and -117 < lo < -106)
    if des and q['cpop'] < 1.5e6 and not (q['a0'] in ('ISR','LBN')): return 4
    if abs(la) < 14 and (lo > 92 or -80 < lo < -45 or 8 < lo < 30) and ru < 165: return 3
    if la > 62 or (la > 58 and 60 < lo): return 5
    if ru > 78: return 1
    if q['cpop'] > 4.5e6 and q['area'] < 40000: return 6
    return 0
P = []
for i in range(1, n):
    q = m[i]; c = next((c for c in q['cs'] if c['z']), None)
    y, x = pos[i-1]; ix, iy = round(x/30+1/60-180, 2), round(84-y/30-1/60, 2)
    P.append([q['name'], ix, iy, c['z'] if c else '', c['lon'] if c else ix, c['lat'] if c else iy, terr(i, q), int(coast[i]), round((q['cpop']/1e4)**.75*10+q['area']**.5*.12), q['area'],
      ti[E['18'][i-1][0]], ti[E['18'][i-1][1]], ti[E['18'][i-1][2]], ti[E['39'][i-1][0]], ti[E['39'][i-1][1]], ti[E['39'][i-1][2]], ti[E['25'][i-1][0]], ti[E['25'][i-1][1]], ti[E['25'][i-1][2]], q['a0'], 1 if c and any(x['cap'] for x in q['cs'][:2]) else 0])
# ---- 几何: 弧段 zigzag varint（单位 1/60°/2）
t = json.load(open(f'{O}/prov.topojson')); arcs = t['arcs']; buf = bytearray()
def vi(v):
    v = (v << 1) ^ (v >> 31) if v >= 0 else ((-v) << 1)-1
    while v > 127: buf.append(v & 127 | 128); v >>= 7
    buf.append(v)
Q = 2; geo = list(t['objects'].values())[0]['geometries']
px = lambda pt: (round((pt[0]+180)*60*Q), round((84-pt[1])*60*Q))
if abs(arcs[0][0][0]) > 180 or max(a[0][1] for a in arcs[:2000]) > 84: px = lambda pt: (round(pt[0]*Q), round(pt[1]*Q))
use = collections.defaultdict(list); rings = {}
def nr(poly): return poly
for g in geo:
    ps = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']] if g['type'] == 'Polygon' else []
    rings[g['properties']['id']] = ps
    for po in ps:
        for r in po:
            for a in r: use[a if a >= 0 else ~a].append((g['properties']['id'], a >= 0))
remap = {}; L = []
for i, a in enumerate(arcs):
    if i not in use: continue
    q = [px(a[0])]
    for z in a[1:]:
        z = px(z)
        if z != q[-1]: q.append(z)
    remap[i] = len(L); L.append(q)
lens = [len(q) for q in L]; lx = ly = 0
for q in L:
    vi(len(q))
    for x, y in q: vi(x-lx); vi(y-ly); lx, ly = x, y
R = []
for i in range(1, n):
    ps = rings.get(i, []); R.append([[[remap[a] if a >= 0 else ~remap[~a] for a in r] for r in po] for po in ps])
rb = bytearray(); buf2, buf = buf, rb
for ps in R:
    vi(len(ps))
    for po in ps:
        vi(len(po))
        for r in po:
            vi(len(r)); last = 0
            for a in r: vi(a-last); last = a
json.dump(dict(tags=tags, P=P, adj=[x for k, v in sorted(adj.items()) for x in k], st=[x for k in sorted(strait) for x in k],
   arcs=base64.b64encode(bytes(buf2)).decode(), rings=base64.b64encode(bytes(buf)).decode()), open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
import os; print(len(L), sum(lens), 'bytes', len(buf2), len(buf), os.path.getsize(OUT)); print(len(tags), tags)

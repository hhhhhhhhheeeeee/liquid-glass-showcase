"""步骤 A：把各数据源栅格化到 1 角分网格（21600x8460，北纬84~南纬57）。用法: python a_raster.py <raw目录> <输出目录>"""
import sys, json, glob, os
import numpy as np
from multiprocessing import Pool
from rasterio.features import rasterize
from rasterio.transform import from_origin
RAW, OUT = sys.argv[1], sys.argv[2]
W, H, TOP = 21600, 8460, 84
T = from_origin(-180, TOP, 1/60, 1/60)

def ras(shapes, name, dtype='uint16', **k):
    a = rasterize(shapes, out_shape=(H, W), transform=T, fill=0, dtype=dtype, **k)
    np.save(f'{OUT}/{name}.npy', a); return name, len(shapes)

def job(n):
    if n == 'a1':
        fs = json.load(open(f'{RAW}/a1.geojson'))['features']
        fs = [f for f in fs if f['geometry'] and f['properties']['adm0_a3'] not in ('ATA', 'VAT', 'KAB')]
        meta = [None] + [dict(a0=f['properties']['adm0_a3'], en=f['properties']['name'] or f['properties']['name_en'] or '', zh=f['properties']['name_zh'] or '', reg=f['properties']['region'] or '') for f in fs]
        json.dump(meta, open(f'{OUT}/a1.json', 'w'), ensure_ascii=False)
        # 先粗(all_touched)再细，保住小岛
        g = [(f['geometry'], i+1) for i, f in enumerate(fs)]
        return ras(g, 'a1')
    if n in ('h18', 'h39'):
        import topo
        d = {'h18': '1918-03-15', 'h39': '1939-08-15'}[n]
        return ras(topo.features(f'{RAW}/cs.topojson', d), n)
    if n == 'nuts':
        fs = json.load(open(f'{RAW}/nuts3.json'))['features']
        fs = [f for f in fs if f['properties']['id'][:2] in ('DE', 'PL')]
        json.dump([None]+[dict(id=f['properties']['id'], en=f['properties']['na']) for f in fs], open(f'{OUT}/nuts.json', 'w'), ensure_ascii=False)
        return ras([(f['geometry'], i+1) for i, f in enumerate(fs)], 'nuts')
    if n == 'cn':
        g, meta = [], [None]
        for p in sorted(glob.glob(f'{RAW}/cn/*.json')):
            c = os.path.basename(p)[:2]
            if c in ('71', '81', '82'): continue
            fs = json.load(open(p))['features']
            single = c in ('11', '12', '31', '50')
            if single: meta.append(dict(zh={'11':'北京','12':'天津','31':'上海','50':'重庆'}[c], prov=c))
            for f in fs:
                if not f['geometry']: continue
                if not single: meta.append(dict(zh=f['properties']['name'], prov=c))
                g.append((f['geometry'], len(meta)-1))
        json.dump(meta, open(f'{OUT}/cn.json', 'w'), ensure_ascii=False)
        return ras(g, 'cn')
    if n == 'lakes':
        fs = [f for f in json.load(open(f'{RAW}/lakes.geojson'))['features'] if f['geometry'] and (f['properties']['scalerank'] or 0) <= 3]
        return ras([(f['geometry'], 1) for f in fs], 'lakes', 'uint8')
if __name__ == '__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(job, ['a1', 'h18', 'h39', 'nuts', 'cn', 'lakes']): print(r, flush=True)

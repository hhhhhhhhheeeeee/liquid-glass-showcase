"""步骤 C：prov.npy → GeoJSON（像素坐标），交给 mapshaper 做共享边简化"""
import sys, json, numpy as np
from rasterio.features import shapes
O = sys.argv[1]; p = np.load(f'{O}/prov.npy').astype('int32')
fs = {}
for g, v in shapes(p, mask=p > 0, connectivity=4):
    fs.setdefault(int(v), []).append(g['coordinates'])
def ok(poly):  # 丢掉 1~2 像素的噪点，但至少保留最大的一块
    r = np.array(poly[0]); return abs(np.dot(r[:-1, 0], r[1:, 1])-np.dot(r[1:, 0], r[:-1, 1]))/2 >= 3
with open(f'{O}/prov.geojson', 'w') as f:
    f.write('{"type":"FeatureCollection","features":[')
    for i, (v, ps) in enumerate(sorted(fs.items())):
        k = [q for q in ps if ok(q)] or [max(ps, key=lambda q: len(q[0]))]
        f.write((',' if i else '')+json.dumps({'type': 'Feature', 'properties': {'id': v}, 'geometry': {'type': 'MultiPolygon', 'coordinates': k}}))
    f.write(']}')
print(len(fs))

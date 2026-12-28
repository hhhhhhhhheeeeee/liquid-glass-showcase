import json
def features(path, date):
    t = json.load(open(path)); arcs = t['arcs']
    def ring(ix):
        out = []
        for i in ix:
            a = arcs[i] if i >= 0 else arcs[~i][::-1]
            out += a[1:] if out else a
        return out
    r = []
    for g in list(t['objects'].values())[0]['geometries']:
        p = g['properties']
        if not (p['start'] <= date <= p['end']): continue
        polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]
        r.append(({'type': 'MultiPolygon', 'coordinates': [[ring(x) for x in poly] for poly in polys]}, p['gwcode']))
    return r

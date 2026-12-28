#!/usr/bin/env python3
"""把 src/ 与地图数据合成单文件网页。用法: python3 build.py <mapgen 输出目录> <earcut.js>"""
import base64, json, pathlib, sys
here = pathlib.Path(__file__).parent; src = here / 'src'; work, ear = map(pathlib.Path, sys.argv[1:3])
rd = lambda p: p.read_text(encoding='utf8'); uri = lambda p: 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode()
data = f"const RELIEF='{uri(work/'relief.webp')}';\nconst FLAGS='{uri(work/'flags.webp')}';\nconst FLAGIDX={rd(work/'flags.json')};"
ec = '// earcut (ISC, Mapbox)\nconst earcut=(()=>{const module={exports:{}};\n' + rd(ear) + '\nreturn module.exports;})();'
js = '\n'.join([ec] + [rd(src/f) for f in ('data-countries.js','focus-1918.js','focus-1939.js','focus-2025.js','data-common.js','sim.js','render.js','ui.js')])
html = rd(src/'shell.html')
for k, v in (('/*CSS*/', rd(src/'style.css')), ('/*MAP*/', rd(work/'map.json').replace('</', '<\\/')), ('/*DATA*/', data), ('/*JS*/', js.replace('</script', '<\\/script'))): html = html.replace(k, v, 1)
out = here / 'war-eras.html'; out.write_text(html, encoding='utf8'); print(out, round(out.stat().st_size / 1e6, 2), 'MB')

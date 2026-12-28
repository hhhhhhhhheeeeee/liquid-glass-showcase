#!/bin/bash
# 用法: ./run.sh <raw目录> <work目录>   （依赖 numpy scipy rasterio shapely pillow opencc，以及 npm 的 mapshaper）
set -e; R=$1; O=$2; cd "$(dirname "$0")"
[ -f $O/a1.npy ] || python3 a_raster.py $R $O
python3 b_provinces.py $O $R
python3 c_vector.py $O & python3 d_relief.py $O $R $O/relief.webp & wait
(cd $O && ${MAPSHAPER:-npx mapshaper} prov.geojson -simplify visvalingam weighted interval=1.9 keep-shapes -o prov.topojson format=topojson no-quantization)

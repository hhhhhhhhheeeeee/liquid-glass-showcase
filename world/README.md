# 疆界：三个时代

单文件网页大战略游戏。1918 / 1939 / 2025 三个开局任选，战线与国界按格子（6144×3053）逐格推进，停战即按实际战线划界。

- 页面是 `index.html`，上线后地址为 `/world/`，也可以直接用浏览器打开（需要 WebGL2）。它由 `build.py` 生成，请改 `src/` 后重新打包。
- `src/` 是源码：`sim.js` 模拟、`render.js` 渲染、`ui.js` 界面，`data-*.js` 与 `focus-*.js` 是国家、国策、事件。
- 重新打包：先跑 `mapgen/run.sh`、`mapgen/e_pack.py`、`mapgen/f_flags.js` 生成地图与旗帜，再 `python3 build.py <mapgen 输出目录> <earcut.js>`。

## 数据来源与许可

| 数据 | 来源 | 说明 |
|---|---|---|
| 历史国界 | CShapes 2.0 | 仅限非商业使用，商用前请替换或取得授权 |
| 现代行政区 | Natural Earth、Eurostat NUTS（© EuroGeographics）、DataV | 部分省界合并 |
| 地形 | Mapzen / AWS Terrain Tiles | 见其署名要求 |
| 现代国旗 | flag-icons（MIT） | 历史旗帜为自绘 |
| 三角剖分 | earcut（ISC） | |

地图呈现各时代的实际控制线，不代表任何立场。

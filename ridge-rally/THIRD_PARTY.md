# 第三方素材与许可

| 内容 | 来源 | 许可 | 用在哪里 |
|---|---|---|---|
| three.js 0.188 | npm `three` | MIT © three.js authors | 渲染引擎 |
| 岩石、苔石、林地、草石、木板贴图（rock_05、mossy_rock、forrest_ground_03、aerial_grass_rock、brown_planks_04） | Poly Haven（原 Texture Haven），经 npm `aframe-enviropacks` 0.10.0 取得 | CC0 | 地形与岩石，已重新处理颜色与法线 |
| 雪地贴图 Snow003 | ambientCG（原 CC0 Textures），经同一 npm 包取得 | CC0 | 雪地 |
| 橡树、白蜡、山杨、松树枝叶贴图；桦树与松树树皮 | npm `@dgreenheck/ez-tree` 1.1.0 | MIT © 2024 Daniel Greenheck | 树叶图集与树皮，已去色并重新排版 |
| 橡树皮 bark_brown_02 | Poly Haven，经 `@dgreenheck/ez-tree` 取得 | CC0 | 树干与倒木 |
| Barlow Condensed 字体 | npm `@fontsource/barlow-condensed` | SIL OFL 1.1（全文见 `public/assets/font/OFL-BarlowCondensed.txt`） | 界面数字与标题 |

开发工具（不进入成品）：Vite、TypeScript、@gltf-transform、Blender `bpy`、NumPy、SciPy、Pillow、Playwright。

## 原创内容

- 三辆赛车的车身、座舱、轮毂、尾翼与涂装：由 `tools/build_caracal.py` 建模，`src/vehicle/morph.ts` 派生车型，`src/vehicle/livery.ts` 绘制涂装。车名、车队、赞助商均为虚构。
- 桥梁、龙门架、栅栏、护栏、木屋、电线杆、岩石、隧道设施：`tools/build_props.py`。
- 树木与植物的网格：`tools/build_plants.py`。
- 泥地、碎石、柏油、车辙、瓷砖、混凝土与噪声贴图：`tools/prep_textures.py` 程序化生成。
- 地形、赛道与植被分布：`tools/bake_world.py`。
- 全部声音：`src/core/audio.ts` 在浏览器里实时合成，没有使用录音素材。

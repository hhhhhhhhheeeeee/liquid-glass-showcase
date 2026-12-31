---
name: liquid-glass-dock
description: 修改或新做本站的液态玻璃底栏、分类栏、平台筛选、滑块、按钮时使用：真折射、果冻形变、拖动甩动、阴影与手势冲突。适用于纯 HTML/CSS/JS 页面，不依赖 React。
---

# 液态玻璃底栏

底栏在 `index.html` 末尾的 `<style id="atelier-css">`（`.fd*`）和 `<script id="atelier-js">`（`dock()`）里。
旧底栏 `#vbDock` 是隐藏的，但仍负责切页：新底栏点它的按钮，再监听它的选中状态。不要删。

## 结构

| 类名 | 作用 |
|---|---|
| `.fd-bar::before` | 整条栏的毛玻璃和边缘折射 |
| `.fd-row` | 普通图标，用 `clip-path` 挖掉透镜的位置，避免重影 |
| `.fd-lens` | 透镜，折射背后的页面 |
| `.fd-bend > .fd-inside` | 透镜里染色放大的图标，单独弯曲 |
| `.fd-rim` | 高光与投影，写死在样式里，脚本只改透明度 |

主站底栏的质感移植自 MicMask（Apache-2.0，出处写在 `atelier-css` 的注释里，不要删；许可证全文在 `licenses/`）。站长要“最通透的那种”：

- 底色不超过 20%，模糊 1.6px。不要加回厚磨砂；看不清字时调 `--halo` 光晕。
- 静止是一枚淡灰底，抬起后底色褪尽，只剩玻璃。陶土色只留在图标和文字上。
- `.fd-bar::before`、`.lx-orb::before`、`.lx-fuse.is-clear` 是同一种玻璃，底色和模糊要一起改，否则水滴挤出时会闪。
- 透镜的滤镜由 `dropFilter()` 生成：方向略指向中心，彩边只在对角。其余玻璃仍用 `bendFilter()`。

## 分类栏与平台筛选

`meltLens()` 是共用的玻璃，`blobBar()`（分类、API 筛选）和 `segLens()`（平台）负责动作。

- 静止时是文字下方的陶土色水滴；按下或切换时抬成玻璃，盖在文字上面，到位后落下。
- 玻璃里是不透明的“镜中世界”：纸色底加同位置的按钮副本 `.at-twin`，放大染色后整体折射，所以没有重影。副本不要用 `.cat-pill`、`.seg-btn` 类名，否则会被原脚本算进去。
- `.at-bend` 必须 `overflow:hidden`，否则滤镜范围会被溢出内容撑大，位移图错位，看起来几乎不弯。圆角裁切放在外层 `.at-melt`。
- 静止外观（内高光 `--in`、投影 `--out`、顶部亮条）在 `.at-gloss`、`.at-shade` 里有一份，随落下按 `1-k` 渐显。不要改成只靠切换类名出现，否则落地瞬间会闪出高光。
- 原来的 `#platformLens` 已隐藏，但仍负责拖动、边界阻力和切换，新玻璃只读它的位置。不要删。

## 福利页 `fuli/index.html`

玻璃、雷达、分类栏的代码与主站同源，各自内嵌一份，改动时两边一起改。底栏目前不同：主站是通透版，福利页还是原来的磨砂版。福利页专属的是分级滑块 `gradeLens()`、吸顶分类栏的折射 `barGlass()`，以及底栏的三个视图（全部、已核实、限时）。数据在 `CATS` 和 `D`，不要改。

## 五个项目的增强（仅主站）

在 `index.html` 末尾的 `<style id="glass-five-css">` 和 `<script id="glass-five-js">`，按来源分五节，类名都以 `lx-` 开头。底层函数由 `atelier-js` 通过 `window.atelierKit` 提供。福利页没有这些。

| 节 | 内容 | 不要改坏的地方 |
|---|---|---|
| 1 | `.lx-rim` 亮边跟指针；`goo()` 复制按钮的水滴 | 成功与否读 `#toast` 的文字，不要改提示开头的“已复制” |
| 2 | `#lx-lens` 雷达放大镜 | 位移在镜片最边上必须为 0，否则取空，出现彩点 |
| 3 | `.lx-press` 按压；`segLens()` 的形变跟加速度走；连续曲率圆角 | 用独立的 `scale`、`translate`，已接管的元素不要再放进 `jelly()` 的 `wobble` 名单 |
| 4 | `stick()` 吸顶分类栏 | `.lx-stick` 的祖先不能有 `overflow:hidden`；背景层要随滚动渐显，列表卡片保持实色 |
| 5 | `.lx-orb` 底栏水滴；`body.lx-dark` 深色底栏 | 挤出时（`body.is-fusing`）共用 `.lx-fuse` 一块玻璃，停稳后换回各自的折射 |

## 流畅度（主站）

144Hz 屏每帧只有 6.9ms。`index.html` 末尾的 `smooth-css`、`smooth-js` 和下面几条都是为它做的，改动时不要退回去。

- 翻页位移先算成关键帧，用 `element.animate` 交给合成器，不要改回逐帧写 `transform`。
- `corner-shape:squircle` 只给鼠标设备：它的阴影走不了快速路径，光栅耗时大约翻倍。
- 手指碰到卡片等 90ms 才按压，移动超过 8px 就取消，避免滚动时逐帧重画卡片。
- 收起的报价用 `content-visibility:hidden`；触屏的吸顶栏不用 `backdrop-filter`。
- 阴影、背景这类会重绘的样式，数值变了才写。
- 连续掉帧会自动加 `lx-lite`（去折射）、`lx-lite2`（去背景模糊）。网址加 `?fps` 可在真机上看帧率。

## 折射

1. 只弯边缘一圈，中间保持清晰。离边 `band` 像素内，偏移量按圆弧剖面 `1 - sqrt(1 - t²)` 增长，采样点往里推。
2. 用 canvas 按胶囊形状生成位移图（R 横向、B 纵向、128 为不动），交给 `feDisplacementMap`；`scale` 是最大偏移的两倍。
3. 滤镜必须写 `color-interpolation-filters="sRGB"`，否则整体会偏移。
4. 彩边（RGB 分三次偏移）只用于背景。透明底的图标拆色会发黑，图标用单次偏移加 0.4 的轻微模糊。
5. SVG 滤镜要写在 `backdrop-filter` 的值里，不要在同一个元素上同时用 `filter` 和 `backdrop-filter`。
6. 只在 Chromium 开启，其他浏览器保留毛玻璃。
7. 强度跟着透镜抬起的程度走，落下就关掉；图标只在划过边缘时弯，停稳后文字要锐利。

## 手感

- 弹簧参数为刚度 k、阻尼比 z。位置 247/0.95，跟手 1024/1，抬起 631/1，按压 311/0.8，形变 130/0.72。主站底栏另用一组：位置 1000/1，材质 1000/1，宽 250/0.65，高 250/0.7，速度 300/0.65。
- 站长喜欢 Q 弹但不晃：阻尼比不要低于 0.65，最多回弹一次。
- 前缘先到、尾巴拖后；急停时压扁。
- 轻点时先完全抬起、滑到位，再落下。拖过两端用橡皮筋阻力。
- `prefers-reduced-motion` 下直接到位。

## 容易踩的坑

- 可横向拖动的元素要加 `data-no-swipe="true"`，否则会触发全站的横滑翻页。
- 不要用脚本写偏硬的黑色阴影，用样式表里的暖色柔和阴影。
- 切页后不要重播卡片入场动画。
- 不改商品与价格数据。

## 检查

电脑（1440）和手机（390）宽度下：点击、拖动、甩动、内容区横滑、键盘回车都能切页；无报错、无横向溢出；静止时透镜的 `backdrop-filter` 为 `none`，页面上没有 `.at-blob.is-moving`。

## 参考项目

代码均为独立编写，只借鉴思路。直接复制代码前先核对对方的许可证。

| 项目 | 许可证 | 可借鉴 |
|---|---|---|
| [Kyant0/AndroidLiquidGlass](https://github.com/Kyant0/AndroidLiquidGlass) | Apache-2.0 | 边缘折射剖面、色散、斜向高光（本站折射的主要参考），见 `android-liquid-glass` |
| [TelegramMessenger/Telegram-iOS](https://github.com/TelegramMessenger/Telegram-iOS) | 根目录没有许可证文件，用前先确认 | 透镜形变、前缘先到 |
| [dev-okazawa/liquid-glass-nav](https://github.com/dev-okazawa/liquid-glass-nav) | MIT | 网页写法、Safari 兼容提醒 |
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | 跟指针的亮边、水滴融合按钮；需要 React 19 和 Tailwind 4，见 `liquid-glass` |
| [0kzh/glisse](https://github.com/0kzh/glisse) | MIT | 按压与拖拽形变、连续曲率圆角（React），见 `glisse` |
| [sdegenaar/liquid_glass_widgets](https://github.com/sdegenaar/liquid_glass_widgets) | MIT | iOS 27 吸顶栏、玻璃只给导航层（Flutter），见 `liquid-glass-widgets` |
| [AndrewPrifer/liquid-dom](https://github.com/AndrewPrifer/liquid-dom) | MIT | 平滑融合、自适应着色（WebGPU），见 `liquid-dom` |
| [shayann07/liquidglass](https://github.com/shayann07/liquidglass) | Apache-2.0 | 玻璃材质参数（Kotlin） |
| [Kashifstar151/rn-liquid-glass-bottom-tabs](https://github.com/Kashifstar151/rn-liquid-glass-bottom-tabs) | MIT | 水滴经过时图标的起伏（React Native） |
| [mikonyaa/LiquidGlassTabBars](https://github.com/mikonyaa/LiquidGlassTabBars) | MIT | 只有选中项显示文字的变体（SwiftUI） |
| [fmonclus/liquid_glass_bottom_bar](https://github.com/fmonclus/liquid_glass_bottom_bar) | MIT 文本，署名未填写 | 简单的毛玻璃底栏（Flutter） |
| [Taocrypt/MicMask](https://github.com/Taocrypt/MicMask) | 项目 GPL-3.0；`ui2/glass` 目录来自 miuix 与 AndroidLiquidGlass，为 Apache-2.0，只能用这部分 | 主站底栏的通透质感、鼓起和拉伸（Compose） |
| [chen08209/FlClash](https://github.com/chen08209/FlClash) | GPL-3.0，不要复制代码 | 按压、拖动、甩动的交互 |

---
name: android-liquid-glass
description: "Kyant0/AndroidLiquidGlass（Backdrop 库）的玻璃光学与组件参数。用于 Compose Multiplatform 项目，或要把它的边缘折射、色散、斜向高光、按压光斑、放大镜搬到网页时使用。"
---

# AndroidLiquidGlass（Backdrop）

[Kyant0/AndroidLiquidGlass](https://github.com/Kyant0/AndroidLiquidGlass)，Apache-2.0。原项目没有自带 skill，本文按提交 `28df770` 的源码整理，不含原项目代码。
文档：https://kyant.gitbook.io/backdrop ；依赖：`io.github.kyant0:backdrop`。库只给效果，按钮、开关、滑杆、底栏是示例，要自己写。

## 光学

设 `sd` 为到边缘的有符号距离（内部为负），`h` 为折射带宽，`a` 为折射量：

1. 离边超过 `h` 的地方原样显示，只有边缘一圈在弯。
2. 位移 `d = (1 - sqrt(1 - t²)) · a`，`t = 1 - |sd| / h`，方向沿距离场的梯度。
3. 算梯度时把圆角放大到 1.5 倍，圆角处的过渡更顺；`depthEffect` 再混入一点指向中心的方向，像凸透镜。
4. 色散强度乘以 `x·y / (半宽·半高)`：对角最明显，四边正中没有彩边。原项目沿位移方向取 7 个样。
5. 高光是一圈 0.5dp 的描边，亮度为 `|法线 · 45° 方向|` 的 `falloff` 次方，所以左上和右下亮。

## 常用参数

| 组件 | 模糊 | 折射（带宽 / 折射量） | 其他 |
|---|---|---|---|
| 按钮 | 2dp | 12 / 24dp | 高 48dp，先提饱和度 |
| 开关滑块 | 8dp × (1 - 按压) | 5 / 10dp × 按压 | 按下放大 1.5 倍，带色散 |
| 滑杆滑块 | 8dp × (1 - 按压) | 10 / 14dp × 按压 | 同上 |

- 滑块静止时是实心白，按下才变玻璃。
- 按压光斑：整体加 8% 白，手指处再加 15% 白，半径为短边的 1.5 倍。
- 拖动位移用 `tanh` 收住：开始跟手，越远越拽不动。
- 自适应亮度：把背景缩到 5×5 求平均亮度，大于 0.5 用黑字，否则白字，过渡 1 秒。

## 搬到网页

- 折射用 `feDisplacementMap` 写进 `backdrop-filter`，只有 Chromium 支持。滤镜要写 `color-interpolation-filters="sRGB"`。
- 取样不能越过元素边界，`backdrop-filter` 在那里取到的是空的，会冒彩点。放大镜的位移在最边上要归零。
- 对角加权的色散需要红绿蓝各一张位移图。
- 主站的实例：`index.html` 中 `glass-five-js` 第 2 节，雷达上的放大镜。

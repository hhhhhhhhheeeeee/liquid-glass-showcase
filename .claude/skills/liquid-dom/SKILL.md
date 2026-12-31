---
name: liquid-dom
description: "AndrewPrifer/liquid-dom 的用法与思路。用于 WebGPU、React、Three.js 或 R3F 里的液态玻璃，或要在网页上做玻璃之间的平滑融合、水滴分离、按背景明暗自动换色时使用。"
---

# Liquid DOM

[AndrewPrifer/liquid-dom](https://github.com/AndrewPrifer/liquid-dom)，MIT，Copyright (c) 2026 Andras Prifer。原项目没有自带 skill，本文按提交 `dd342ab` 的文档和源码整理，不含原项目代码。

## 选包

| 包 | 什么时候用 |
|---|---|
| `@liquid-dom/core` | 直接控制场景和 WebGPU 渲染器 |
| `@liquid-dom/react` | React 19，声明式布局 |
| `@liquid-dom/three`、`@liquid-dom/r3f` | 已有 Three 的 WebGPU 场景 |
| `@liquid-dom/layout` | 只要布局计算，不渲染 |

**限制**：必须有 WebGPU；把真实 DOM 画进玻璃还需要 Chrome 的实验开关 `chrome://flags/#canvas-draw-element`。面向普通访客的页面不能依赖它，主站只借思路。

场景结构：`Scene` → `Container` → `Glass` → `Html`。同一个 `Container` 里的 `Glass` 会融成一块，共用光学参数。圆角平滑 `cornerSmoothing` 默认 0.6。

## 平滑融合

1. 两个形状的距离场用平滑最小值合并，`k` 越大脖子越粗：`min(a,b) - h²·k/4`，`h = max(0, k - |a-b|) / k`。
2. 一个形状沉进另一个越多，`k` 越小，完全沉没时为 0。不这样做，合体后会鼓出一圈。
3. 两边法线方向接近时也减弱融合，只在真正相对的边之间拉出脖子。

网页写法：胶囊和圆共用中线时，每个 `x` 二分求出轮廓高度，拼成路径，给玻璃层做 `clip-path`、给描边做 SVG 路径。静止间距要大于 `k/2`，否则分不开。

## 自适应着色

1. 读玻璃背后亮度的中位数（想让亮处更早起作用就用 P90）。
2. 用平滑阶梯映射成着色亮度，两端压掉。
3. 变化超过 0.01 才算数，稳定 300ms 后才切换，再用 500ms 左右缓动。每块玻璃各记各的状态。

网页读不到背后的像素，只能读同源图片：缩到小画布取平均，再按玻璃与图片的重叠位置取值。

主站的实例：`index.html` 中 `glass-five-js` 的 `fuse()` 和第 5 节，底栏挤出的水滴与夜海上的深色底栏。

# RIDGE RALLY · 山脊拉力

浏览器里的三维山地拉力赛车游戏。一条 5.6 公里的连续山路，从晨雾森林开到雪线。
three.js + TypeScript + WebGL2，车辆物理自研，所有模型是真实网格，声音实时合成。

## 直接玩

构建好的成品在仓库根目录的 `car/`，随网站发布在 `/car/`。任何静态服务器都能托管，可以放在子目录。本地试玩：

```
python3 -m http.server 8000   # 在仓库根目录运行，打开 http://127.0.0.1:8000/car/
```

不能双击 HTML 直接打开：浏览器不允许 `file://` 页面加载模型和贴图。

## 开发

需要 Node 20 以上。

```
npm install
npm run dev             # 开发服务器 http://127.0.0.1:5199/ridge-rally.html
npm run check           # 类型检查
npm run test:drive      # 无画面的驾驶物理测试
npm run build           # 输出到仓库根目录的 car/
```

地址后可加 `?q=0` 到 `?q=3` 指定画质（低、中、高、极致）。

## 操作

| 键盘 | 手柄 | 手机横屏 | 功能 |
|---|---|---|---|
| WASD / 方向键 | 左摇杆、扳机 | 左侧滑杆、右侧踏板 | 驾驶 |
| 空格 | A | 漂移 | 手刹漂移 |
| Shift | X / RB | 氮气 | 氮气加速 |
| V / B | Y / LB | 视角 | 换视角 / 后视 |
| R | 按下右摇杆 | 复位 | 回到赛道 |
| C | Back | | 隐藏界面 |
| H | | | 回放 |
| Esc | Start | 右上角 | 暂停 |

## 目录

```
src/core      数学、输入、音频、资源加载
src/world     赛道、地形、路面、植被、场景件
src/render    阴影、天空与天气、粒子、后期管线
src/vehicle   物理、AI 驾驶、镜头、赛车模型与涂装
src/game      赛事、存档、界面、回放、主循环
tools         建模、贴图、赛道的离线生成脚本，驾驶测试
public/assets 烘焙好的模型、贴图、赛道数据、字体
```

重新生成资产需要 Python 与 Blender 的 `bpy` 模块。赛车网格与场景件由脚本建出，不依赖外部模型文件。

完成情况、实测数据与已知问题见 `STATUS.md`，第三方素材许可见 `THIRD_PARTY.md`。

# 12 · 《最后一盏灯》视觉风格统一与路演情景导入整合设计

> **来源仓库**：[`tona-lin/the-last-light`](https://github.com/tona-lin/the-last-light)（原为单文件 React 19 双语互动故事页）  
> **交付产物**：[story.js](../story.js)（合并入主站 `index.html` 与单文件 `output/Miner-Isle.html` 的「🎬 故事导入」模块）｜[last-light.html](../last-light.html)（独立源页）｜[output/The-Last-Light.html](../output/The-Last-Light.html)（单文件离线便携版）｜[pitch.html](../pitch.html)（默认以互动 Slide 00 情景序幕开场）  
> **配套文档**：[07 路演讲稿与答辩指南](07-handoff-evaluation-pitch.md) · [09 v3.5 UI/UX 规范](09-prd-uiux-redesign.md)

---

## 一、原始仓库全量审计结论

完整拉取并反解 [`tona-lin/the-last-light`](https://github.com/tona-lin/the-last-light)（`README.md` + `index.html`，227 KB 单文件打包产物）后，确认其核心内容与技术特征：

1. **叙事与交互机制完整度高**：包含 4 幕故事流（`20:00 城市中心 → 20:01 全城停电 → 20:05 能源控制中心求助 → 公开挑战三角色选角`）、中英双语即时切换、Web Audio 音效反馈、3 角色交互弹窗（提案者 `Subnet Creator` / 贡献者 `Miner` / 验证者 `Validator`）、修改目标联动重置、验证者「我的提交」标记、三区渐进亮灯与 3/3 全城复电通车动画，以及 `window.lastLightEvents` / `CustomEvent('last-light')` 埋点。
2. **与矿工岛项目的 4 处视觉与工程断层**：
   - **视觉割裂**：原页采用米黄纸张 `#f6f5f0` + 炭黑描边 `#222b30` + 扁平纯黑按钮，与矿工岛的海洋薄荷波点底 `#ebf6f7` + 深海蓝描边 `#193954` + 暖阳金 3D 触感按钮 `#ffba3e` + 像素群岛视觉体系不统一。
   - **世界观未桥接**：原页城市天际线与矿工岛像素群岛缺乏视觉伏笔，且结尾按钮处于 `Au = undefined` / `bf = undefined`（「学习和社区链接待接入」）的占位悬空态。
   - **包体与兼容性冗余**：原页内联 200 KB 压缩 React 19 运行时，并使用 `color-mix()`、`:has()`、`100svh`、`??=`、`?.`，不符合矿工岛零依赖离线及微信 / Chrome 78 兼容基线。
   - **路演串联缺失**：此前 [pitch.html](../pitch.html) 直接进入封面页，缺少情绪共鸣式互动情景开场。

---

## 二、统一视觉设计系统映射（Design Token Unification）

为让《最后一盏灯》、[pitch.html](../pitch.html) 与主应用 [index.html](../index.html) 呈现**同一套设计语言**，全链路统一以下视觉基元：

| 视觉维度 | 原 `the-last-light` | 矿工岛统一规范（`style.css` / `last-light.html` / `pitch.html`） |
|---|---|---|
| **底纹画布** | 纯色米纸 `#f6f5f0` | 海洋薄荷波点 `#ebf6f7 radial-gradient(#cfe5e9 .9px, transparent 1.1px) 20px/20px`；停电夜幕无缝切换至矿工岛 `.night` 深海蓝 `#132d46 → #1f4769` |
| **墨色与描边** | 炭黑 `#222b30` / `#1c242c` | 深海蓝 `--navy: #193954`、`--ink: #132f4b`，卡片统一 `2px solid #193954` + 硬投影 `0 5px 0 #abc8cf` |
| **品牌与强调色** | 炭黑主按钮 + 浅黄 `#f5cd65` | 暖阳金 `--sun: #ffba3e` 3D 触感主按钮（`0 4px 0 #193954`）+ 潮汐青 `--tide: #007a72` + 珊瑚警报 `--alert: #f55d43` |
| **三角色色系** | 橙 `#F28C45` / 绿 `#65B69B` / 蓝 `#6688DB` | 精准对齐 `art.js` 像素三小只：提案者 **小橘橙 `#ff9237`** · 贡献者 **薄荷青 `#22c6ad`** · 验证者 **葡萄紫 `#9b74ea`** |
| **世界观视觉桥** | 纯城市楼宇剪影 | 保留三区楼宇、电线杆与车流，新增**矿工岛青绿海湾水面 + 倒影 + 海湾中央远眺矿工岛红白像素灯塔**；角色弹窗内置像素机器人对应徽章，结尾展示三小只集结桥接卡 |
| **交互层级与兼容** | 弹窗内存在双主色冲突与现代 CSS 依赖 | 严格遵守单主按钮层级（未完成 3/3 时仅「再试一个角色」为暖阳金）；纯原生零依赖 JS（无 React 冗余、无 `color-mix()` / `:has()` / `?.`） |

---

## 三、路演情景导入工作流（Roadshow Flow）

```mermaid
flowchart LR
    S0["Slide 00 · 情景导入\nlast-light.html?embed=pitch\n20:00 夜景 → 20:01 停电 → 三角色点亮全城"]
    S1["Slide 01 · 矿工岛封面\nMiner Isle 实时像素群岛画布"]
    S2["Slide 02–06 · 核心论证\n500/800ms 反转 · 闭环架构 · 攻防 · 评估 · 商业"]
    APP["实机互动演示\nindex.html?demo=1 / Miner-Isle.html"]

    S0 -->|"点「进入路演正片」 / 结局主按钮 / PageDown"| S1
    S1 -->|"← 返回序幕 / → 顺序翻页"| S2
    S0 -.->|"点「亲手试玩矿工岛」"| APP
    S2 -.->|"悬浮顶部导览条 1 键打开"| APP
```

### 现场操控速查

| 场景 | 操作方式 | 预期行为 |
|---|---|---|
| **默认开场** | 直接打开 [pitch.html](../pitch.html) | 默认加载 **Slide 00 互动《最后一盏灯》**，点击舞台内按钮正常推演故事、切换中英文、打开三角色弹窗，不误触翻页 |
| **故事内快捷键** | `→` / `Space` / `←` / `1` `2` `3` | 依次推进 `01/03 → 02/03 → 03/03 → 选角`，选角页按 `1/2/3` 快速点开提案者 / 贡献者 / 验证者 |
| **无缝切入正片** | 点击顶栏「进入路演正片 →」/ 结局主按钮 / `PageDown` | 通过 `postMessage({ type: 'last-light-enter-pitch' })` 丝滑切入 **Slide 01 矿工岛封面**（离线 `file://` 与 HTTPS 同等生效） |
| **任意页直达** | 鼠标移至屏幕顶部中央唤出导览条（按 `D` 固定），或按 `0–6` 键 / `?slide=1` | 1 键直达序幕或 01–06 任意页，打印 PDF 时导览条自动隐藏 |
| **独立分享导入页** | 直接打开 [last-light.html](../last-light.html) 或 [output/The-Last-Light.html](../output/The-Last-Light.html) | 自适应桌面/平板/手机（320px–1920px），按钮直链 `pitch.html?slide=1` 与 `index.html?demo=1`（便携版对应 `Miner-Isle.html?demo=1`） |

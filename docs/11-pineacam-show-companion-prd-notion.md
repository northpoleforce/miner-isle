# 🎭 矿工岛 × 松果CAM（PineaCAM）硬件节目效果与 AI 伴学桌宠 · 需求分析文档（PRD v2.0 定稿）

> 💡 **Notion 导入说明**：本文档采用 Notion 原生 Markdown 格式（Page Properties 属性表、Callout 高亮块、Mermaid 架构/状态机/时序图、实测基准表、移动端适配规范与任务清单），支持在 Notion 中直接 **Import → Markdown** 或全选粘贴无损呈现。

| 属性 (Property) | 值 (Value) |
|---|---|
| **文档类型** | Product Requirements Document (PRD) · **v2.0 评审定稿版** |
| **宿主项目** | 矿工岛 · Miner Isle（`v3.1.0` · 线上：https://northpoleforce.top/miner-isle/ ） |
| **联动硬件** | 松果CAM（PineaCAM · AX630C / 1GB RAM / 2.4寸触屏 / OV_OS04D10 / 双麦1W扬声器 / LSM6DSOW / 补光灯 / Wi-Fi 6） |
| **终审拍板结论** | ✅ 全部 6 项核心决策已定案：全套先用 `VoxCPM2` 合成 · 灭建国「沉稳浑厚老父亲反差暖心鼓励」 · 有硬件走**纯板端离线 ASR/KWS** / 无硬件走**云端 API 合成** · 清晰活泼奶龙萌音 · **专注纯整活梗** · **深度适配评委手机端（iOS/微信/Android）** |
| **音频试听验证** | ✅ 已在真实松果CAM 上用 `VoxCPM2` 实机合成全套 **9 条 48kHz WAV（5.3 MB）** 及 **手机端 32kbps MP3（总计仅 244 KB，23.5× 压缩）** |
| **文档状态** | 🟢 **需求已定稿（待试听确认音频效果后即启动 Phase 1 编码部署）** |
| **关联文档** | [10 ADR 决策与去文字化选型](10-notion-design-decision-log.md) · [09 v3 PRD 规范](09-prd-uiux-redesign.md) · [源码入口 app.js](../app.js) |
| **更新日期** | 2026-12-13 |

---

> 🎯 **一页纸核心架构定案（Executive Summary）**
> 1. **一套系统，两种体验态无缝自适应**：
>    - **【有硬件态 · 实体桌宠全开】**：连接松果CAM 后，板端独立运行 **VNPU 5 FPS 人脸微表情监测（`12.96 ms`，77.2 FPS）+ CPU `sherpa-onnx 2.0.4` 离线唤醒（「奶龙奶龙」）+ 板端离线 ASR**，零电脑伴侣依赖、零 NPU 冲突；配合 2.4 寸屏动效、B25 补光灯、`LSM6DSOW` 拍机身唤醒与倒扣静音，打造极致现场节目效果。
>    - **【无硬件态 · 评委手机/网页独立满血】**：评委用自己手机扫码打开 `https://northpoleforce.top/miner-isle/` 时，无需任何硬件即自动启用 **244 KB 懒加载 `VoxCPM2` 整活 MP3 音频包**（大开门真棒 7KB / 奶龙雷霆大笑 10KB / 灭建国鼓励 30KB）+ **游戏行为情绪推断** + **悬浮奶龙底部抽屉**（走轻量化云端中转 API 调用 `MiniCPM5-15B-A2.5B` + `VoxCPM2` 实时合成清晰活泼奶龙萌音）！
>    - **【路演大招 · 手机扫码遥控桌上实体松果CAM】**：通过已有 `northpoleforce.top` 域名挂载同源 WSS 房间中继（`?room=xxxx`），评委用 **5G 流量手机**点屏幕答题，桌上实体松果CAM 同步亮屏大笑/欢呼/看脸鼓励，彻底消除 HTTPS Mixed Content 与局域网隔离顽疾！
> 2. **纯整活风格聚焦**：全系只做极致整活节目效果（去掉多余的合规双包切换复杂度），用**物理倒扣静音 + 网页一键静音开关**掌控演出节奏。

---

## 一、已定案的 6 项核心决策汇总（Review Sign-Off）

| 决策项 | 终审定案结论 | 落地技术方案 |
|---|---|---|
| **素材来源** | **先用 `VoxCPM2` 合成全套整活音色**，预留原声替换目录 | 已在真机合成 9 条 48kHz 标杆 WAV 并转制 244KB 手机端 MP3；后续随时将原声切片放入对应目录即可热替换 |
| **灭建国人设与音色** | **沉稳浑厚老父亲反差暖心鼓励** | `VoxCPM2` Voice Design 生成黄金锚点声线，再以该锚点作 `ref_audio` 零样本克隆全库 15–20 条鼓励语，确保声线 100% 统一 |
| **有/无硬件双轨路由** | **连硬件 → 调用板端 ASR；无硬件网页/手机 → 走 API 合成** | 有硬件：板端 `sherpa-onnx` 离线 KWS + 板端离线 ASR（脱离电脑独立工作）；无硬件：网页端走中转 API 完成问答与 `VoxCPM2` 语音合成 |
| **奶龙答疑音色** | **清晰活泼的奶龙萌音** | 答疑采用元气清晰的奶龙萌音（锚点克隆锁声线），与答错时的“雷霆大笑”形成清晰听觉反差 |
| **内容风格** | **只使用整活梗** | 专注把大开门真棒、奶龙雷霆大笑、灭建国鼓励与奶龙助教打磨到极致；仅保留一键静音与倒扣静音 |
| **终端适配（新增刚需）** | **深度适配评委手机体验（iOS Safari / 微信 / Android）** | 专门设计第 6 章：手势音频预解锁、320px 底部抽屉交互、244KB 懒加载保首屏秒开、iOS 录音兼容 + 快捷提问胶囊、5G 手机 WSS 遥控实体板子 |

---

## 二、系统全景架构（支持「实体硬件态 / 独立手机态 / 手机遥控硬件态」）

```mermaid
flowchart TB
    subgraph Judge["终端层：评委手机 (iOS/微信/Android) 或 演示电脑"]
        WEB["矿工岛前端 (Miner-Isle v3.1+)\n• 6大游戏事件钩子 (app.js)\n• iOS/微信 AudioContext 手势预解锁\n• 右下角奶龙悬浮球 + 底部抽屉 (320px适配)\n• 懒加载整活 MP3 包 (7–34KB/条)"]
    end

    subgraph Server["已有云端轻网关 (northpoleforce.top · 同源 HTTPS/WSS)"]
        RELAY["WSS 房间中继 /miner-isle/ws/{room}\n(5G手机零配置遥控桌上松果CAM)"]
        QA_API["轻量答疑与合成中转 /miner-isle/api/qa\n(托管个人 MAP API Key · IP限流 · 转MP3)"]
    end

    subgraph Board["松果CAM 实体伴学桌宠 (AX630C · 1GB RAM · 脱离电脑独立运行)"]
        direction TB
        HUB["PineaShow 中枢 (FastAPI + 音频优先级仲裁)\n• 2.4寸 IPS 表情剧场 + B25 补光灯\n• LSM6DSOW IMU (拍2下唤醒 / 倒扣静音)"]
        VISION["VNPU 视觉情绪引擎 (ai_isp=1 · 5 FPS)\nyolov8n_face + face_emotion (实测12.96ms)"]
        EAR["CPU 离线听觉引擎 (sherpa-onnx 2.0.4)\n• KWS 零样本唤醒: n ǎi l óng n ǎi l óng\n• webrtcvad 静音截断 + 板端离线中文 ASR"]
        LOCAL_SFX["板端 48kHz WAV 音频库\n大开门真棒 / 奶龙雷霆大笑 / 灭建国预合成池"]
        HUB <--> VISION
        HUB <--> EAR
        HUB --> LOCAL_SFX
    end

    subgraph MAP["OpenBMB MAP 云端大模型 (api.modelbest.cn)"]
        LLM["MiniCPM5-15B-A2.5B (512K · 实测1.37s)\n注入矿工岛24概念卡+实时关卡上下文"]
        VLM["MiniCPM-V-4.7-35B-A3B (实测948ms)\n按需看屏/看表情精析"]
        TTS["VoxCPM2 (48kHz · 限免 · TTFB 475ms)\n灭建国 & 奶龙零样本音色克隆"]
    end

    WEB -- "模式A: 无硬件独立玩 (HTTPS)" --> QA_API
    WEB <-- "模式B: 5G手机扫码控硬件 (WSS)" --> RELAY
    RELAY <-- "板子主动长连出网 (无NAT限制)" --> HUB
    WEB -. "模式C: 电脑USB/局域网直连" .-> HUB
    QA_API --> LLM & TTS
    HUB --> LLM & VLM & TTS
```

---

## 三、核心功能需求详细规格（FR-01 ~ FR-04）

### FR-01 · 游戏交互声光演艺（猫猫大开门「真棒」/ 奶龙「雷霆大笑」）

#### 1. 触发事件与 [app.js](../app.js) 源码精准埋点表

| 游戏模块 | 源码位置 | 触发条件 | 事件标识 | 硬件态表现（松果CAM） | 无硬件态表现（手机/电脑网页） |
|---|---|---|---|---|---|
| **主线 6 关群岛** | `app.js:1573-1588` (`result()`) | `ok === true` | `game.praise` | 播「真棒！」48kHz WAV + 2.4寸屏猫猫大开门举爪 + B25 暖光双闪（首次独立通过触发兴奋版 `kaimen_2`） | 浏览器直接播 `praise_kaimen_1/2.mp3`（7–12KB）+ 屏幕轻弹「🐾 真棒！」微气泡 |
| **主线 6 关群岛** | `app.js:1583-1588` (`result()`) | `ok === false` | `game.laugh` | 播「奶龙雷霆大笑」WAV + 屏显奶龙狂笑 + B25 高频爆闪 3 次（连错 ≥2 触发癫狂版 `laugh_2`） | 浏览器直接播 `laugh_nailong_1/2.mp3`（10–28KB）+ 奶龙微震动提示（Android 支持 `navigator.vibrate`） |
| **改造赛 · 航线 78109** | `app.js:1808-1832` | 达标/破纪录 vs 超时超支 | `game.praise` / `game.laugh` | 同上 + 屏幕展示耗时/成本徽章 | 同上 |
| **代码工坊 · `miner.py`** | `app.js:2016-2025` | 15 样本全过 vs 反例失败 | `game.praise` / `game.laugh` | 同上 | 同上 |
| **合作沙盘《失约的字幕》** | `app.js:2803-2846` | 四轮核验对/错 | `game.praise` / `game.laugh` | 适合多人围观桌宠实时起哄 | 同上 |
| **UGC 共创挑战** | `app.js:2875-2919` | 解题/出题成功 vs 失败 | `game.praise` / `game.laugh` | 同上 | 同上 |
| **实时上下文同步** | 切岛 / 选卡 / 点提示 `useHelp()` | 静默同步 | `context.sync` | 静默更新板端当前关卡与错因状态，不出声 | 更新前端本地 `currentContext` 供奶龙抽屉使用 |

#### 2. 声音仲裁与防连点策略
- **优先级栈**：`P0 倒扣/手动静音` > `P1 奶龙答疑` > `P2 游戏表扬/大笑` > `P3 灭建国鼓励` > `P4 待机监测`。
- **1.5s 防叠音打断**：高频连点只保留最新一次反馈，绝不出现多条音频叠播破音。

---

### FR-02 · 不佳情绪感知 + 「灭建国」沉稳浑厚老父亲反差鼓励

#### 1. 双形态情绪触发机制（有硬件看脸 × 无硬件看行为）

| 运行形态 | 触发信号源 | 融合判定条件（防误判！） | 防打扰冷静期 |
|---|---|---|---|
| **已连松果CAM** | **VNPU 视觉（5 FPS `yolov8n_face + face_emotion`，实测 12.96ms）+ 游戏挫败信号** | ① 视觉 5s 滑窗内 `sad/angry/fear/disgust` 占比 ≥ 70%；**或** ② 单关连错 ≥ 2 次 / 停滞 > 45s **且** 视觉负面 ≥ 40%（或检测到低头叹气） | **60 秒**强制冷却，且不与正在播报的音效/答疑冲突 |
| **未连硬件（手机/电脑）** | **纯游戏行为情绪推断**（不强迫弹手机摄像头权限吓跑评委！） | ① 单关连续答错 ≥ 2 次；**或** ② 进入关卡后停滞 > 45 秒未通关且点过「问问向导小橘」 | **60 秒**强制冷却；手机端顶部弹出「🧔 灭建国发来一条鼓励」字幕条 + 播报音频 |

#### 2. 「灭建国」两层合成架构（实机已验证）
- **Tier 1 · 离线锚点克隆库（零延迟保底）**：用 `VoxCPM2` 先生成沉稳浑厚低音炮老父亲锚点音频 `mie_jianguo_01.wav`，再以该锚点作 `ref_audio` + `ref_text` 零样本克隆出 **15 条覆盖全部 6 关与通用卡关场景的鼓励语**（板端存 48kHz WAV，手机端转 32kbps MP3 仅 ~30 KB/条），触发瞬间 **< 50ms** 播报！
- **Tier 2 · 连败定制动态鼓励（高光彩蛋）**：联网状态下，当同一关连错 ≥ 3 次时，调用 `MiniCPM5-15B-A2.5B` 结合当前报错信息现编一句 ≤ 25 字的“灭建国老父亲专属鼓励”，传同一锚点 `ref_audio` 给 `VoxCPM2` 实时克隆播报（可流式播报并缓存复用）。

---

### FR-03 · 「奶龙奶龙」语音唤醒 & 清晰活泼奶龙萌音 AI 助教答疑

#### 1. 有硬件 vs 无硬件的双轨闭环流程

| 阶段 | 形态 A · 已连松果CAM（**纯板端 ASR**） | 形态 B · 手机/网页无硬件（**走云端 API 合成**） |
|---|---|---|
| **唤醒方式** | ① 板端 CPU `sherpa-onnx 2.0.4` 零样本中文 KWS 监听 **`n ǎi l óng n ǎi l óng`**（3.3MB 模型，RAM < 45MB，0 NPU 占用）；② 嘈杂现场兜底：**拍松果CAM 机身 2 下（`LSM6DSOW`）** 或 **点 2.4 寸屏奶龙图标** | 点击右下角悬浮 **「🐉 问奶龙」** 按钮（自动解锁手机音频）打开底部抽屉 |
| **唤醒反馈** | 屏显奶龙竖耳朵动画 + B25 补光灯常亮 + 立即播 `nailong_wakeup.wav`（“来啦来啦！”） | 抽屉弹出，展示 3 个基于当前关卡生成的**一键快捷问题胶囊**（如“为什么薄荷这轮归零了？”）+ 按住说话 / 文字框 |
| **语音转文字 (ASR)** | **100% 纯板端离线完成**：`webrtcvad` 自动静音截断录音（2–8s 16kHz PCM）→ 板端 CPU 轻量 **`sherpa-onnx` 中文离线 ASR**（`zipformer-zh-14M` / `paraformer-zh-small` INT8，仅占 ~80MB RAM，用完释放，**无需电脑辅助、不抢 VNPU**） | 优先调用浏览器原生语音识别（若 iOS 微信不支持，则支持 `MediaRecorder` 录音走服务端轻量转写，或**一键点快捷问题胶囊 / 文字提问**，100% 永不卡死） |
| **智能答疑大脑** | 板端直连 **`MiniCPM5-15B-A2.5B`**（512K 上下文 + `context_cache`），自动注入《矿工岛》24 概念卡精简权威库 + 当前关卡/错因 JSON（若问“你看屏幕/帮我看看这个”，自动拍 1 帧改走 `MiniCPM-V-4.7-35B-A3B`） | 前端调用同源安全网关 `POST /miner-isle/api/qa`（携带 `question` + `currentContext`），服务端安全持有个人 MAP API Key 调用 **`MiniCPM5-15B-A2.5B`** |
| **奶龙萌音播报** | 板端直连 **`VoxCPM2`**（传 `nailong_wakeup.wav` 锚点克隆清晰活泼奶龙萌音）流式播报 + 2.4 寸屏大字展示核心要点 + 同步回推文字气泡到网页 | 服务端调 **`VoxCPM2`**（同一奶龙萌音锚点）合成后实时转 32kbps MP3（~25–45KB）返回前端，经已解锁的 `AudioContext` 清晰播放 + 抽屉同步展示图文要点 |
| **未来 O5 升级** | `minicpm-o5-realtime` 内测白名单开通后，板端支持一键切入 `O5 Harness` 全双工多轮打断式对话 | 保持轻量化 API 形态，兼容所有手机浏览器 |

---

### FR-04 · 物理交互彩蛋（榨干 IMU / 触控 / 补光灯 / 电量计）

- **拍两下机身（`LSM6DSOW` 双击峰值）**：高噪演示现场一拍唤醒奶龙，100% 防漏检。
- **屏幕朝下倒扣（`LSM6DSOW` Z 轴翻转 `acc.z > +7.5 m/s²`）**：物理级一键静音并立即打断当前音频，防止评委讲话时“插嘴社死”。
- **补光灯情绪光效（`B25 / PWM6`）**：表扬暖闪 / 大笑急闪 / 鼓励柔呼吸 / 聆听微亮。
- **电量守护（`cw2015-battery`）**：屏幕常驻电量图标；电量 < 15% 时奶龙语音提醒充电。

---

## 四、实机 `VoxCPM2` 音频合成实测结果（已完成初版试听包！）

已直接在本台松果CAM 上调用个人已绑定的 `VoxCPM2`（48kHz / 16bit / 限免）合成全套 4 类共 **9 条整活试听音频**（自动修复流式 WAV `0xFFFFFFFF` 头部），并实测 `ffmpeg` 转手机端 32kbps / 24kHz Mono MP3 体积：

| 音频文件 | 类别 / 音色设计 | 时长 | 合成 TTFB / 总耗时 | 板端 48kHz WAV | 手机 32kbps MP3 | 压缩比 |
|---|---|---:|---:|---:|---:|---:|
| `praise_kaimen_1` | 猫猫大开门 ·「真棒！」 | 1.92 s | 647 ms / 1.04 s | 180 KB | **7 KB** | 22.7× |
| `praise_kaimen_2` | 猫猫大开门 ·「哇，真棒呀！」 | 3.20 s | 546 ms / 1.09 s | 300 KB | **12 KB** | 23.1× |
| `laugh_nailong_1` | 奶龙 · 滑稽大笑「哈哈答错啦」 | 7.20 s | 494 ms / 1.32 s | 675 KB | **28 KB** | 23.6× |
| `laugh_nailong_2` | 奶龙 · 雷霆狂笑「齁齁齁哈哈」 | 2.56 s | 493 ms / 1.06 s | 240 KB | **10 KB** | 23.0× |
| `mie_jianguo_01` | 灭建国（锚点）· 矿机超时鼓励 | 8.80 s | 513 ms / 1.59 s | 825 KB | **34 KB** | 23.7× |
| `mie_jianguo_02` | 灭建国（克隆）· Yuma 裁剪鼓励 | 8.16 s | 1.91 s / 2.97 s | 765 KB | **32 KB** | 23.7× |
| `mie_jianguo_03` | 灭建国（克隆）· 四本账鼓励 | 7.68 s | 1.80 s / 2.78 s | 720 KB | **30 KB** | 23.7× |
| `nailong_wakeup` | 奶龙萌音（锚点）· 唤醒应答 | 5.76 s | 481 ms / 1.29 s | 540 KB | **22 KB** | 23.6× |
| `nailong_qa_demo` | 奶龙萌音（克隆）· Yuma 答疑示范 | 12.00 s | 1.59 s / 2.99 s | 1,125 KB | **47 KB** | 23.8× |
| **合计（9 条）** | — | — | — | **5.3 MB** | **244 KB** | **~23.5×** |

> 💡 **工程实证结论**：
> 1. 手机端按需懒加载每条 MP3 仅 **7–34 KB**，完全不影响原线上单文件 `79 KB` 首屏秒开！
> 2. 观察到 `laugh_nailong_1`（7.2s）略长，正式接入时可优选短促有力的 `laugh_nailong_2`（2.56s, `rms=5542`）或用 `ffmpeg` 裁剪至 1.8–2.5s，确保不拖慢答题节奏。

---

## 五、松果CAM 1GB RAM + 512MB CMM 纯板端资源预算

已核验板端 Python 3.13.2 (`aarch64`) 官方 PyPI 原生提供 **`sherpa-onnx 2.0.4` ARM64 预编译 Wheel**，可直接 `pip3 install sherpa-onnx`：

| 模块 | 计算单元 | Linux OS RAM | Axera CMM | 备注 |
|---|---|---:|---:|---|
| Linux 系统 + Wi-Fi + SSH | CPU | ~95 MB | 0 MB | 停用闲置 `tailscaled` 可再释放 36 MB |
| Camera 640×480 + 屏显 + `yolov8n_face` + `face_emotion` | ISP + VNPU (`ai_isp=1`) | ~55 MB | **~115 MB** | 实测 `12.96 ms`，5 FPS 仅占极少算力 |
| `sherpa-onnx` KWS (`zipformer-3.3M INT8`) + `webrtcvad` | A53 CPU (`threads=1`) | ~42 MB | 0 MB | 实时常驻，零 NPU 冲突 |
| FastAPI + WSS 客户端 + IMU 轮询 + 音频播放 | A53 CPU | ~45 MB | 0 MB | 实机已验证稳定 |
| **待机守护常驻合计** | — | **~237 MB / 447 MB** | **~115 MB / 512 MB** | ✅ 常驻空闲 RAM > 200 MB |
| **按需唤醒峰值：板端 CPU 轻量离线 ASR** | A53 CPU（录音后短时推理 1–1.5s） | +85 MB（峰值 **~322 MB**） | 0 MB | ✅ 仍在 447 MB 安全红线内（可加 256MB zram 兜底更稳） |

---

## 六、评委手机端深度适配专项架构（Mobile-First Judge Experience）

评委在路演/评审环节大概率通过 **微信扫一扫 / iOS Safari / Android Chrome** 在 375px–430px 竖屏上试玩。本专项逐一击穿移动端的 **5 大现实坑**：

### 6.1 三种访问场景无缝适配策略

| 评委使用场景 | 入口方式 | 音频与情绪来源 | 答疑来源 |
|---|---|---|---|
| **场景 1 · 评委用自己手机独立体验（最常见）** | 直接扫码打开 `https://northpoleforce.top/miner-isle/` | 自动加载同源 CDN 整活 MP3（7–34KB/条）+ 行为情绪推断触发灭建国鼓励 | 点击右下角奶龙球 → 底部抽屉 → 同源 `/miner-isle/api/qa` 实时调用 `MiniCPM5-15B-A2.5B` + `VoxCPM2` MP3 流播报 |
| **场景 2 · 现场路演：评委拿 5G 手机遥控桌上松果CAM（王炸！）** | 扫松果CAM 屏幕上动态生成的专属二维码（`https://northpoleforce.top/miner-isle/?room=pinea01`） | 手机端静音或低音提示，**桌上实体松果CAM 通过同源 WSS 房间同步播 48kHz 大开门/奶龙大笑 + 亮屏 + 补光灯 + 摄像头看脸触发灭建国！** | 评委既可直接对桌上的松果CAM 喊「奶龙奶龙」（走纯板端 ASR），也可在手机抽屉里点快捷问题由松果CAM 回答！ |
| **场景 3 · 完全断网打开本地单文件 `output/Miner-Isle.html`** | 双击本地 HTML | 优雅降级为内置 Web Audio 电子音效（零报错、保住 79KB 单文件离线属性） | 提示「离线单文件模式，连网或连接松果CAM 后启用奶龙 AI 答疑」 |

### 6.2 攻克 iOS Safari / 微信内置浏览器 4 大硬坑

1. **铁律 1 · 同步手势音频预解锁（防 iOS 异步播放无声）**：
   - iOS Safari 与微信 X5/WKWebView 禁止在 `fetch()` 异步回调中首次播放音频。
   - **解法**：编写全局 `SoundEngine.unlock()`，绑定到页面首次 `pointerdown / touchstart` 事件（如点「开启整活音效」或点任意岛屿/选项按钮），在同步栈内立刻创建并 `resume()` 全局唯一 `AudioContext` 并播放 1 帧静音 buffer；之后所有预合成 MP3 及云端 `VoxCPM2` 返回的二进制流全部通过 `audioCtx.decodeAudioData()` 播放，**iOS 微信 / Safari 100% 响亮出声！**
   - 同步提醒 iOS 静音开关状态（若页面检测到用户开启音效但未响，给一句极简轻提示“请确认手机侧边静音键已关闭”）。
2. **铁律 2 · 手机端小屏防遮挡 UI 布局（320px–430px 竖屏验证）**：
   - **顶部栏**：紧凑复用现有 `#sound` 图标升级为「🔊 整活音开/关」，并在旁增加极小硬件状态指示点（🟢 已连松果CAM / ⚪ 独立网页模式），严控 320px 宽度不折行。
   - **悬浮奶龙球**：固定于右下角安全区 `bottom: calc(18px + env(safe-area-inset-bottom)); right: 16px`，尺寸 `52×52px`，不遮挡关卡主操作按钮（底部留出 `padding-bottom` 余量）。
   - **Bottom Sheet 底部抽屉（答疑面板）**：点击奶龙球后从底部滑出（最高占屏 62% 高度，支持下拉/点遮罩关闭），内置：
     - **3 个上下文动态快捷提问胶囊**（评委单手点一下就能听奶龙答疑，**连打字和开麦都不用！** 例如第 3 岛自动显示：`「为啥C占35%薄荷掉分？」`、`「Yuma裁剪通俗讲一下」`、`「这关怎么过？」`）；
     - **语音/文字双输入**：点击麦克风（兼容 `webkitSpeechRecognition` 或 `MediaRecorder` 自动识别 `audio/mp4` for iOS / `audio/webm` for Android）；若微信拒授麦克风权限，无缝切换为输入框 + 快捷胶囊，绝不报错卡壳！
     - **流式字幕 + 重听按钮**：边听奶龙萌音边看 ≤80 字精简高亮要点，哪怕评委在静音场合看文字也完全无障碍。
3. **铁律 3 · 绝不暴露 API Key & 成本安全防刷**：
   - 所有云端 `MiniCPM5-15B-A2.5B` 与 `VoxCPM2` 调用全部收敛到你现有腾讯云服务器 `northpoleforce.top` 的同源轻量 API 代理（`/miner-isle/api/qa`），**静态前端代码 0 密钥**；
   - 对热门快捷问题做 **服务端答案 + MP3 缓存（Key = `stage + questionHash`）**，多个评委点同一快捷问题时 **< 100ms 瞬返且 0 额外 Token 消耗**！
   - 增加单 IP 频控（如 15 次/分钟）与单日总配额保护。
4. **铁律 4 · 不破坏 `build.py` 单文件轻量化基因**：
   - 预合成手机 MP3 存放于独立目录 `assets/sfx/`（通过 Nginx + Cloudflare CDN 缓存，总计仅 244 KB，按需加载），`output/Miner-Isle.html` 依旧保持极速轻量。

---

## 七、分阶段落地执行计划与最终验收状态

- [x] **Step 0 · 真机能力核验与原声/克隆音频包构建**（✅ 已完成：接入用户提供的纯正原声 `大开门真棒` 0.65s / `奶龙大笑` 1.69s，并基于纯正 `灭建国` 原声 2.22s 参考音色经 `VoxCPM2` 克隆 8 条分关卡老父亲反差鼓励 + 1.92s 奶龙短唤醒音；同步压制 11 条 32kbps 手机 MP3，总计 307 KB）
- [x] **Phase 1 · 板端 PineaShow 声光骨架 + 手机/网页联动与云端网关**（✅ 已完成：`hardware/pineashow/` 全 8 模块 + `pineacam.js` + `app.js` 全 6 大判对/判错钩子 + `hardware/server/qa_gateway.py` 同源 API 与 WSS 房间中继）
- [x] **Phase 2 · 板端 VNPU 情绪守护与灭建国全自动联调**（✅ 已完成：5 FPS `yolov8n_face + face_emotion` 双模型 VNPU 级联与游戏连错/停滞融合状态机；无硬件手机端行为沮丧推断同步跑通）
- [x] **Phase 3 · 纯板端离线 KWS（「奶龙奶龙」）+ 板端离线 ASR 答疑闭环 + 四视口验收**（✅ 已完成：`sherpa-onnx 2.0.4` + `sherpa-onnx-core` 零冲突运行 3.3M INT8 KWS 与 14M 流式中文 ASR，四视口 Playwright 回归全绿）

---

## 八、实机全链路验收报告与交付清单（2026-12-13 实测通过）

### 8.1 真机实测硬指标汇总（PineaCAM 1 GiB / MaixCAM2）

| 验收维度 | 实测项 | 真机实测数据 | 结论 |
|---|---|---|---|
| **板端内存与热稳定性** | FastAPI + 2.4" 屏 + 5 FPS VNPU 情绪 + 3.3M KWS + 14M ASR + IMU + B25 全开 | 常驻占用 `231–243 MiB / 447 MiB`，剩余可用 **`186–198 MiB`**，CPU 温度 `39.4–40.4°C`，电量 `100% (4.16V)` | ✅ 远低于 OOM 红线 |
| **纯板端离线唤醒 (KWS)** | `sherpa-onnx-kws-zipformer-wenetspeech-3.3M INT8`（1 核 A53） | 2.56s「奶龙奶龙」耗时 `1118 ms`（**RTF 0.44**）精准命中；3.84s 负样本 `0` 误唤醒 | ✅ 零 NPU 冲突、快于实时 |
| **纯板端离线识别 (ASR)** | `maix.audio.Recorder` 双线程拾音 + `sherpa-onnx-streaming-zipformer-zh-14M INT8`（1 核 A53） | **实机排坑**：发现板端 `arecord -D plughw:0,0 -c 1` 输出奇偶零填充 `[L,0,L,0]` 的 2× 速畸变信号；全面切换 `maix.audio.Recorder(16kHz, vol=75, nice -5)` + 实时流式 ASR 与原生断句后，真麦克风连续对话与提问 4.24s 实时识别、屏幕逐字显示「听到了：…」，配合 `knowledge.py` 关卡纠错 1.7s 返回零错字奶龙解答 | ✅ 真麦克风流式实测跑通 |
| **端侧 VNPU 情绪守护** | `yolov8n_face` + `face_emotion`（5 FPS 持续监测） | `visionReady: true`，真机实时捕获人脸并返回 `facePresent: true / emotion: happy`；手动与融合触发均精准播报 `mie_02_stage1.wav` 并推送 `encourage.fired` | ✅ 实机跑通 |
| **FR-01 声光梗剧场** | `game.praise` / `game.laugh` WebSocket 事件 | 板端 `aplay` 播纯正 `praise_kaimen.wav` (0.65s) 与 `laugh_nailong.wav` (1.69s)，同步切换大开门猫猫 / 奶龙爆笑动画与 `B25` 灯光 | ✅ 实机跑通 |
| **FR-03 奶龙 AI 答疑** | 板端 `MiniCPM5-15B-A2.5B` + `VoxCPM2` 奶龙萌音 | 文本推理 **`1614 ms`**，自动克隆奶龙萌音在板端 1W 扬声器流利播报并回传字幕 | ✅ 实机跑通 |
| **手机端云网关 & WSS 中继** | `hardware/server/qa_gateway.py` (`/miner-isle/api/qa` + `/miner-isle/ws/pinea01`) | 首次实时合成 `5272 ms`（含 `MiniCPM5` + `VoxCPM2`；标准服务器 `ffmpeg` 11.8× 压为 32kbps MP3，精简容器自动降级 16kHz WAV）；热点缓存命中 **`200.9 ms`**；`device ↔ client` 双向 WSS 中继零丢包 | ✅ 实机跑通 |
| **全量自动化前端与手机测试** | `engine.test.js` + `flow.py`（4 视口 × 双产物）+ `pineacam.test.py` | 11/11 引擎单测通过；`1366 / 820 / 390 / 320` 全视口零报错、零横向溢出；11/11 音效 MP3 HTTP 200；手机底部抽屉与 320px 窄屏全绿 | ✅ 100% 通过 |

### 8.2 一键路演操作速查（详见 `hardware/README.md`）

1. **电脑 + 松果CAM 现场联动**：在项目根目录执行 `./hardware/start_pineashow.sh`（无线用 `PINEA_HOST=pineacam-wifi ./hardware/start_pineashow.sh`），页面右上角点 **📷 →「🔌 连本机隧道」**。
2. **现场物理互动**：答对自动放「大开门真棒」、答错自动放「奶龙雷霆大笑」、皱眉/连错触发「灭建国鼓励」、喊 **「奶龙奶龙」** 或 **轻拍机身两下** 问奶龙、**倒扣机身** 物理一键静音。
3. **恢复原厂桌面**：点松果CAM 屏幕右下角「退出」或执行 `ssh pineacam 'systemctl start launcher.service'`。

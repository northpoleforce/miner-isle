# 矿工岛 · Miner Isle

**先用 30 秒极简概念启蒙看懂 Bittensor，悬浮「📖 原典」直读官方指南原文，再在像素群岛与共创工坊亲手拨动规则、验证真学会。**  
一款零依赖离线运行的游戏化 Bittensor Mining 与生态学习指南（**v3.5.2**），参加 **Proof of Intelligence · 深圳站** 赛道二「工具与基础设施」重点推荐方向。

![矿工岛主界面与个性化引导](assets/preview.png)

---

## 在线试玩与参赛交付物

| 交付物 | 入口 | 说明 |
|---|---|---|
| 🌐 **在线试玩地址（HTTPS）** | https://northpoleforce.top/miner-isle/ | 腾讯云新加坡轻量服务器 + Cloudflare CDN 托管（内置「🎬 故事导入」入口；访客演示：`?demo=1`；直达故事导入：`?story=1`；改造赛直达：`?route=78109`） |
| 🎬 **路演情景导入《最后一盏灯》** | [last-light.html](last-light.html) ｜ [离线单文件](output/The-Last-Light.html) | 基于 `tona-lin/the-last-light` 全面重构并统一至矿工岛视觉体系的双语互动情景开场，60 秒体验全城停电与三方协作，无缝衔接路演正片与矿工岛试玩 |
| 📽️ **在线路演演示（含情景序幕）** | https://northpoleforce.top/miner-isle/pitch.html ｜ [本地 PDF](output/pdf/Miner-Isle.pdf) | 默认以互动《最后一盏灯》作为序幕（Slide 00），方向键/按钮无缝切入 6 页完整路演（直达正片：`?slide=1`）；[在线 PDF](https://northpoleforce.top/miner-isle/output/pdf/Miner-Isle.pdf) |
| 🎮 **一键离线便携版** | [output/Miner-Isle.html](output/Miner-Isle.html) | 单文件零依赖 HTML，Chrome / Edge / Safari 断网直接打开 |
| 🧩 **源码入口** | [index.html](index.html) | 完整模块化源码（`engine.js` / `data.js` / `art.js` / `app.js` / `style.css`），无需服务器、钱包、API 密钥或真实资金 |
| 📖 **完整竞赛方案（6 模块标准模板）** | [docs/PROPOSAL.md](docs/PROPOSAL.md) | 严格按主办方 6 大模块模板编写，含 Mermaid 系统闭环图与评审维度映射 |
| ✅ **独立外部复核器** | [verify.py](verify.py) | 纯 Python 标准库脚本，重建 33 组改装并核验 JSON 记录与 UGC 挑战码，自动拒绝篡改成绩 |
| 📚 **十册深度专题文档库** | [docs/](docs/) | 完整公开可读的系统全景、访谈分流、24 概念卡、16 任务卡、游戏增长、奖励合规、交接评估、学员指南、v3 需求及 UI/UX 规范与 **Notion 决策变更及去文字化方案选型库** |
| 📦 **完整交付压缩包** | [output/Miner-Isle-kit.zip](output/Miner-Isle-kit.zip) | 含源码、文档、便携单文件、路演 PDF 与全套测试脚本 |

> 注：GitHub 网页预览不会直接运行 HTML 脚本，请下载仓库或直接下载 [output/Miner-Isle.html](output/Miner-Isle.html) 本地打开，或使用静态页面托管。

---

## 核心特色：为什么这款指南与众不同

1. **Less is More 极简首页 + 概念前置 2 步引导（v3.5.0 升级）**：告别“打开首页即做题”和文字墙。首页单列居中只留核心像素舞台、通俗在前/专业在后的交互气泡、`📖 官方原典 ↗` 悬浮卡按钮与 1 主 2 次入口；引导精简为 30 秒 2 步（**第 1 步先认识 Subnet / Miner / Validator 3 位核心主角 → 第 2 步按 L1/L2/L3 分级每类严格仅限 3 个准确场景**，如 L1 仅保留「📝 阅卷考试 / 🛵 限时外卖 / 🏆 游戏排位」）；全站 24 个概念均采用「图标+通俗白话在前 → 专业术语在后」并附来源卡。协议概念引用 Bittensor 文档，词元计费引用 Chutes 的服务定价示例。
2. **六关核心群岛：同一组矿工，切换五种视角**：
   | 关卡 | 角色视角 | 核心交互 | 掌握的本质能力 |
   |---|---|---|---|
   | 1 · 限时交付 | 矿工 | 在 `500 ms / 800 ms / 300 ms` 三档时限下重跑 | 读懂子网硬约束，破除「越准越好 / 越快越好」单一幻觉 |
   | 2 · 识破背题 | 验证者 | 输入 `1–99` 样例外的整数，核对三台矿工输出 | 留出样本检验泛化，同时保护等价正确写法（`2*x` 与 `x+x`） |
   | 3 · 共识实验 | 共识观察员 | 先预测冠军，再在 `C = 35%` 与 `55%` 之间切换 | 亲眼看到简化 Yuma（$\kappa=0.5$）防少数抬分与多数权益边界 |
   | 4 · 四本账单 | 经济分析师 | 拆分学习星/任务分/Alpha/客户账单，做对手与返工压力测试 | 严守四本账边界，破除「Alpha = TAO」「份额 × 客户款 = 净利」误区 |
   | 5 · 席位与快照 | 节点运维 | ① SN21 保护期 `10,800` vs `10,801` 边界；② NetUID 88 三零分快照排错 | 区分席位保护与收益；区分无请求 / 字段错 / 周期滞后，不盲换显卡 |
   | 6 · 陌生子网 | 独立矿工 | 10,000 组确定性随机合约（含 Synth 风格**误差越低越好**反向题） | 验证真正的知识迁移，要求同时选对矿机与通用决策法则 |
3. **四合一「实战工坊」与社区增长飞轮**：
   - **改造赛（航线 `78109`）**：Slay the Spire 2 卡构筑 + Opus Magnum 帕累托多目标（1 点最低成本 vs 60 ms 最快交付），支持 Wordle 式**不泄底战报复制**。
   - **合作沙盘《失约的字幕》**：25 分钟四轮推演（交付者 / 验证者 / 客户代表），涵盖嘉宾姓名盲点、合法变体误伤防御、单列 Yuma 缺失分母与 `+20 ms` 抖动悬念。
   - **代码工坊**：安全受限算术解释器（支持 `x * 2` 或 `x + x`），一键下载可在本机执行的 15 样本 `miner.py`。
   - **共创挑战（「错题变关卡」UGC 飞轮）**：学员把自己的踩坑经历校验并编码为离线 `MI1-...` 挑战码（带 FNV-1a 校验），发给同伴导入解题复核，实现「新人 → 实践者 → 贡献者 → 导师」可持续增长。
4. **「生态图鉴」与「成长地图」**：内置 Bittensor 四线系统图、24 张分层概念卡（A–E 级含防误解自测）、三大真实子网对照（Chutes / Synth / Affine）、七层奖励与合规说明、六维独立能力档案（严格区分**首次独立通过**与**练习通过**）以及六条不限编程背景的专长路径。

---

## 现场 3 分 30 秒演示路线

0. **情景导入《最后一盏灯》（35 秒）**：打开 `pitch.html`（默认进入互动序幕 `last-light.html`），从 20:00 海湾夜景一键触发「全城停电了！」，快速体验提案者 / 贡献者 / 验证者点亮城市三区与远方矿工岛红白灯塔，点击「进入路演第 1 页：矿工岛」自然破题。
1. **起点访谈与概念启蒙（25 秒）**：打开 `output/Miner-Isle.html?demo=1`，展示 30 秒 2 步概念启蒙、L1/L2/L3 分级场景与「📖 官方原典」悬浮卡。
2. **第 1 关反转（30 秒）**：选「均衡」重跑（`9 ÷ 24 = 37.5%`）；切到 `800 ms` 选「深思」拿到 `40%`；可再切 `300 ms` 看薄荷同时超时。
3. **第 2–3 关双博弈（55 秒）**：在「识破背题」请评委报一个非 `2/4/6` 的整数看薄荷归零；在「共识实验」预测小橘获胜、运行 Yuma 裁剪（薄荷 `44.5% → 24.1%`），再切 `C 占 55%` 看薄荷反超至 `100%`。
4. **第 4–6 关与工坊（55 秒）**：展示第 4 关「四本账单」返工转亏、第 5 关「零分快照排查」、第 6 关「误差越低越好」陌生迁移；打开「实战工坊」载入航线 `78109` 展示 1 点最低成本与 60 ms 最快速度双解、导出 JSON 给 `verify.py` 复算，并展示「共创挑战」生成离线 `MI1-...` 挑战码与「代码工坊」导出 `miner.py`。
5. **收尾（15 秒）**：展示 [六页路演 PDF](output/pdf/Miner-Isle.pdf) 第 6 页——个人免费，诚邀子网团队提供公开规范与脱敏失败日志，以「陌生任务独立迁移率」和「导师省时」验证真实价值。

---

## 完整文档索引（公开可读）

- [完整竞赛方案（Ideathon Proposal）](docs/PROPOSAL.md)
- [01 · Bittensor 系统全景（四线图、四本账、发行权重与三大真实子网）](docs/01-bittensor-overview.md)
- [02 · 入门访谈与个性化分流（问卷原文、诊断题与六类学员培养单）](docs/02-onboarding-personalization.md)
- [03 · 知识地图与课程大纲（24 张概念卡、16 单元与六大专长毕业标准）](docs/03-curriculum-knowledge-map.md)
- [04 · 带教手册与练习库（3 分钟首课逐字稿、16 张任务卡与导师纠错 SOP）](docs/04-facilitator-handbook-exercises.md)
- [05 · 游戏机制与社区增长（七大游戏案例、不泄底裂变、UGC 与《失约的字幕》）](docs/05-game-mechanics-community-growth.md)
- [06 · 学习奖励与真实回报（七层奖励、单班经济模型与深圳合规边界）](docs/06-rewards-economics-compliance.md)
- [07 · 团队交接与参赛口径（AB 平行盲测卷、5 张工作表与路演逐字稿）](docs/07-handoff-evaluation-pitch.md)
- [08 · 学员随身指南（零门槛 A/B/C 三扇门自选试学）](docs/08-learner-pocket-guide.md)
- [09 · 产品需求分析与 UI/UX 交互设计规范（v3：极简首页 + 概念启蒙 + 轻游戏框架重构设计）](docs/09-prd-uiux-redesign.md)
- [10 · 产品关键决策变更记录（ADR）与「去文字化」游戏方案选型（Notion 原生版）](docs/10-notion-design-decision-log.md)
- [11 · 松果CAM（PineaCAM）硬件节目效果与 AI 伴学桌宠 PRD](docs/11-pineacam-show-companion-prd-notion.md)
- [12 · 《最后一盏灯》视觉风格统一与路演情景导入整合设计](docs/12-last-light-roadshow-intro.md)

---

## 本地构建、测试与独立复核

需安装 Python 3.10+ 与 Node.js 18+：

```sh
# 1. 构建零依赖单文件离线版 output/Miner-Isle.html、内容哈希指纹、version.json 与交付包
python3 build.py

# 2. 运行确定性规则单元测试（涵盖 6 关、10,000 组双向合约、Yuma、四本账、访谈分流、UGC 校验与改造赛）
node --test tests/engine.test.js

# 3. 独立复核导出的训练档案（拒绝篡改耗时/成本、重复组合与损坏 UGC 挑战码）
python3 verify.py miner-isle.json

# 4. 可选：使用本机 Chrome 与 Python Playwright 执行四视口（1366/820/390/320px）全流程端到端测试
python3 -m venv .venv
.venv/bin/python -m pip install playwright
.venv/bin/python tests/flow.py output/Miner-Isle.html
```

---

## 协议依据、模拟边界与合规声明

- **教学合约与历史参数**：第 1、2、4、6 关任务参数为教学设定；第 4 关 `18%/41%/41%` 为新子网历史默认示例，各子网在约束内可调（见 [Emission Weights](https://www.bittensor.com/docs/concepts/emission-weights)）。第 5 关借用 [SN21 区块 9,016,260 第三方历史记录](https://github.com/mikyoch/bittensor-subnet-analyses/blob/d2d421d7d9362e4eb9c90f88825691172bf1b57b/subnets/SN21_ADTAO_ANALYSIS.md#L359-L374)的 256 满员与 10,800 块保护期条件，三名候选人与 NetUID 88 快照均为教学虚构（真实细则见 [Immunity Period](https://www.bittensor.com/docs/hyperparameters/immunity-period)）。
- **简化 Yuma 边界**：第 3 关依据 [Yuma 公式](https://guides.learnbittensor.org/learn/yuma-consensus) 与 [共识机制](https://www.bittensor.com/docs/internals/consensus) 计算矿工侧 $\kappa = 0.5$ 裁剪与归一化，未模拟活跃掩码、定点数舍入、债券（bonds）、验证者分红与跨周期状态；真实子网亦存在 Null 结算模式（见 [Epoch Consensus](https://www.bittensor.com/docs/hyperparameters/epoch-consensus)）。
- **版本迁移与真实子网**：翻倍函数借鉴旧 Localnet 概念，但 Bittensor 11 网络接口已变更（见 [Migration](https://www.bittensor.com/docs/migration)）；真实案例对照 [Chutes](https://chutes.ai/pricing)、[Synth](https://github.com/synthdataco/synth-subnet/blob/main/README.md) 与 [Affine](https://affine.io/llms.txt)。
- **深圳场合规与科学诚实**：本作品严格采用离线无资金模拟，不连钱包、不组织挖矿、不兑换代币、不按拉人头计酬（参照 [银发〔2026〕42号](https://www.csrc.gov.cn/csrc/c100028/c7614318/content.shtml)）。学习提升、留存与机构付费均为待试点验证假设，未虚构任何用户数据或商业订单。

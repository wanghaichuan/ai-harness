# Web/UI 测试规范（Playwright 为主 + Computer Use 兜底）

> **适用**：AI 驱动的 Web 测试场景。后端单测/接口测试见 `docs/standards/testing.md`。
> **主策略**：Playwright CLI / `playwright test` 为主力；Playwright 不好测的**步骤/页面**才转 Computer Use。禁止整用例默认走 Computer Use。

---

## 一、混用主策略

```
日常回归主路径：Playwright（test 代码 + CLI 执行）
        │
        ├─ 可定位、可等待、可断言 ──────────→ 一直用 Playwright
        │
        └─ 出现「Playwright 不好测」信号 ──→ 转 Computer Use（仅该步骤/该页面）
                                              │
                                              └─ 能落选择器的，回写成 Playwright 步骤
```

### 角色分工

| 角色 | 工具 | 负责 | 不负责 |
|------|------|------|--------|
| **主力** | Playwright CLI / `playwright test` | 功能回归、CI、可断言路径 | 视觉观感、无 DOM 控件 |
| **兜底** | Computer Use | 短步骤补盲（Canvas、拖拽、截图比对、跨应用） | 整用例替代、进回归集 |

---

## 二、环境准备与安装

### 2.1 两条工具链（先分清）

| 工具 | 包名 / 命令 | 用途 | 何时装 |
|------|-------------|------|--------|
| **Playwright CLI** | `@playwright/cli` → `playwright-cli` | AI 探索式控浏览器、页面快照、token 高效 | **探索起步就装** |
| **Playwright Test** | `playwright` → `npx playwright test` | 代码化用例回归（模型外跑） | 沉淀 `.spec.ts` 时再装进项目 |

两者不是同一条链：`playwright-cli` 面向编码 Agent 做「看与操作」；`playwright test` 跑落盘用例。都符合本文「CLI 是生成/探索入口，不是运行时大脑」纪律。

### 2.2 安装命令（Node.js 20+）

```bash
# 全局装 CLI（探索起步推荐）
npm install -g @playwright/cli@latest
playwright-cli --help

# 浏览器二进制
playwright-cli install

# 给本机编码 Agent 装命令技能（推荐；Claude Code 等）
playwright-cli install --skills
```

说明：

- `playwright-cli install --skills` **不是**装 Playwright 本体，是给 Agent 提供命令上下文；不装则走「无技能模式」，由 Agent 自行 `--help` 发现
- 项目内固定版本：`npm install -D @playwright/cli@latest`，之后用 `npx playwright-cli`
- 沉淀代码化用例时再装测试框架：`npm install -D @playwright/test`

### 2.3 探索式启动示例（登录页）

```bash
playwright-cli open http://192.168.99.173/lowcode/editor/login --headed
playwright-cli screenshot       # 看页面结构
playwright-cli snapshot         # 页面/可访问性快照（命令名以 --help 为准）
# 交互：type / press / click ...
playwright-cli tracing-start    # 需要留证时开 trace
```

**探索期约定**：用 CLI 摸清页面、记录路径与选择器 → 能稳定复现的写成 `.spec.ts` 进回归；探索截图/trace 归 `docs/versions/<版本>/测试/`。探索结论不是回归资产。

---

## 三、转换门槛（什么时候才转 Computer Use）

**满足任一才转**：

1. **无语义 DOM**：Canvas/WebGL 图表、地图、自定义绘图区、视频帧内容
2. **操作学不会**：复杂拖拽、自由画布、多指/触控手势、原生文件对话框
3. **视觉判定**：间距/对齐/样式崩坏、截图 diff 类
4. **超出浏览器**：桌面应用、嵌入式 WebView、跨窗口

**禁止转（容易误用）**：

| 信号 | 正确做法 |
|------|---------|
| 选择器找不到 | 先加 test-id / role，不转 |
| 加载慢 | 调 `waitFor*` / auto-wait，不转 |
| 偶发失败 | 修等待条件，不转 |
| 「电脑操作更快」 | 拒绝——那是 token 焚化炉 |

---

## 四、Token 纪律（混用成败关键）

| 环节 | 做法 | 量级 |
|------|------|------|
| 用例生成 | CLI/codegen 或 MCP 辅助**一次**，落盘 `.spec.ts` | 一次性 5–10k |
| 日常回归 | **`playwright test` 在模型外跑**，不经 Agent 逐步点 | **运行 ≈0** |
| 兜底步骤 | Computer Use 只跑「那一步」，上下文最短（不重跑全用例） | 该步 2–5k |
| 失败分析 | 只喂 trace/局部截图给 AI 分析 | 2–5k/次 |

**对比**：整用例全程 Computer Use ≈ 30k+/次、随复跑线性上涨；混用后回归集主体 token≈0，仅兜底点位偶尔产生开销。

### CLI 用法提醒

日常回归用 **test 代码 + CLI 执行**。不要「Agent 每次用 CLI 逐步点一遍」当回归——后者 token 与 Computer Use 同级。**CLI 是执行/生成入口，不是运行时大脑。**

---

## 五、测试质量底线

1. **通过/失败必须可判定**
   - Playwright：`expect()` 确定性断言
   - Computer Use：视觉结论必须落成断言（如截图阈值）或标「人工确认项」；禁止口头「看起来对」
2. **CI 只收 Playwright**；Computer Use 产出记探索记录，**不进回归门禁**
3. **兜底回写**：Computer Use 发现的可稳定复现路径，回写成 Playwright 步骤，逐渐缩小兜底面

---

## 六、用例规范

| 项 | 约定 |
|----|------|
| 目录 | 【如 `e2e/` 或 `tests/web/`】，按项目补全（探索期可先不建，转代码化时再建） |
| 文件命名 | `{Feature}.spec.ts` |
| 用例命名 | 场景化描述（对齐 `{Target}Test` 精神） |
| 选择器优先级 | role/label → test-id → CSS |
| 测试数据 | 独立账号/数据集，不污染开发数据 |
| 归档 | 用例与报告 → `docs/versions/<版本>/测试/` |

### 推荐工作流

```
生成（codegen/MCP 一次）→ 落盘 .spec.ts → 回归（playwright test，模型外）
→ 失败（trace 喂 AI）→ 修复落盘 → 仅难点步骤用 Computer Use 补盲并回写
```

---

## 七、禁止清单

- 禁止整用例默认走 Computer Use 当回归
- 禁止「Agent 每天 CLI 点一遍」代替自动化用例
- 禁止仅靠视觉判断做通过/失败裁决
- 禁止跳过测试提交代码
- 禁止绑死某一家 MCP/厂商工具（工具可换，策略不变）

---

## 八、场景裁决示例

| 场景 | 裁决 |
|------|------|
| 登录 + 表单提交回归 | **纯 Playwright** |
| 订单流程 + Canvas 图表正确性 | Playwright 主流程 + **Computer Use 只测图表那一步**（截图断言），其余回写 |
| 一次性视觉走查（改版后看间距） | **仅 Computer Use**，产出记入测试记录，不进 CI |
| 选择器难找的弹窗 | **不转**——补 test-id 后仍用 Playwright |

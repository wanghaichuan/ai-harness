---
name: harness-init
description: 把 ai-harness 骨架快速适配到当前项目。当用户说「初始化 harness」「接入骨架」「新项目接入」「harness 启动/适配」，或复制 harness 后需要填模板、补 docs、配护栏时使用。产出：CLAUDE.md/AGENTS.md 项目化、docs 骨架就绪、复用检查清单核对结果。
---

# harness-init — 新项目接入引导

把当前项目里的 harness 模板（`CLAUDE.md`、`AGENTS.md`、`docs/**` 中的【填写】占位）适配成项目实情。

## 总流程

```
① 探测项目 → ② 问人关键决策 → ③ 填根模板 → ④ 补 docs → ⑤ 护栏 → ⑥ 核对清单
```

**红线（全程遵守）**：
- 不执行 `git push`、`kubectl`、`rm -rf` 等危险命令
- 不直接修改环境配置（yml/properties）——只提示，人工改
- 不执行数据库脚本——只编写/检查
- 业务规则、产品边界、模块职责**必须问人**，不猜测
- 拿不准的占位保留【填写】，列入「待人工」

---

## ① 探测项目（只读）

扫描并形成「技术栈画像」（不要写文件）：

| 看什么 | 得到什么 |
|--------|---------|
| `pom.xml` / `build.gradle` / `package.json` | 语言、框架、JDK/运行时、构建工具 |
| 根目录模块划分 | 模块名与大致职责 |
| `.git` / `.svn` | 版本控制类型 |
| 配置文件（bootstrap/application/Nacos） | 环境与配置方式（只读，不改） |
| SQL/迁移目录、`docs/` 已有内容 | DB 类型线索、已有知识 |

输出一段简短画像给用户确认。

## ② 问人关键决策

用提问收集（一次可批量问，不连环轰炸）：

1. 项目名称（英文/中文）
2. 模块职责与「不可做的事」（表格式）
3. 数据库类型；作者名（写入 java-coding 的 `@author` 约定）
4. 是否 Java/Spring——**否则跳过** `java-coding.md` 填充与 `code-style` agent 建议
5. 业务边界：本系统负责/不负责

## ③ 填根模板

### `CLAUDE.md`

填：项目身份、JDK/运行时、核心框架、数据库、版本控制、模块结构表、分层约束。保留全部禁止事项（含「禁止 AI 执行数据库脚本」）。

### `AGENTS.md`

填：分层约定（如 Controller → Service → Mapper）；确认导航链接指向本项目 docs 路径。不改流程铁律（propose→apply→verify→archive）。

## ④ 补 docs 骨架

| 文件 | 动作 |
|------|------|
| `docs/architecture/index.md` | 按画像+答案填身份/技术栈/模块/分层/环境 |
| `docs/architecture/implicit-contracts.md` | **问人**真实坑点；无则保留类型骨架并标「待补」 |
| `docs/product/index.md` | 业务边界/角色/流程问人后填 |
| `docs/database/base/` | 确认目录就位（空则建）；基础 SQL 提示人工放入 |
| `docs/guides/业务词到代码入口索引.md` | 按模块建空表；业务词问人或提示后续补 |
| `docs/standards/java-coding.md` | 仅 Java 项目：`@author` 按约定改；非 Java 标注不适用 |

版本 SQL 约定提示：增量脚本放 `docs/versions/<版本>/开发/`，见 `docs/standards/database.md`。

## ⑤ 护栏与环境（只提示/可选轻改）

1. 忽略清单：`.codegraph/`、`target/`、`logs/`（写入 git/svn ignore **前先告知**）
2. CodeGraph：提示 `npm i -g @colbymchenry/codegraph` → `codegraph init` → `codegraph install`
3. 记忆：建 `MEMORY.md` 索引骨架
4. `.claude/settings` 权限、hooks 写入保护——**只给建议，人工配置**
5. 按需：`code-style` agent、评审 skills 拷入提示（见复用检查清单「按需」）

## ⑥ 核对清单

Read `references/checklist.md`，逐项输出 `✓ / ✗ / 待人工`，最后汇总：

- **已完成**
- **待人工**（业务确认、DB 执行、settings 等）
- **不适用**（非 Java 等）

---

## 输出要求

- 每步变更前说明要改哪个文件的哪部分
- 大段替换模板时用完整文件重写，避免半截【填写】
- 结束时不吹「全部完成」——以核对清单结果为准

## 同步义务

接入流程变更：先改 `docs/guides/复用检查清单.md`，再改本 skill 与 `references/checklist.md`。

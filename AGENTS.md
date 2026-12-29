# AGENTS.md — AI Agent 入口导航（模板）

> **角色：地图，不是百科全书。** 复制本模板后按项目实际路径改链接。
> **跨工具约定**：本文件与 `docs/` 是所有工具通用入口；agent/skill 定义放非隐藏目录 `harness/`（`harness/agents/`、`harness/skills/`）。Claude Code 读 `.claude/` 下由 `node scripts/sync-harness-assets.mjs` 生成的同步副本。

## 进入项目第一步（标准定位顺序）

1. **业务词定位**：`docs/guides/业务词到代码入口索引.md` — 从业务词找 Controller/Service 入口
2. **产品规则**：`docs/product/index.md` — 需求是否越界
3. **隐性约定（必读）**：`docs/architecture/implicit-contracts.md` — 历史坑点、口头约定
4. **规范**：`docs/standards/` — `java-coding.md`（Java 形态）、`database.md`（SQL/ORM）、`testing.md`（测试硬性标准）
5. **AI 协作流程**：`docs/guides/AI开发协作维护指南.md` — 标准定位、开发流程、修改、验证、工作流
6. **技能选用**：`docs/guides/技能使用手册.md` — 编码时该用哪些技能
7. **Java 编码标准**：`docs/standards/java-coding.md` — 写 Java 前必读；疑问 `@code-style`
8. **架构速查**：`docs/architecture/index.md`
9. **版本文档 / 变更工件**：`docs/versions/<版本>/`、`openspec/changes/`（或 `archive/`）

## 编码前置动作（强制）

1. `codegraph status` → 不新鲜则 `codegraph sync`（详见 `docs/guides/codegraph安装与使用.md`）
2. 检查并更新项目记忆（`MEMORY.md` 体系）

未完成不写代码。

## 变更流程（强制执行）

```
propose（提案）  →  apply（实施）  →  verify（对齐校验）  →  archive（归档）
```

**铁律：没有 change 工件，不允许修改代码。** 工件位于 `openspec/changes/<中文change名>/`：`提案.md` + `设计.md` + `任务.md`。

## 代码规范速查

- **分层**：【如 Controller → Service → Mapper】，禁止跨层调用
- **Java 编码标准**：`docs/standards/java-coding.md`（形态/模板/禁止清单；疑问 `@code-style`）
- **数据库规范**：`docs/standards/database.md`
- **测试规范**：`docs/standards/testing.md`；**Web/UI**：`docs/standards/web-testing.md`（Playwright 为主，Computer Use 兜底）

## 评审流程（apply 后、archive 前）

1. 评审摘要（prepare-review）
2. 分层架构检查
3. SQL 风险检查
4. 独立只读评审（reviewer agent）

## 硬护栏

- 不允许直接修改环境配置（yml/properties）
- **数据库脚本由人手动执行，禁止 AI 自行执行**（AI 只编写和检查脚本）
- 不允许执行 `git push`、`kubectl`、`rm -rf` 等危险命令
- 不允许跳过工件流程写代码

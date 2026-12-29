# harness/ — 跨工具共享 Agent/Skills（非隐藏目录）

> 部分 Agent 工具会过滤带点（`.`）的隐藏目录，读不到 `.claude/`。
> 这里是**非隐藏的公共位置**：任何工具都能读到 agents / skills 定义。
> `AGENTS.md` 与 `docs/` 同样是跨工具公共入口。

## 结构

```
harness/
├── agents/
│   └── code-style.md      # Java 编码标准 agent
└── skills/
    ├── harness-init/      # 新项目接入技能
    └── playwright-cli/    # 浏览器自动化技能
```

## 工具怎么读

| 工具 | 读取位置 |
|------|---------|
| 非 Claude Code 工具（读不到点目录） | 直接读 `harness/agents/`、`harness/skills/` |
| Claude Code | 读 `.claude/agents/`、`.claude/skills/`（由脚本从本目录生成的副本） |

## 维护约定

- **只在本目录修改** agents/skills；`.claude/` 是生成副本，不要手改
- 改完运行同步脚本：

```bash
node scripts/sync-harness-assets.mjs          # 同步 harness/ → .claude/
node scripts/sync-harness-assets.mjs --check  # 只检查是否一致（不一致退出码 1）
```

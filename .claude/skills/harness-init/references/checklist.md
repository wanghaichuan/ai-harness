# harness-init 核对清单（映射自复用检查清单）

逐项输出 `✓ / ✗ / 待人工 / 不适用`。与 `docs/guides/复用检查清单.md` 保持一致，变更时两边同步。

## 必做

| # | 项 | 判定依据 | skill 能否代做 |
|---|----|---------|---------------|
| 1 | `CLAUDE.md` 项目身份/模块/禁止事项 | 无【填写】残留；禁止事项完整 | 填写部分可代，业务内容问人 |
| 2 | `AGENTS.md` 导航指向实际 docs | 链接可点、分层已填 | 可代 |
| 3 | `docs/architecture/` 架构总览 + 隐性约定 | 两文件非空模板、坑点真实 | 架构可填，坑点问人 |
| 4 | `docs/product/index.md` 产品规则 | 业务边界清楚 | 问人后填 |
| 5 | `docs/standards/` 数据库/测试规范 | 按项目改完连接/路径 | 可代改占位 |
| 6 | `docs/database/base/` 基础 SQL 归位约定 | 目录存在；约定已知 | 目录可建，SQL 人工 |
| 7 | `docs/standards/java-coding.md`（Java 项目） | @author 约定已定 | 可代 |
| 8 | `docs/guides/业务词到代码入口索引.md` | 至少按模块建表 | 建表可代，词条问人 |
| 9 | `docs/guides/技能使用手册.md` | 架构检查等技能名按栈替换 | 可代 |
| 10 | `openspec/changes/` 就绪、中文命名 | 目录 + README 在 | 可检查 |
| 11 | DB 脚本人手动执行约定 | 已写入 CLAUDE.md | 确认即可 |
| 12 | CodeGraph init + install | 用户本机已装 | 只提示 |
| 13 | `MEMORY.md` 索引 | 文件存在可写 | 建骨架可代 |
| 14 | 护栏 hooks + settings 权限 | 配置存在 | **待人工** |

## 按需

| # | 项 | skill 何时提醒 |
|---|----|---------------|
| 15 | 团队 skills 拷入 `harness/skills/`（再跑 `node scripts/sync-harness-assets.mjs` 生成 `.claude/` 副本） | 用户提到评审四连 |
| 16 | 只读 reviewer agent | 用户提到独立评审 |
| 17 | `code-style` agent | Java 项目 |
| 18 | 忽略清单含 `.codegraph/` `target/` `logs/` | 探测到 git/svn |

## 最后

| # | 项 | 说明 |
|---|----|------|
| 19 | 端到端演练 propose→apply→verify→archive | **待人工**（真实小变更） |
| 20 | 编码前置动作被遵守 | 后续任务中观察 |

## 汇总输出格式

```
## harness-init 核对结果
### 已完成
- ...
### 待人工
- ...
### 不适用
- ...
```

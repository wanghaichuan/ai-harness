# CodeGraph 安装与使用

> **CodeGraph**（`@colbymchenry/codegraph`）是本地代码知识图谱工具：语义索引整个代码库，给 AI 编码代理提供精准上下文（符号查询、调用链、影响面分析）。100% 本地运行，数据存放在项目 `.codegraph/` 目录。
> 项目地址：https://github.com/colbymchenry/codegraph

---

## 一、安装

### 1.1 前置条件

- **Node.js**（随包自带运行时的安装方式可忽略；npm 安装方式需本机有 Node）

### 1.2 npm 安装（推荐）

```bash
npm install -g @colbymchenry/codegraph
```

验证：

```bash
codegraph --version    # 期望输出版本号
codegraph --help
```

### 1.3 升级 / 卸载

```bash
codegraph upgrade              # 升级到最新版
codegraph upgrade <version>    # 升级到指定版本
npm uninstall -g @colbymchenry/codegraph   # npm 方式卸载
codegraph uninstall            # 从各 Agent 移除 MCP 注册
codegraph uninit               # 移除当前项目的 .codegraph/ 索引
```

### 1.4 接入 AI Agent（MCP）

```bash
codegraph install        # 安装 MCP server 到 Agent（Claude Code / Cursor / Codex CLI 等）
```

安装后 Agent 内可直接使用 `codegraph_explore`、`codegraph_node` 等 MCP 工具。

---

## 二、项目初始化（每个代码库一次）

在项目根目录执行：

```bash
codegraph init           # 初始化并构建首版索引
```

- 生成 `.codegraph/` 目录（`codegraph.db` 索引库 + daemon 日志/PID）
- `.codegraph/` **不要提交到版本库**（本地缓存，加入忽略清单）

---

## 三、日常命令

| 命令 | 用途 | 使用频率 |
|------|------|----------|
| `codegraph status` | 查看索引状态与统计（是否过期） | 每次编码前 |
| `codegraph sync` | **增量同步**最近变更（够快，日常首选） | 每次编码前 / 变更后 |
| `codegraph index` | **全量重建**索引（索引损坏或大改后用） | 偶尔 |
| `codegraph query <搜索>` | 按符号名搜索 | 定位代码 |
| `codegraph explore <查询...>` | 一处看相关符号源码 + 调用路径 | 理解模块 |
| `codegraph node <符号>` | 单符号源码 + 调用方/被调方轨迹 | 钻取细节 |
| `codegraph files` | 查看索引中的项目文件结构 | 浏览 |
| `codegraph callers <符号>` | 谁调用了它 | 影响面 |
| `codegraph callees <符号>` | 它调用了谁 | 依赖面 |
| `codegraph impact <符号>` | 改动该符号会影响什么 | 改代码前 |
| `codegraph affected [files...]` | 哪些测试受变更影响 | 回归范围 |
| `codegraph daemon` | 管理后台索引守护进程 | 卡死时停用 |
| `codegraph unlock` | 清理残留锁文件（索引卡住时） | 故障处理 |

### 常用示例

```bash
codegraph sync                          # 开工前刷新索引（强制动作）
codegraph query XxxService              # 找某服务相关符号
codegraph explore "【业务词】"           # 探索某业务域的符号与调用路径
codegraph impact XxxController          # 改 Controller 前看影响
codegraph affected                      # 看本次改动影响哪些测试
```

---

## 四、项目使用约定

1. **编码前强制动作**：`codegraph status` → 不新鲜则 `codegraph sync`（见 `docs/guides/AI开发协作维护指南.md` §六）
2. **变更提交后**：再跑一次 `codegraph sync`，保持索引与代码基线一致
3. **原型/生成文件**：索引可能覆盖设计稿目录下的文件（如 JS 原型），属正常现象；若想排除，可配置忽略规则
4. **排障**：
   - 索引卡住 → `codegraph daemon` 停掉守护进程，或 `codegraph unlock`
   - 索引错乱 → `codegraph index` 全量重建
   - MCP 连接超时 → 检查 `codegraph install` 是否装到当前 Agent

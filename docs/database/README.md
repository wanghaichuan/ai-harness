# docs/database/ — 系统基础 SQL

存放与版本无关的**系统基础 SQL**（建库初始化、基础字典/种子数据）。

```
docs/database/
└── base/              # 基础 SQL（入庫后不可修改）
    └── 【表或业务】_【方言】.sql
```

## 归位约定

| 类型 | 去向 |
|------|------|
| 系统基础/初始化 SQL | `docs/database/base/` |
| 版本增量 SQL | `docs/versions/<版本>/开发/`（与库设计文档同目录） |
| 预研/演练 SQL | `docs/` 下对应预研目录，不进 base |

## 红线

1. `base/` 内 SQL **不可修改**——变更走版本增量脚本
2. **脚本由人手动执行，禁止 AI 自行执行**（AI 只编写和检查）
3. 幂等要求见 `docs/standards/database.md`「SQL 存放与迁移规范」

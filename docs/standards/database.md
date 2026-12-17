# 数据库规范（模板）

> 复制本模板后按项目实际数据库、ORM、连接信息补全。

## 数据库环境

- **类型**：【PostgreSQL / MySQL / ...】
- **连接信息**：【host:port/db】（仅写环境标识，密码不入库）
- **连接池**：【Druid / HikariCP / ... 及版本】
- **ORM**：【MyBatis Plus / MyBatis / JPA / ... 及版本】
- **联表插件**（如有）：【插件名及版本】

## 命名规范

### 表名
- 小写 + 下划线分隔
- 使用【映射注解，如 `@TableName`】映射
- 示例：`sys_user`、`sys_role`、`basic_dictionary`

### 字段名
- 小写 + 下划线分隔
- 实体中使用驼峰映射
- 公共字段继承【公共基类】（create_time、create_by、update_time、update_by）

### Mapper 接口
- 放在【repository/mapper 包路径】下
- 命名：`{Entity}Mapper`
- 示例：`SysUserMapper`、`SysRoleMapper`

### Mapper XML
- 放在 `resources/mapper/` 下
- 命名：`{Entity}Mapper.xml`
- 示例：`SysUserMapper.xml`

## ORM 使用规范

### 推荐做法
- 单表操作使用 ORM 内置方法（`selectById`、`selectList`、`insert`、`updateById` 等）
- 简单联表使用【联表插件/封装】
- 只在复杂查询时使用 XML

### 禁止做法
- XML 中使用 `${}` 拼接参数（SQL 注入风险）—— 必须使用 `#{}`
- `SELECT *` —— 应明确列出所需字段
- 批量操作超过 1000 条不设分批

## 批量操作

```java
// 正确：分批处理
int batchSize = 500;
for (int i = 0; i < list.size(); i += batchSize) {
    List<Entity> batch = list.subList(i, Math.min(i + batchSize, list.size()));
    mapper.insertBatch(batch);
}
```

## 索引策略

- 高频查询字段需建索引
- 外键字段需建索引
- 联合索引字段顺序：区分度高的在前
- 避免在索引列上使用函数

## 事务管理

- `@Transactional` 只在 Service 层使用
- 默认隔离级别即可，如需修改需注释说明原因
- 只读查询使用 `@Transactional(readOnly = true)`

## DB 迁移规范

- 初始化 SQL：【路径，如 `db/migration/vX.Y.Z_init.sql`】（**不可修改**）
- 增量变更：创建新的迁移脚本，包含 DDL 和 DML
- 迁移脚本必须是幂等的（使用 `IF NOT EXISTS` / `IF EXISTS`）
- 迁移脚本需经 SQL 风险审查
- **脚本由人手动执行，禁止 AI 自行执行**

## JSON 字段（如适用）

- 【目标库】JSON/JSONB 字段需要在实体中使用对应 TypeHandler
- JSON 字段查询使用目标库 JSON 操作符（注意方言差异，见 AI开发协作维护指南 注意事项）

## 安全检查清单

- [ ] 无 `${}` 拼接用户输入
- [ ] UPDATE/DELETE 有 WHERE 条件
- [ ] 批量操作有分批机制
- [ ] 联表超过 3 张时考虑拆分
- [ ] 敏感字段有脱敏处理

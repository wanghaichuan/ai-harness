# 测试规范（模板）

> 复制本模板后按项目实际技术栈、测试路径、环境补全。

## 测试策略

### 单元测试
- **覆盖层**：Service 层 + 工具类
- **框架**：【JUnit 5 + Mockito / 其他】
- **数据库**：可以 mock Mapper/DAO 层
- **位置**：【测试代码路径，如 `xxx/src/test/java/`】

### 集成测试
- **覆盖层**：Controller → Service → Mapper 全链路
- **数据库**：使用真实【目标库】（不做 mock），确保 SQL 正确性
- **环境**：指向【测试环境配置，如 test profile / Nacos test】
- **数据策略**：测试后回滚或使用独立测试数据集

## 测试编写规范

### 命名
```
类名：{Target}Test
方法名：test{Method}_{Scenario}
示例：testCreateUser_WhenValidInput_ReturnsSuccess
```

### 结构（Given-When-Then）
```java
@Test
void testCreateUser_WhenValidInput_ReturnsSuccess() {
    // Given - 准备数据
    SysUser user = new SysUser();
    user.setUsername("test");

    // When - 执行被测方法
    ResultDTO result = userService.create(user);

    // Then - 验证结果
    assertNotNull(result);
    assertTrue(result.isSuccess());
}
```

### Mock 原则
- 只 mock 外部依赖（Feign Client、第三方 API）
- 不 mock 本模块的 Mapper（用集成测试覆盖）
- 不在单元测试中 mock `@Transactional` 边界内的内部调用

## 不测试的内容

- Getter/Setter（Lombok 生成）
- 纯配置类
- 纯 DTO/VO
- ORM 自动生成的方法（除非有自定义 SQL）

## 测试要求

### 新功能
- Service 层核心方法必须有单元测试
- 新增 Controller 接口必须有集成测试（至少覆盖正常和异常两种情况）

### Bug 修复
- 修复前先写能复现 Bug 的测试
- 修复后该测试通过

### 变更检查
- 所有测试必须通过后才能进入 verify / 评审
- 禁止跳过测试提交代码

## 测试配置文件

集成测试使用独立的 Spring Profile（按项目调整）：
```yaml
spring:
  profiles: test
  datasource:
    url: jdbc:【数据库类型】://【测试库地址】/【测试库名】
```

确保测试数据库与开发数据库隔离，避免污染开发数据。

## UI/E2E 测试

Web/UI 自动化不在本文范围，见 `docs/standards/web-testing.md`。

- **主策略**：Playwright CLI / `playwright test` 跑功能回归（进 CI）
- **兜底**：仅 Canvas/视觉判定/跨应用等难点步骤用 Computer Use，能回写则回写
- 用例与报告归档：`docs/versions/<版本>/测试/`

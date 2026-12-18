# Java 编码标准（模板）

> **唯一事实源（SSOT）**：Java/Spring 代码编写规范。写/改代码前必读；有疑问 `@code-style` agent。
> 来源：ecm 项目成熟模块（产品碳足迹 PCF、供应链碳管理、碳核算记录）实战沉淀。
> 结构：**Part A 通用规范**（换技术栈前必须遵守）+ **Part B 项目/个人惯例**（按团队约定补全，换人可整体替换）。

---

## Part A 通用 Java/Spring 规范

### A1. 分层职责

| 层 | 职责 | 禁止 |
|----|------|------|
| Controller | 参数绑定、校验触发、ResultDTO 包装、@OperateLog | 业务逻辑、try-catch、直接调 Mapper |
| Service | 业务编排、事务边界、校验调用、持久化编排 | 直接出 HTTP 语义、跨层调 Controller |
| Mapper | 单表/联表持久化 | 业务判断 |
| Calculator / Validator | 纯计算、纯校验 | 碰 DB、开事务 |

**禁止跨层调用**（Controller → Service → Mapper）。

### A2. 返回值统一包装

- 一律 `ResultDTO.success(...)`，**禁止返回裸对象/裸 Page**
- 分页：`ResultDTO<PageDTO<XxxResponseDTO>>`
- 业务失败走异常 + 错误码枚举，**禁止** `ResultDTO.failure` 表达业务失败

```java
// 正确
return ResultDTO.success(service.getById(id));
return ResultDTO.success(service.page(query));
// 错误
return service.getById(id);          // 裸对象
return ResultDTO.failure("不存在");   // 业务失败应抛异常
```

### A3. 固定模板注解组合

#### Controller

顺序：`@Menu`（需菜单挂载时）→ `@RestController` → `@RequestMapping` → `@AllArgsConstructor`；`extends AbstractBaseController`；依赖 `private final`（禁 `@Autowired`）。

写操作方法序：`@OperateLog(operateType = OperateTypeEnum.ADD/EDIT/DELETE)` → HTTP 注解 → `@Valid @RequestBody RequestDTO` → 返回 `ResultDTO<...>`。

CRUD 路由约定：`GET /`、`GET /{id}`、`POST`、`PUT /{id}`、`DELETE /{id}`、`GET /page`、`GET /list`。

#### Service

顺序：`@Slf4j`（需日志时）→ `@Service` → `@RequiredArgsConstructor`；`extends ServiceImpl<XxxMapper, XxxModel>`；**不做接口 + Impl 分离**。

- 写操作加 `@Transactional(rollbackFor = Exception.class)`，读操作不加
- 方法拆分：public CRUD + private `checkParams` / `buildXxx` / `saveChildTables` / `fillXxx`
- 常量区在类头：`/** 注释 */ private static final ...`，魔法数全命名常量

#### Entity / DTO

- 实体：`@Data` + `@TableName("snake_case")` + `@EqualsAndHashCode(callSuper = true)` + `extends BaseModel<T>`；字段显式 `@TableField("snake_case")`
- DTO：`@Data` + `implements Serializable` + `serialVersionUID = 1L`；字段 `@Schema(description = "字段说明（约束）")`
- 时间字段 `@JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "GMT+8")`
- 嵌套：Request 内部类 `XxxDTO`，Response 内部类 `XxxVO`；列表字段加 `@Valid` 级联校验

#### Mapper / XML

- `@Mapper interface XxxMapper extends MPJBaseMapper<XxxModel>`（联表用 MPJ 插件）
- XML 放 `resources/mapper/{Entity}Mapper.xml`
- XML **禁 `SELECT *`**、**禁 `${}` 拼接**（必须 `#{}`）；动态条件 `<if test="x != null and x != ''">`

#### Converter

- `@Component` + `extends AbstractConverter<Model, RequestDTO, ResponseDTO>`
- 固定覆写四方法，体为一行 `copyToModel/copyToDTO/copyToModelList/copyToDtoPage`
- 复杂字段手写 `xxxToVO(List<Entity>)`；null/empty 返回 `Collections.emptyList()`

### A4. 校验两段式

1. **DTO 层**：`@Valid` + `@NotBlank` / `@NotNull` 等（javax.validation）
2. **Service 层**：`CheckUtils.checkNull/checkLength/checkParameterReg`，失败抛 `CheckRuntimeException(XxxEnum.XXX)`

- 精度校验用正则常量对齐 DB 定义（如 NUMERIC(12,4) → `^(0|[1-9]\d{0,7})(\.\d{1,4})?$`）
- Controller/Service **禁止 try-catch 吞异常**，统一交全局异常处理器

### A5. 主子表范式

| 操作 | 写法 |
|------|------|
| add | `buildMainRecord` → insert 主表 → `saveVouchers` → `saveChildTables`（逐子表 `buildXxx` + insert） |
| update | **先删后插**：update 主表 → `deleteVouchers` + `deleteChildTables` → 重存 |
| delete | 凭证 → 子表（按外键 eq 查删）→ 主表逻辑删 |

编排方法统一 private，命名 `saveChildTables` / `deleteChildTables`。

### A6. 测试规范

- JUnit 5 + Mockito；`@ExtendWith(MockitoExtension.class)` + `@DisplayName("中文场景名")`
- **无 `@SpringBootTest`**（保持轻量）；Calculator/Validator 纯 `new` 直测
- Service 测试：`@Mock` Mapper + `@InjectMocks`；静态工具用 `try (MockedStatic<AuthUtils> m = mockStatic(...))`
- 方法名 `testXxx_scenario`；注释写期望算式
- 新功能：Service 核心方法必须有单测；新接口至少正常+异常两例
- Bug 修复：先写复现测试，再修

### A7. 禁止清单

- `Optional`（空值用 `StrUtil.isBlank` / `CollUtil.isEmpty` / 显式 null 判断）
- MapStruct（手写 setter / `copyToModel`）
- `System.out` / `printStackTrace`
- Controller 写业务逻辑或 catch
- try-catch 吞异常
- 英文 Javadoc；空方法注释
- XML `SELECT *` / `${}` 拼接
- 返回裸对象；用 `ResultDTO.failure` 表达业务失败
- `@Autowired` 字段注入（用构造器 `private final`）
- 少用 `@Builder`（仅个别结果 DTO）；禁止硬编码业务类型/魔法数

---

## Part B 项目/个人惯例

> 本 Part 按团队/作者约定补全后使用；换人维护时可整体替换。Part A 尽量保留。

### B1. 文件头与作者

```java
/**
 * 【类中文名】控制器
 * 涉及【级联范围/业务职责】
 *
 * @author 【作者名】
 * @since 【yyyy-MM-dd】
 */
```

- `@author` 填实际作者（如项目约定的登录名/工号）；`@since` 一律 `yyyy-MM-dd`（短横线，不用 `2026/7/6` 斜杠）
- 类头 Javadoc：名称 + 业务职责/级联范围（两行以上）；公有方法写「做什么 + 边界行为 + @param/@return」
- 字段注释写业务含义与格式（如 `格式：yyyy-MM`、`1-草稿 2-开始核算 3-核算完成`）
- 常量注释说明来源（如 `44/12 分子量比`、`对齐 PRD`）

### B2. 命名

| 对象 | 规律 | 示例 |
|------|------|------|
| Controller / DTO / Converter | `Front{业务}Xxx` | `FrontCarbonAccountingRecordController` |
| Service / Calculator / Validator / Enum | 无 Front 前缀 | `CarbonFootprintRecordService` |
| 路由 | **kebab-case 优先** | `/front/ecm/v1/carbon-accounting-record` |
| 错误码枚举 | `{域}Enum implements StatusInterface` | `CarbonAccountingRecordEnum` |

### B3. 错误码（五位码按域分段）

```java
public enum XxxEnum implements StatusInterface {
    /** 记录不存在 */
    RECORD_NOT_FOUND(80001, "记录不存在"),
    /** 输出值格式错误（NUMERIC(12,4)） */
    OUTPUT_VALUE_REG_ERROR(80002, "输出值格式错误");

    private final Integer code;
    private final String desc;
    // getter
}
```

- 每条枚举上方块注释；消息中文祈使/限制描述
- 分段参考：碳核算 800xx、模板 801xx、预警 802xx、配额 803xx、PCF 810xx、供应商 780xx、物料 781xx（新域独占百位段）
- 常量名两种成熟写法：语义码 `RECORD_NOT_FOUND(80001, ...)`；或 `SUPPLIER_78002`（前缀+码）

### B4. Calculator / Validator 独立类

- `@Component`，类 Javadoc 明示「纯计算/纯校验，不碰 DB、不开事务」（便于纯单测）
- 拆出时机：公式 ≥2 处复用 **或** 校验规则 >5 条
- 方法 Javadoc 写公式与边界；步骤注释 `// 1.`；精度常量 `EMISSION_SCALE=4`、`MIDDLE_SCALE=10`
- Validator 唯一入口 `validateBeforeCalculate`，统一 `throw new CheckRuntimeException(XxxEnum.XXX)`

### B5. 步骤注释与工具偏好

- 复杂方法内步骤注释严格编号中文：`// 1. 取当前登录租户ID` → `// 2. 保存主表数据` …
- 工具优先 Hutool：`StrUtil` / `CollUtil` / `IdUtil`
- 金额/精度：`BigDecimal` + 显式 `RoundingMode`
- 多租户：`AuthUtils.getActiveUserInfo(ActiveUserExtra.class).getExtra().getCustId()`；越权校验 `getOwnedRecord(recordId)`

---

## 附：最小骨架

### Controller

```java
/**
 * 示例业务控制器
 * 涉及1个主表的增删改查
 *
 * @author 【作者名】
 * @since 【yyyy-MM-dd】
 */
@Menu(menu = MenuEnum.XXX)
@RestController
@RequestMapping("/front/ecm/v1/example-data")
@AllArgsConstructor
public class FrontExampleDataController extends AbstractBaseController {

    private final ExampleDataService exampleDataService;
    private final FrontExampleDataConverter frontExampleDataConverter;

    /**
     * 分页查询示例数据
     *
     * @param query 查询条件
     * @return 分页结果
     */
    @GetMapping("/page")
    public ResultDTO<PageDTO<FrontExampleDataResponseDTO>> page(
            FrontExampleDataQueryDTO query) {
        return ResultDTO.success(exampleDataService.page(query));
    }

    /**
     * 新增示例数据
     *
     * @param request 新增请求
     * @return 主键ID
     */
    @OperateLog(operateType = OperateTypeEnum.ADD)
    @PostMapping
    public ResultDTO<String> add(
            @Valid @RequestBody FrontExampleDataRequestDTO request) {
        return ResultDTO.success(exampleDataService.add(request));
    }
}
```

### Service

```java
/**
 * 示例业务服务
 *
 * @author 【作者名】
 * @since 【yyyy-MM-dd】
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ExampleDataService extends ServiceImpl<ExampleDataMapper, ExampleDataModel> {

    private final ExampleDataCalculator exampleDataCalculator;

    /** 状态：1-草稿 2-已提交 */
    private static final Integer STATUS_DRAFT = 1;

    /**
     * 新增示例数据
     *
     * @param request 新增请求
     * @return 主键ID
     */
    @Transactional(rollbackFor = Exception.class)
    public String add(FrontExampleDataRequestDTO request) {
        // 1. 参数校验
        checkParams(request);
        // 2. 构建主表实体
        ExampleDataModel model = buildModel(request);
        // 3. 保存主表
        save(model);
        return model.getId();
    }

    private void checkParams(FrontExampleDataRequestDTO request) {
        // 业务级校验，失败抛 CheckRuntimeException
    }
}
```

### Entity / DTO / Mapper / Converter / Enum 骨架

见 A3、B3 对应模板段落；命名与注解组合按上表执行。

---

## 维护约定

1. **修订先改本文档**，再核对 `.claude/agents/code-style.md` 速查（单向：文档 → 速查）
2. 新风格惯例先进本文件 Part B，再进 agent 速查
3. 与 `docs/standards/database.md`、`testing.md` 冲突时：数据库细节以 database.md 为准、测试细节以 testing.md 为准，Java 形态以本文为准

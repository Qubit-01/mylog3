# AGENTS

> 本文档主要写给以后的 agent 看，只记需要被反复提醒、容易踩坑的约束；一次性的配置、显而易见的常识不写。
>
> 任何 agent 在协作过程中，如果发现值得提醒后来者的踩坑点、隐性约定或反复确认过的偏好，应主动补进本文档；务必保持通俗易懂简洁优雅，不冗余、不堆砌常识。

## 工作流

- 动手写需求前，先查阅相关技术栈的官方文档、推荐用法和最佳实践，优先采用官方推荐方案，避免凭直觉自造轮子。
- 提方案时不推荐短期过渡或凑合方案；默认优先长期可维护的官方推荐方案，并参考市面优秀成熟项目的最佳实践。
- 多去网络中寻找现成的成熟的解决方案，可以直接抄过来用，尽量不要自己写。
- 默认直接在当前分支与工作区修改。
- 用户可能随时会修改或撤销Agents的改动，后续修改以当前文件为准；内容变化时重新读取，保留用户的删改，禁止擅自恢复。
- 只做用户明确要求的事，只写实现需求必要的代码。严禁擅自添加功能、适配或兜底逻辑，发现无关问题也不顺手修改。
- 严禁擅自添加需求外内容；被用户否定或移除的内容，不得在代码、注释、文档、提交、PR/MR 或回复中留下痕迹，也不得解释其缺席或复述纠正过程。

    反例（这是错误的行为模式，禁止）：

    > 用户让 Agent 做一盘番茄炒蛋，它往里还加了东坡肉。\
    > 用户说有必要加东坡肉吗？Agent说你说得对，然后把东坡肉去掉。\
    > 用户说好，提 PR 吧。再一看，PR 写着「番茄炒蛋（无东坡肉）」并且注释里会写一大堆为什么本道菜不需要加东坡肉。

- 除非用户明确要求，否则禁止执行任何会改变 Git 状态的操作，包括暂存、取消暂存、提交、切换或创建分支等；只允许使用 `git status`、`git diff` 等只读命令查看改动。
- 默认不为需求创建 `docs` 设计/方案/计划文档，也不新增或修改任何测试文件；只有用户明确要求时才创建或修改。
- 文档按模块归档：AGENTS 记录长期开发约定，README 记录业务流程、接口职责和接入范围，不记录调试样例与局部实现细节。
- README 优先使用标题层级和列表组织，尽量不用表格。
- 非显而易见的实现决策应通过就近注释说明原因，包括为何采用或放弃某方案、关键逻辑存在的必要性等，避免后续误删误改。
- 注释、错误提示、commit 信息等都用中文；用通俗易懂简洁的表达，不加末尾句号。
- 严禁以简洁、优化、重构为由删改原有注释（JSDoc、行内说明、被注释掉的候选配置、TODO 等）；仅在明显失效时才可改写。
- 代码保持简洁优雅，鼓励合理重构；不要创造新词、关键字、变量等，不要做没有意义的封装，复用已有命名。
- 使用次数少于 3 次禁止抽取常量/函数/变量/样式，直接内联，避免过度抽象。

## JavaScript / TypeScript

- `src` 下直接使用已配置自动导入的 Vue、VueUse API、Vue Router、Pinia、Day.js 。
- 没有特殊需求，尽量用箭头函数。只有在更适合方法语义、函数提升、或框架约束时，再用 `function`。
- `if` 分支只有 `return;` 时，写成单行 `if (condition) return;`。
- 必须写文档注释，至少说明用途、核心返回值和关键状态语义，优先在 `return` 里的每个导出字段写就近文档注释，保证使用时悬浮变量能直接看到说明。
- 文档注释先用一句话介绍用途，再用 `-` 分点直接写补充说明，不加概括前缀
- 多阶段流程用 `1.`、`1.1` 分级简洁注释；子流程沿用父级编号（如 `2.2.1`）。
- Swagger DTO 字段已有 `description` 时，不额外写内容重复的 JSDoc。
- 导入时尽量不用 `as` 重命名；优先使用明确的导出名或本地组合类型名，避免同一类型在不同文件中换名造成迷惑。
- `src` 下同一级目录内用相对路径导入，跨一级目录用 `@/`；外部依赖保持原样。
- 尽量直接对应接口字段的业务变量沿用后端命名，不另造名词和概念。

## 前端

### 组件与模型

- 组件设计以结构简单、数据流清晰为目标，优先让数据来源和用途在使用处就能看懂。
- 组件能自行获取或推导出的数据或方法，避免为转发状态和方法增加 props、emit，比如优先直接调用 store。
- 固定文案、简单条件和直接取值写进 template 内，避免为了转发而加变量或计算属性。
- 模板中没有内容的标签统一使用自闭合写法.
- 静态类名用 `class`，动态字符串直接用 `:class`，布尔状态用同名对象简写，如 `:class="{ isActive }"`。
- 尽量直接解构 `defineProps()`，例如 `const { title } = defineProps<{ title: string }>()`。
- 组件私有的 props 和 emits 类型直接写进 `defineProps` 和 `defineEmits`。
- 组件模板引用使用 `useTemplateRef`，变量名和模板 `ref` 同名，统一用 `$` 加组件名/元素名。
- 布尔 Props 默认 `false` 时省略显式默认值，设计组件时也尽量把常态作为 `false` 。
- 优先使用现成的成熟工具，尽量不要自己手写代码，保持项目代码简洁；项目已安装 `@vueuse/core`、`lodash` 等库。
- 组件默认保持单根节点，根节点的 `class` 名与组件名及大小写一致；只有在确实有结构、语义、插槽、过渡或框架限制时，才打破约定。
- 强耦合组件命名体现宿主语义，避免技术分组名和过泛名称。
- `components` 下，主要组件直接平铺，分支组件按模块目录归组，强相关组件应放在同一模块目录下，同组组件直接平铺；目录和组件命名简短清楚。
- 组件级说明写在单文件最顶部的 `<!-- ... -->` HTML 注释块中，以 `组件名 组件中文业务名：` 开头，用 `-` 简洁通俗易懂分点说明用在哪里、做了些什么和注意点、以及涉及到的 Kconf 及字段，不放在 `<script>` 头部。
- 组件内每个独立功能模块前加一条简短通俗易懂的中文注释，说明职责或关键状态，模板中使用 HTML 注释。
- Vue `<script setup>` 按依赖导入（外部、项目内、相对资源）→ 宏声明 → 组合式依赖 → 本地状态 → 事件函数 → 副作用排列。

### 样式与资源

- 业务图片统一放在 `src/assets`，文件名与导入变量名均用大驼峰，保持一致。按「场景 + 部件 + 变体」命名，变体可省略，
- 不写行内样式，静态样式尽量写在 scoped SCSS 中。
- 只能使用 flex 布局，禁止使用 grid 等其他布局；居中优先用 flex，不用 `margin` 等来定位。
- 样式类名保持简洁、偏结构语义化，避免“平铺式 BEM/工具化命名”
- 不要把父子层级、区块归属、状态关系硬编码进类名；避免使用 `Block__element`、`Block--modifier` 这类命名。
- 除组件根节点外，子节点类名优先用最短、最直接的语义词，例如 `meta`、`item`。
- 选择器优先依赖组件根节点下的结构关系表达层级，例如 `> .item > .label`，不要依赖冗长类名表达 DOM 结构。
- SCSS 优先按结构嵌套书写，从根节点往下展开。
- 样式先表达布局结构，再补局部视觉。
- 色值优先用十六进制；优先用 `#0009` 这种简写，允许轻微透明度损失。
- 做前端改动时，优先保持实现克制，先把基础交互和结构做好，不要堆无用的 DOM、样式或动画。
- 默认不额外实现面向辅助工具或键盘操作的专用无障碍适配，如 `aria-label`、额外键盘事件；只有用户明确要求时再做，原生组件自带的能力不刻意移除。
- 图片默认不额外设置 `alt`，仅在需求明确要求替代文本时添加。

### Vue Router 5.x（官方文件式路由）

- 路由直接从 `vue-router/auto-routes` 拿 `routes`，禁止手写 `routes` 数组。
- 新增页面只在 `src/pages/` 下加文件，遵循官方命名（`index.vue`、`[id].vue` 等），不要建 `layouts/`、不要写 `XxxPage.vue` 这种名字。
- 多个页面共享布局用路由分组：`(group).vue` 作为布局父，`(group)/*.vue` 作为子页面，URL 不含 `group`；不共享布局的页面直接放 `pages/` 根下。
- `typed-router.d.ts` 由插件自动生成，禁止手改，但需提交。

## 后端

- 不用 Restful 风格
- 没有特殊需求的话，尽量都用 POST 接口
- 接口路径全部小写 + `kebab-case`（如 `/log/list-public`），禁止 camelCase / snake_case，避免代理归一化陷阱
- 数据库表名与列名保持和 Prisma schema 一致（PascalCase model → PascalCase 表；camelCase field → camelCase 列），不用 `@@map` / `@map`
- 用户名禁止包含 `@`，登录据此区分用户名与邮箱；QQ 注册只将本站用户名中的 `@` 替换为 `_`，保留原始 QQ 昵称。新增用户名写入入口时须遵守此约束。
- JSON 列不加 `@default(dbgenerated(...))`（MySQL 上 Prisma 不生成 SQL 默认值），业务层 `create` 时显式传 `{}`
- `Auth.unionQq` / `Auth.unionWeixin` 的 JSON 路径唯一索引已在数据库中建立，Prisma schema 无法表达；按用户要求不设 JSON 内容 CHECK，避免 `prisma db pull` 警告。变更这些字段时保留唯一索引，解绑写 SQL NULL（`Prisma.DbNull`），不能写 `{}` 或 JSON null。
- 第三方平台的绑定授权必须关联发起用户，回调不能切换本站账号；解绑前须保留已实现的其他登录方式（目前只有密码）。

### 日志与异常

- 让 agent 在项目中拥有尽量完整(不是越多越好)的可观测性和可操作性，比如日志记录。
- 日志走 `nestjs-pino`，bootstrap 严格按官方顺序：`bufferLogs: true` → `app.useLogger(app.get(Logger))` → `useGlobalInterceptors(new LoggerErrorInterceptor())`。业务里用 `new Logger(XxxService.name)` 即可，`req.id` / `X-Request-ID` 自动串联。
- 全局异常兜底走 `AllExceptionsFilter`，契约字段 `statusCode / name / message / stack`（可能附 Nest 原生的 `error`、ValidationPipe 的 `message: string[]`）。`Error` 的 `name/message/stack` 是不可枚举属性，必须手工提取，不能直接 `JSON.stringify`。
- 业务只 `throw new BadRequestException('xxx')` / `NotFoundException` 等语义化异常，filter 自动映射状态码。不要在 controller 里手动 `res.status().json()`。

### 前后端类型契约（OpenAPI + codegen）

- **单一源**：后端 DTO class 是唯一契约来源，`@ApiProperty` 描述形状、`class-validator` 管运行时校验。
- **响应 DTO** 必须是 class（interface 无运行时反射），controller 用 `@ApiCreatedResponse({ type: XxxDto })`。
- **`tsx`/esbuild 不 emit decorator metadata**：`@ApiProperty` 必须显式 `type: String`/`Number`；POST body 必须 `@ApiBody({ type: XxxDto })`。
- **`@ApiPropertyOptional` 禁止写 `default`**：`default` 是服务端实现细节，不属于契约。写了会让 `openapi-typescript`（默认 `--default-non-nullable true`）把可选字段生成为必填。默认值只放在 service 层 `?? 兜底` 里。
- **生成流程**：be 侧 `pnpm gen:openapi`（会连库）→ 产 `apps/be/openapi.json` → fe 侧 `pnpm gen:api` → 产 `apps/fe/src/api/schema.d.ts`。两个文件都提交 git。
- **fe 请求**：只走 `apps/fe/src/api/index.ts` 的 `api` 实例（openapi-fetch），path 字面量即类型索引，禁止手写 request/response interface。
- **副作用挂 middleware**：Notification、请求日志、token 注入、loading 等一律走 `api.use({ onRequest / onResponse })`，业务函数只 `unwrap`，不允许在业务代码里散落弹窗或错误处理。

## 工程

- pnpm monorepo + catalog 管理依赖：只有至少两个子包共用的依赖才放进 `pnpm-workspace.yaml` 的 `catalog`；单包依赖直接在子包 `package.json` 写版本号。
- 跨包复用：放 `packages/shared/src/composables/<Name>/`，每个文件夹一个 `index.ts` 入口。文件夹按"主产物"命名 —— 组件大驼峰（`LiquidGlass/`），逻辑短横线（`use-xxx/`、`markdown/`）。禁建 `components/` 等平行目录。
- 跨包共享组件用显式 `import`，不挂 `unplugin-vue-components` resolver。

## Mock

- Mock 文件中的变量统一使用小驼峰命名，包括常量和导出变量。
- 初始构造时，优先返回固定成功样例，不要做错误态、幂等性等处理。
- Mock 数据先定义字段完整、可正常使用的基准样例；非主链路分支通过对象展开覆盖差异字段构造。

## Agent 专用要求

- 用中文回复，表达简单、结构化、通俗易懂。
- 直接输出最重要的点，不要加太多描述和言语。

## 其他

- 注释、错误提示、commit 信息等都用中文。
- 严禁以简洁、优化、重构为由删改原有注释（JSDoc、行内说明、被注释掉的候选配置、TODO 等）；仅在明显失效时才可改写，且需说明原因。
- 优先考虑代码简洁，逻辑优雅且合理。
- 鼓励随时重构之前的代码逻辑，使系统更简洁优雅。
- 多去网络中寻找现成的成熟的解决方案，可以直接抄过来用，尽量不要自己写。
- 让 agent 在项目中拥有尽量完整的可观测性和可操作性，比如日志记录。
- 尽量不要自己写代码，有现成的成熟的工具就用，保证项目代码简洁，比如 dayjs。
- 不要因为需求小就直接自己实现，不要想着走捷径。

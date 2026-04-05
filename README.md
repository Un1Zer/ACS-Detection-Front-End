# ACS智诊 — 急性冠脉综合征智能诊断系统（前端）

基于 [pure-admin-thin](https://github.com/pure-admin/pure-admin-thin) v6.2.0 骨架构建的 ACS 多模态辅助诊断前端，提供病例管理、多模态数据上传、AI 推理调度、风险报告生成等核心功能。

---

## 项目状态

### 已完成功能

- ✅ 用户认证与登录
- ✅ 病例管理（创建、列表、详情、编辑）
- ✅ 数据上传（文件上传、结构化数据）
- ✅ 推理任务管理（创建、状态轮询、结果查看）
- ✅ 报告生成与查看
- ✅ 系统仪表盘（统计概览、风险分布、趋势图表）
- ✅ 模型列表查看

### 后端对接状态

- ✅ 已迁移至真实后端 API (`https://api.raix2215.top`)
- ✅ Mock 服务已禁用（仅保留动态路由和 token 刷新的 mock）

---

## 技术栈

| 分类      | 技术                       |
| --------- | -------------------------- |
| 框架      | Vue 3.5 + TypeScript       |
| 构建工具  | Vite 6                     |
| UI 组件库 | Element Plus 2.11          |
| 状态管理  | Pinia 3                    |
| 路由      | Vue Router 4               |
| 样式      | Tailwind CSS 4 + Sass      |
| 图表      | ECharts 6                  |
| HTTP      | Axios（含 Token 刷新队列） |
| Mock      | vite-plugin-fake-server    |

---

## 快速开始

### 环境要求

- Node.js ≥ 18
- pnpm ≥ 9

### 安装与启动

```bash
pnpm install
pnpm dev          # 开发服务器：http://localhost:8848
```

### 常用命令

```bash
pnpm build          # 生产构建
pnpm build:staging  # 预发布构建（启用 CDN 和压缩）
pnpm lint           # ESLint + Prettier + Stylelint 全量检查
pnpm typecheck      # TypeScript 类型检查
```

---

## 项目结构

```text
src/
├── api/               # API 层（按业务域拆分）
│   ├── types.ts       # 通用响应信封类型
│   ├── case.ts        # 病例 CRUD
│   ├── data.ts        # 数据/文件上传
│   ├── inference.ts   # 推理任务
│   ├── report.ts      # 报告生成
│   ├── dashboard.ts   # 仪表盘统计
│   ├── model.ts       # 模型信息
│   ├── health.ts      # 服务健康检查
│   └── user.ts        # 认证（已适配 ACS 后端）
├── components/
│   ├── cases/         # 病例相关组件（10 个）
│   ├── dashboard/     # 仪表盘图表组件（4 个）
│   ├── inference/     # 推理结果组件（4 个）
│   ├── reports/       # 报告展示组件（2 个）
│   └── common/        # 通用组件（RiskLevelTag、TaskStatusTag 等）
├── views/
│   ├── dashboard/     # 系统总览
│   ├── cases/         # 病例列表、新建、详情、编辑
│   ├── inference/     # 推理任务列表、结果详情
│   ├── reports/       # 报告列表、报告详情
│   ├── models/        # 模型列表
│   └── system/        # 系统信息
├── store/modules/
│   ├── inference.ts   # 推理轮询状态（全局单例，3s 轮询）
│   ├── case.ts        # 病例分页/过滤状态
│   └── dict.ts        # 枚举选项（下拉框用）
├── utils/
│   ├── enums.ts       # 业务枚举常量
│   ├── formatter.ts   # 展示格式化（标签颜色、中文映射）
│   └── echarts-config.ts  # 图表配置构建器
└── router/modules/    # 路由模块（按业务域拆分，自动注册）
```

---

## 环境变量

| 变量                | 默认值                  | 说明           |
| ------------------- | ----------------------- | -------------- |
| `VITE_PORT`         | `8848`                  | 开发服务器端口 |
| `VITE_API_BASE_URL` | `http://localhost:8000` | 后端 API 地址  |

开发时修改 `.env.development`，生产时修改 `.env.production`。

---

## 后端对接

### 当前配置

- 后端地址：`https://api.raix2215.top`
- 开发环境：通过 Vite 代理转发请求
- 生产环境：直接调用后端 API

### API 代理规则

开发服务器将以下请求代理到后端：

- `/api/v1/**` → `https://api.raix2215.top/api/v1/**`
- `/health` → `https://api.raix2215.top/health`
- `/refresh-token` → `https://api.raix2215.top/refresh-token`

### 响应格式约定

所有接口必须遵循以下信封格式：

```json
{
  "code": 0,
  "message": "success",
  "data": {},
  "request_id": "uuid-v4",
  "timestamp": "2025-01-01T00:00:00Z"
}
```

- `code === 0`：业务成功
- `code !== 0`：业务失败，前端展示 `message` 字段内容
- HTTP 状态码：业务错误统一返回 200，仅网络/鉴权错误返回 4xx/5xx

详细接口契约见 [后端需求清单.md](./后端需求清单.md)。

---

## Mock 开发模式

Mock 服务已基本禁用，仅保留以下端点的 mock（位于 `mock_dis/` 目录）：

- `/get-async-routes` - 动态路由加载（返回空数组，使用静态路由）
- `/refresh-token` - Token 刷新（适配前端格式）

所有业务 API（病例、推理、仪表盘等）均调用真实后端。

**注意**：开发时必须确保后端服务可访问，否则页面功能将不可用。

---

## 核心业务流程

```text
登录
  └─ 系统总览（仪表盘）
       ├─ 病例管理
       │    ├─ 新建病例（填写患者信息 + 就诊信息 + 临床特征）
       │    ├─ 上传数据（ECG 文件 / 结构化检验数据）
       │    └─ 启动 ACS 推理
       │         └─ 推理结果详情（概率仪表盘 + 关键因子 + 多模态子结果）
       │              └─ 生成诊断报告
       └─ 模型管理（查看已部署模型列表）
```

---

## 开发注意事项

### 数据加载

- 使用 `keepAlive` 的页面必须同时实现 `onMounted` 和 `onActivated` 钩子
- `onMounted`：首次加载数据
- `onActivated`：从缓存恢复时重新加载数据

### 错误处理

- 所有 API 调用必须检查 `res.code === 0`
- 使用 `try-catch` 包裹异步操作
- 失败时使用 `ElMessage.error()` 提示用户

### 轮询操作

- 使用 Pinia store 管理轮询状态（如 `inference.ts`）
- 组件卸载时必须清理定时器（`onBeforeUnmount`）
- 路由切换时必须清理定时器（`onBeforeRouteLeave`）

### 表单编辑

- 使用 `reactive()` 的表单数据，子组件更新时使用 `Object.assign()`
- 示例：`@update:model-value="(val) => Object.assign(formData, val)"`

---

## 开发规范

- **图标**：使用 `ri:xxx`（Remix Icons，在线加载）格式，不使用 `ep/xxx`
- **枚举值**：统一从 `src/utils/enums.ts` 引用，禁止在组件内硬编码字符串
- **API 调用**：每次调用后检查 `res.code === 0`，再访问 `res.data`
- **keepAlive 页面**：同时实现 `onMounted` 和 `onActivated` 两个数据加载钩子
- **ECharts 初始化**：使用懒初始化 + `nextTick` 模式（防止 `v-if` 导致的 DOM 时序问题）

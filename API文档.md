# ACS综合诊断系统 API 文档（V1）

> 面向前后端分离、模型接口尚未完全确定、支持后续深度学习模型与规则引擎并行接入的高兼容 API 设计。
> 风格：RESTful + JSON
> 建议前缀：`/api/v1`

---

# 1. 设计原则

1. **高兼容性**
   - 支持结构化数据、半结构化数据、文件路径/文件上传、模型输出扩展字段。
   - 对模型输入字段采用“核心字段 + 扩展字段”的设计，便于后续适配不同数据源。

2. **前后端解耦**
   - 前端主要通过任务状态查询、病例数据查询、推理结果查询、可视化数据接口完成页面展示。
   - 后端负责数据校验、任务调度、模型调用、结果聚合。

3. **便于模型迭代**
   - 模型版本、推理状态、原始输出、融合诊断结论分离存储。
   - 支持多模型并行推理，如：ECG 模型、实验室指标模型、临床结构化模型、影像模型。

4. **适配云部署**
   - 文件上传、异步任务、任务状态轮询、日志与健康检查接口标准化。

---

# 2. 通用规范

## 2.1 基础信息

- Base URL：

```http
https://{domain}/api/v1
```

- 数据格式：

```http
Content-Type: application/json
```

- 文件上传：

```http
Content-Type: multipart/form-data
```

- 鉴权（登录后所有接口必须携带）：

```http
Authorization: Bearer {token}
```

> Token 来自 `POST /auth/login` 的 `data.token` 字段。前端自动在请求头注入，后端对所有 `/api/v1/**` 路径（除 `/auth/login` 外）进行校验。Token 过期时前端会自动调用 `/refresh-token` 续期并重试原请求。

---

## 2.2 通用响应结构

所有接口推荐统一返回以下结构：

```json
{
  "code": 0,
  "message": "success",
  "data": {},
  "request_id": "9d8a3f6a-61c2-4f87-9dc1-7c3c6b5f1234",
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### 字段说明

| 字段       | 类型        | 说明                                          |
| ---------- | ----------- | --------------------------------------------- |
| code       | integer     | 业务状态码，`0` 表示成功，非 `0` 表示业务失败 |
| message    | string      | 响应说明信息                                  |
| data       | object/null | 实际返回数据                                  |
| request_id | string      | 请求唯一标识，用于日志追踪与排错              |
| timestamp  | string      | 服务端响应时间，ISO 8601 格式                 |

---

## 2.3 通用状态码建议

| code | 含义             |
| ---- | ---------------- |
| 0    | 成功             |
| 4001 | 请求参数错误     |
| 4002 | 缺少必要字段     |
| 4003 | 字段格式不合法   |
| 4004 | 资源不存在       |
| 4005 | 文件上传失败     |
| 4006 | 数据解析失败     |
| 4010 | 未认证           |
| 4030 | 无权限           |
| 4090 | 资源冲突         |
| 4220 | 模型输入校验失败 |
| 5000 | 服务器内部错误   |
| 5001 | 模型服务不可用   |
| 5002 | 推理执行失败     |
| 5003 | 结果生成失败     |

---

# 3. 枚举定义

## 3.1 性别 `gender`

| 值      | 说明        |
| ------- | ----------- |
| male    | 男          |
| female  | 女          |
| unknown | 未知/未提供 |

## 3.2 就诊类型 `visit_type`

| 值         | 说明 |
| ---------- | ---- |
| emergency  | 急诊 |
| outpatient | 门诊 |
| inpatient  | 住院 |
| screening  | 筛查 |

## 3.3 ACS 风险分层 `risk_level`

| 值       | 说明          |
| -------- | ------------- |
| low      | 低风险        |
| medium   | 中风险        |
| high     | 高风险        |
| critical | 极高风险/危急 |

## 3.4 任务状态 `task_status`

| 值        | 说明             |
| --------- | ---------------- |
| pending   | 已创建，等待执行 |
| queued    | 排队中           |
| running   | 执行中           |
| success   | 执行成功         |
| failed    | 执行失败         |
| cancelled | 已取消           |

## 3.5 模态类型 `modality`

| 值         | 说明           |
| ---------- | -------------- |
| clinical   | 临床结构化数据 |
| ecg        | 心电图数据     |
| lab        | 实验室检查数据 |
| imaging    | 影像数据       |
| text       | 病历文本       |
| multimodal | 多模态融合     |

---

# 4. 健康检查接口

## 4.1 获取服务健康状态

### 接口

```http
GET /health
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "service": "acs-diagnosis-backend",
    "status": "ok",
    "version": "1.0.0",
    "model_service": "ok",
    "database": "ok",
    "storage": "ok"
  },
  "request_id": "req-001",
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### data 字段说明

| 字段          | 类型   | 说明             |
| ------------- | ------ | ---------------- |
| service       | string | 后端服务名称     |
| status        | string | 当前服务整体状态 |
| version       | string | 后端版本号       |
| model_service | string | 模型服务状态     |
| database      | string | 数据库连接状态   |
| storage       | string | 文件存储状态     |

---

# 5. 用户认证接口（可选）

> 如果中期阶段不做完整权限系统，可先保留接口规范，后续实现。

## 5.1 用户登录

### 接口

```http
POST /auth/login
```

### 请求体

```json
{
  "username": "doctor01",
  "password": "******"
}
```

### 字段说明

| 字段     | 类型   | 必填 | 说明     |
| -------- | ------ | ---- | -------- |
| username | string | 是   | 用户名   |
| password | string | 是   | 登录密码 |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "jwt-token",
    "token_type": "Bearer",
    "expires_in": 7200,
    "user": {
      "user_id": "u_001",
      "username": "doctor01",
      "role": "admin"
    }
  },
  "request_id": "req-002",
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### data 字段说明

| 字段          | 类型    | 说明                      |
| ------------- | ------- | ------------------------- |
| token         | string  | 访问令牌                  |
| token_type    | string  | 令牌类型，通常为 `Bearer` |
| expires_in    | integer | 令牌有效期，单位秒        |
| user          | object  | 当前登录用户信息          |
| user.user_id  | string  | 用户唯一 ID               |
| user.username | string  | 用户名                    |
| user.role     | string  | 用户角色                  |

---

# 6. 患者/病例管理接口

## 6.1 创建病例

### 接口

```http
POST /cases
```

### 请求体

```json
{
  "patient_info": {
    "patient_id": "P20250001",
    "name": "张三",
    "gender": "male",
    "age": 58,
    "phone": "13800000000"
  },
  "visit_info": {
    "visit_id": "V20250001",
    "visit_type": "emergency",
    "admission_time": "2025-01-01T08:30:00Z",
    "chief_complaint": "胸痛2小时"
  },
  "clinical_features": {
    "symptoms": ["chest_pain", "sweating"],
    "vital_signs": {
      "heart_rate": 102,
      "sbp": 145,
      "dbp": 90,
      "spo2": 97
    },
    "history": {
      "hypertension": true,
      "diabetes": false,
      "smoking": true,
      "family_history_cad": true
    }
  },
  "extensions": {
    "source_system": "his",
    "remark": "初诊病例"
  }
}
```

### 请求字段说明

#### 根字段

| 字段              | 类型   | 必填 | 说明                         |
| ----------------- | ------ | ---- | ---------------------------- |
| patient_info      | object | 是   | 患者基础信息                 |
| visit_info        | object | 是   | 就诊信息                     |
| clinical_features | object | 否   | 临床结构化特征               |
| extensions        | object | 否   | 扩展字段，用于兼容未来数据源 |

#### patient_info 字段说明

| 字段       | 类型    | 必填 | 说明                                           |
| ---------- | ------- | ---- | ---------------------------------------------- |
| patient_id | string  | 否   | 患者编号，若上游系统已有则传入，否则后端可生成 |
| name       | string  | 否   | 患者姓名，演示系统可选                         |
| gender     | string  | 否   | 性别，取值见 `gender` 枚举                     |
| age        | integer | 否   | 年龄，单位岁                                   |
| phone      | string  | 否   | 联系电话                                       |

#### visit_info 字段说明

| 字段            | 类型   | 必填 | 说明                               |
| --------------- | ------ | ---- | ---------------------------------- |
| visit_id        | string | 否   | 就诊编号                           |
| visit_type      | string | 否   | 就诊类型，取值见 `visit_type` 枚举 |
| admission_time  | string | 否   | 接诊时间，ISO 8601 格式            |
| chief_complaint | string | 否   | 主诉                               |

#### clinical_features 字段说明

| 字段        | 类型          | 必填 | 说明                             |
| ----------- | ------------- | ---- | -------------------------------- |
| symptoms    | array[string] | 否   | 症状标签列表，如胸痛、呼吸困难等 |
| vital_signs | object        | 否   | 生命体征                         |
| history     | object        | 否   | 既往史/危险因素                  |

#### vital_signs 字段说明

| 字段       | 类型   | 必填 | 说明               |
| ---------- | ------ | ---- | ------------------ |
| heart_rate | number | 否   | 心率，单位 bpm     |
| sbp        | number | 否   | 收缩压，单位 mmHg  |
| dbp        | number | 否   | 舒张压，单位 mmHg  |
| spo2       | number | 否   | 血氧饱和度，单位 % |

#### history 字段说明

| 字段               | 类型    | 必填 | 说明               |
| ------------------ | ------- | ---- | ------------------ |
| hypertension       | boolean | 否   | 是否有高血压病史   |
| diabetes           | boolean | 否   | 是否有糖尿病病史   |
| smoking            | boolean | 否   | 是否吸烟           |
| family_history_cad | boolean | 否   | 是否有冠心病家族史 |

#### extensions 字段说明

| 字段          | 类型   | 必填 | 说明                       |
| ------------- | ------ | ---- | -------------------------- |
| source_system | string | 否   | 数据来源系统               |
| remark        | string | 否   | 备注                       |
| ...           | any    | 否   | 任意扩展字段，后端原样存储 |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "case_id": "case_001",
    "patient_id": "P20250001",
    "visit_id": "V20250001",
    "created_at": "2025-01-01T12:00:00Z"
  },
  "request_id": "req-003",
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### 响应字段说明

| 字段       | 类型   | 说明        |
| ---------- | ------ | ----------- |
| case_id    | string | 病例唯一 ID |
| patient_id | string | 患者编号    |
| visit_id   | string | 就诊编号    |
| created_at | string | 创建时间    |

---

## 6.2 获取病例详情

### 接口

```http
GET /cases/{case_id}
```

### 路径参数说明

| 字段    | 类型   | 必填 | 说明        |
| ------- | ------ | ---- | ----------- |
| case_id | string | 是   | 病例唯一 ID |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "case_id": "case_001",
    "patient_info": {
      "patient_id": "P20250001",
      "name": "张三",
      "gender": "male",
      "age": 58
    },
    "visit_info": {
      "visit_id": "V20250001",
      "visit_type": "emergency",
      "admission_time": "2025-01-01T08:30:00Z",
      "chief_complaint": "胸痛2小时"
    },
    "clinical_features": {},
    "extensions": {},
    "created_at": "2025-01-01T12:00:00Z",
    "updated_at": "2025-01-01T12:00:00Z"
  },
  "request_id": "req-004",
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### 响应字段说明

| 字段              | 类型   | 说明           |
| ----------------- | ------ | -------------- |
| case_id           | string | 病例唯一 ID    |
| patient_info      | object | 患者基础信息   |
| visit_info        | object | 就诊信息       |
| clinical_features | object | 临床结构化特征 |
| extensions        | object | 扩展字段       |
| created_at        | string | 创建时间       |
| updated_at        | string | 更新时间       |

---

## 6.3 更新病例信息

### 接口

```http
PUT /cases/{case_id}
```

### 请求体

```json
{
  "patient_info": {
    "age": 59
  },
  "clinical_features": {
    "symptoms": ["chest_pain", "sweating", "dyspnea"]
  },
  "extensions": {
    "remark": "补充录入"
  }
}
```

### 请求字段说明

| 字段              | 类型   | 必填 | 说明                   |
| ----------------- | ------ | ---- | ---------------------- |
| patient_info      | object | 否   | 需要更新的患者信息字段 |
| clinical_features | object | 否   | 需要更新的临床特征字段 |
| extensions        | object | 否   | 扩展字段更新内容       |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "case_id": "case_001",
    "updated_at": "2025-01-01T13:00:00Z"
  },
  "request_id": "req-005",
  "timestamp": "2025-01-01T13:00:00Z"
}
```

### 响应字段说明

| 字段       | 类型   | 说明        |
| ---------- | ------ | ----------- |
| case_id    | string | 病例唯一 ID |
| updated_at | string | 更新时间    |

---

## 6.4 获取病例列表

### 接口

```http
GET /cases?page=1&page_size=10&keyword=张三
```

### 查询参数说明

| 字段       | 类型    | 必填 | 说明                                   |
| ---------- | ------- | ---- | -------------------------------------- |
| page       | integer | 否   | 页码，默认 1                           |
| page_size  | integer | 否   | 每页数量，默认 10                      |
| keyword    | string  | 否   | 搜索关键词，可匹配患者名、编号、主诉等 |
| risk_level | string  | 否   | 按风险等级筛选                         |
| start_time | string  | 否   | 起始时间                               |
| end_time   | string  | 否   | 结束时间                               |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      {
        "case_id": "case_001",
        "patient_name": "张三",
        "age": 58,
        "gender": "male",
        "chief_complaint": "胸痛2小时",
        "risk_level": "high",
        "created_at": "2025-01-01T12:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "page_size": 10,
      "total": 1
    }
  },
  "request_id": "req-006",
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### data 字段说明

#### items 元素字段说明

| 字段            | 类型    | 说明         |
| --------------- | ------- | ------------ |
| case_id         | string  | 病例唯一 ID  |
| patient_name    | string  | 患者姓名     |
| age             | integer | 年龄         |
| gender          | string  | 性别         |
| chief_complaint | string  | 主诉         |
| risk_level      | string  | 当前风险等级 |
| created_at      | string  | 创建时间     |

#### pagination 字段说明

| 字段      | 类型    | 说明     |
| --------- | ------- | -------- |
| page      | integer | 当前页码 |
| page_size | integer | 每页数量 |
| total     | integer | 总记录数 |

---

## 6.5 删除病例

### 接口

```http
DELETE /cases/{case_id}
```

### 路径参数说明

| 字段    | 类型   | 必填 | 说明        |
| ------- | ------ | ---- | ----------- |
| case_id | string | 是   | 病例唯一 ID |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": null,
  "request_id": "req-del-001",
  "timestamp": "2025-01-01T13:00:00Z"
}
```

---

# 7. 数据上传接口

## 7.1 上传结构化医学数据

### 接口

```http
POST /cases/{case_id}/data
```

### 请求体

```json
{
  "modality": "lab",
  "data_name": "首次心肌酶与肌钙蛋白",
  "data_content": {
    "troponin_i": 0.42,
    "ck_mb": 18.5,
    "myoglobin": 120,
    "sample_time": "2025-01-01T09:00:00Z"
  },
  "extensions": {
    "device": "lab_system_A"
  }
}
```

### 请求字段说明

| 字段         | 类型   | 必填 | 说明                             |
| ------------ | ------ | ---- | -------------------------------- |
| modality     | string | 是   | 数据模态类型，见 `modality` 枚举 |
| data_name    | string | 否   | 数据名称，便于前端展示           |
| data_content | object | 是   | 实际结构化数据内容               |
| extensions   | object | 否   | 扩展字段                         |

### data_content 示例字段说明（lab 示例）

| 字段        | 类型   | 必填 | 说明            |
| ----------- | ------ | ---- | --------------- |
| troponin_i  | number | 否   | 肌钙蛋白 I 数值 |
| ck_mb       | number | 否   | CK-MB 数值      |
| myoglobin   | number | 否   | 肌红蛋白数值    |
| sample_time | string | 否   | 采样时间        |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "data_id": "data_001",
    "case_id": "case_001",
    "modality": "lab",
    "created_at": "2025-01-01T12:10:00Z"
  },
  "request_id": "req-007",
  "timestamp": "2025-01-01T12:10:00Z"
}
```

### 响应字段说明

| 字段       | 类型   | 说明            |
| ---------- | ------ | --------------- |
| data_id    | string | 数据记录唯一 ID |
| case_id    | string | 所属病例 ID     |
| modality   | string | 数据模态类型    |
| created_at | string | 创建时间        |

---

## 7.2 上传文件数据

### 接口

```http
POST /cases/{case_id}/files
```

### 请求类型

```http
multipart/form-data
```

### 表单字段说明

| 字段        | 类型         | 必填 | 说明                              |
| ----------- | ------------ | ---- | --------------------------------- |
| file        | file         | 是   | 上传文件本体                      |
| modality    | string       | 是   | 文件所属模态，如 `ecg`、`imaging` |
| data_name   | string       | 否   | 数据名称                          |
| description | string       | 否   | 文件说明                          |
| sample_time | string       | 否   | 采样/检查时间                     |
| extensions  | string(JSON) | 否   | 扩展字段，JSON 字符串             |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "file_id": "file_001",
    "case_id": "case_001",
    "file_name": "ecg_20250101.png",
    "file_url": "/static/uploads/ecg_20250101.png",
    "modality": "ecg",
    "created_at": "2025-01-01T12:15:00Z"
  },
  "request_id": "req-008",
  "timestamp": "2025-01-01T12:15:00Z"
}
```

### 响应字段说明

| 字段       | 类型   | 说明                 |
| ---------- | ------ | -------------------- |
| file_id    | string | 文件记录唯一 ID      |
| case_id    | string | 所属病例 ID          |
| file_name  | string | 原始或存储后的文件名 |
| file_url   | string | 文件访问地址         |
| modality   | string | 模态类型             |
| created_at | string | 上传时间             |

---

## 7.3 获取病例关联数据列表

### 接口

```http
GET /cases/{case_id}/data
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      {
        "data_id": "data_001",
        "modality": "lab",
        "data_name": "首次心肌酶与肌钙蛋白",
        "created_at": "2025-01-01T12:10:00Z"
      },
      {
        "file_id": "file_001",
        "modality": "ecg",
        "data_name": "首次心电图",
        "file_url": "/static/uploads/ecg_20250101.png",
        "created_at": "2025-01-01T12:15:00Z"
      }
    ]
  },
  "request_id": "req-009",
  "timestamp": "2025-01-01T12:15:00Z"
}
```

### items 元素字段说明

| 字段       | 类型   | 说明                           |
| ---------- | ------ | ------------------------------ |
| data_id    | string | 结构化数据 ID，文件记录可为空  |
| file_id    | string | 文件记录 ID，结构化数据可为空  |
| modality   | string | 模态类型                       |
| data_name  | string | 数据名称                       |
| file_url   | string | 文件访问地址，仅文件类数据存在 |
| created_at | string | 创建时间                       |

---

# 8. 模型推理接口

## 8.1 创建推理任务

> 推荐采用异步任务模式，避免前端长时间阻塞。

### 接口

```http
POST /inference/tasks
```

### 请求体

```json
{
  "case_id": "case_001",
  "task_type": "acs_diagnosis",
  "input": {
    "use_modalities": ["clinical", "lab", "ecg"],
    "clinical_data": {
      "age": 58,
      "gender": "male",
      "symptoms": ["chest_pain", "sweating"]
    },
    "lab_data": {
      "troponin_i": 0.42
    },
    "ecg_data_refs": [
      {
        "file_id": "file_001"
      }
    ]
  },
  "options": {
    "model_version": "latest",
    "return_interpretation": true,
    "return_raw_output": true
  },
  "extensions": {
    "trigger_source": "frontend_manual"
  }
}
```

### 请求字段说明

#### 根字段

| 字段       | 类型   | 必填 | 说明                                                |
| ---------- | ------ | ---- | --------------------------------------------------- |
| case_id    | string | 否   | 病例 ID；若已有病例则建议传入                       |
| task_type  | string | 是   | 任务类型，如 `acs_diagnosis`、`risk_stratification` |
| input      | object | 是   | 推理输入数据                                        |
| options    | object | 否   | 推理选项                                            |
| extensions | object | 否   | 扩展字段                                            |

#### input 字段说明

| 字段              | 类型          | 必填 | 说明                           |
| ----------------- | ------------- | ---- | ------------------------------ |
| use_modalities    | array[string] | 否   | 本次推理使用的模态列表         |
| clinical_data     | object        | 否   | 临床结构化输入                 |
| lab_data          | object        | 否   | 实验室检查输入                 |
| ecg_data_refs     | array[object] | 否   | ECG 文件或数据引用列表         |
| imaging_data_refs | array[object] | 否   | 影像文件或数据引用列表         |
| text_data         | object        | 否   | 病历文本输入                   |
| extra_features    | object        | 否   | 额外特征字段，兼容模型未定情况 |

#### ecg_data_refs / imaging_data_refs 元素字段说明

| 字段     | 类型   | 必填 | 说明                |
| -------- | ------ | ---- | ------------------- |
| file_id  | string | 否   | 已上传文件的 ID     |
| file_url | string | 否   | 文件访问路径        |
| data_id  | string | 否   | 已存储的数据记录 ID |

#### text_data 字段说明

| 字段            | 类型   | 必填 | 说明       |
| --------------- | ------ | ---- | ---------- |
| chief_complaint | string | 否   | 主诉文本   |
| present_history | string | 否   | 现病史文本 |
| past_history    | string | 否   | 既往史文本 |

#### options 字段说明

| 字段                  | 类型    | 必填 | 说明                        |
| --------------------- | ------- | ---- | --------------------------- |
| model_version         | string  | 否   | 指定模型版本，默认 `latest` |
| return_interpretation | boolean | 否   | 是否返回可解释性信息        |
| return_raw_output     | boolean | 否   | 是否返回原始模型输出        |
| timeout_sec           | integer | 否   | 超时时间，单位秒            |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "task_id": "task_001",
    "case_id": "case_001",
    "task_status": "pending",
    "created_at": "2025-01-01T12:20:00Z"
  },
  "request_id": "req-010",
  "timestamp": "2025-01-01T12:20:00Z"
}
```

### 响应字段说明

| 字段        | 类型   | 说明            |
| ----------- | ------ | --------------- |
| task_id     | string | 推理任务唯一 ID |
| case_id     | string | 病例 ID         |
| task_status | string | 任务状态        |
| created_at  | string | 创建时间        |

---

## 8.2 查询推理任务状态

### 接口

```http
GET /inference/tasks/{task_id}
```

### 路径参数说明

| 字段    | 类型   | 必填 | 说明        |
| ------- | ------ | ---- | ----------- |
| task_id | string | 是   | 推理任务 ID |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "task_id": "task_001",
    "case_id": "case_001",
    "task_type": "acs_diagnosis",
    "task_status": "running",
    "progress": 0.6,
    "current_stage": "model_inference",
    "created_at": "2025-01-01T12:20:00Z",
    "updated_at": "2025-01-01T12:21:00Z"
  },
  "request_id": "req-011",
  "timestamp": "2025-01-01T12:21:00Z"
}
```

### 响应字段说明

| 字段          | 类型   | 说明                                                                     |
| ------------- | ------ | ------------------------------------------------------------------------ |
| task_id       | string | 推理任务 ID                                                              |
| case_id       | string | 关联病例 ID                                                              |
| task_type     | string | 任务类型                                                                 |
| task_status   | string | 当前任务状态                                                             |
| progress      | number | 当前进度，**浮点数 0-1**（前端乘以 100 后展示百分比，如 `0.6` 表示 60%） |
| current_stage | string | 当前执行阶段，如数据校验、预处理、模型推理、结果生成                     |
| created_at    | string | 创建时间                                                                 |
| updated_at    | string | 更新时间                                                                 |

---

## 8.3 获取推理结果

### 接口

```http
GET /inference/tasks/{task_id}/result
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "task_id": "task_001",
    "case_id": "case_001",
    "task_status": "success",
    "summary": {
      "prediction": "ACS",
      "probability": 0.91,
      "risk_level": "high",
      "diagnosis_suggestion": "高度怀疑急性冠脉综合征，建议尽快结合心电图、肌钙蛋白动态变化及临床评估进一步处理。"
    },
    "sub_results": [
      {
        "model_name": "clinical_model",
        "model_version": "v1.0.0",
        "modality": "clinical",
        "prediction": "ACS",
        "probability": 0.84,
        "confidence": 0.81
      },
      {
        "model_name": "ecg_model",
        "model_version": "v1.0.0",
        "modality": "ecg",
        "prediction": "STEMI_like",
        "probability": 0.88,
        "confidence": 0.85
      }
    ],
    "interpretation": {
      "key_factors": [
        {
          "feature": "troponin_i",
          "importance": 0.32,
          "description": "肌钙蛋白升高"
        },
        {
          "feature": "chest_pain",
          "importance": 0.21,
          "description": "典型胸痛症状"
        }
      ]
    },
    "raw_output": {
      "logits": [1.2, 3.5],
      "class_map": {
        "0": "non_acs",
        "1": "acs"
      }
    },
    "generated_at": "2025-01-01T12:22:00Z"
  },
  "request_id": "req-012",
  "timestamp": "2025-01-01T12:22:00Z"
}
```

### 响应字段说明

#### 根字段

| 字段           | 类型          | 说明         |
| -------------- | ------------- | ------------ |
| task_id        | string        | 推理任务 ID  |
| case_id        | string        | 关联病例 ID  |
| task_status    | string        | 任务状态     |
| summary        | object        | 汇总诊断结果 |
| sub_results    | array[object] | 各子模型结果 |
| interpretation | object        | 可解释性结果 |
| raw_output     | object        | 原始模型输出 |
| generated_at   | string        | 结果生成时间 |

#### summary 字段说明

| 字段                 | 类型   | 说明                                |
| -------------------- | ------ | ----------------------------------- |
| prediction           | string | 总体预测结果，如 `ACS` 或 `Non-ACS` |
| probability          | number | 预测概率，范围 0-1                  |
| risk_level           | string | 风险等级                            |
| diagnosis_suggestion | string | 诊断建议/临床提示文本               |

#### sub_results 元素字段说明

| 字段          | 类型   | 说明           |
| ------------- | ------ | -------------- |
| model_name    | string | 子模型名称     |
| model_version | string | 子模型版本     |
| modality      | string | 该模型对应模态 |
| prediction    | string | 子模型预测结果 |
| probability   | number | 子模型预测概率 |
| confidence    | number | 置信度         |

#### interpretation 字段说明

| 字段        | 类型          | 说明             |
| ----------- | ------------- | ---------------- |
| key_factors | array[object] | 关键影响因素列表 |

#### key_factors 元素字段说明

| 字段        | 类型   | 说明               |
| ----------- | ------ | ------------------ |
| feature     | string | 特征名称           |
| importance  | number | 重要性分数         |
| description | string | 对该特征的文字解释 |

#### raw_output 字段说明

| 字段      | 类型          | 说明                 |
| --------- | ------------- | -------------------- |
| logits    | array[number] | 模型原始输出值       |
| class_map | object        | 类别索引与类别名映射 |

---

## 8.4 取消推理任务

### 接口

```http
POST /inference/tasks/{task_id}/cancel
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "task_id": "task_001",
    "task_status": "cancelled"
  },
  "request_id": "req-013",
  "timestamp": "2025-01-01T12:23:00Z"
}
```

### 响应字段说明

| 字段        | 类型   | 说明             |
| ----------- | ------ | ---------------- |
| task_id     | string | 推理任务 ID      |
| task_status | string | 更新后的任务状态 |

---

## 8.5 获取推理任务列表

> 用于前端推理任务历史列表页。

### 接口

```http
GET /inference/tasks?page=1&page_size=10
```

### 查询参数说明

| 字段        | 类型    | 必填 | 说明              |
| ----------- | ------- | ---- | ----------------- |
| page        | integer | 否   | 页码，默认 1      |
| page_size   | integer | 否   | 每页数量，默认 10 |
| case_id     | string  | 否   | 按病例筛选        |
| task_status | string  | 否   | 按状态筛选        |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      {
        "task_id": "task_001",
        "case_id": "case_001",
        "task_type": "acs_diagnosis",
        "task_status": "success",
        "progress": 1.0,
        "created_at": "2025-01-01T12:20:00Z",
        "updated_at": "2025-01-01T12:22:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "page_size": 10,
      "total": 1
    }
  },
  "request_id": "req-tl-001",
  "timestamp": "2025-01-01T12:50:00Z"
}
```

### items 元素字段说明

| 字段        | 类型   | 说明           |
| ----------- | ------ | -------------- |
| task_id     | string | 任务唯一 ID    |
| case_id     | string | 关联病例 ID    |
| task_type   | string | 任务类型       |
| task_status | string | 任务状态       |
| progress    | number | 进度，浮点 0-1 |
| created_at  | string | 创建时间       |
| updated_at  | string | 更新时间       |

---

# 9. 诊断报告接口

## 9.1 生成诊断报告

### 接口

```http
POST /reports
```

### 请求体

```json
{
  "case_id": "case_001",
  "task_id": "task_001",
  "report_type": "summary",
  "options": {
    "include_raw_output": false,
    "include_interpretation": true
  }
}
```

### 请求字段说明

| 字段        | 类型   | 必填 | 说明                               |
| ----------- | ------ | ---- | ---------------------------------- |
| case_id     | string | 是   | 病例 ID                            |
| task_id     | string | 是   | 推理任务 ID                        |
| report_type | string | 是   | 报告类型，如 `summary`、`detailed` |
| options     | object | 否   | 报告生成选项                       |

#### options 字段说明

| 字段                   | 类型    | 必填 | 说明                 |
| ---------------------- | ------- | ---- | -------------------- |
| include_raw_output     | boolean | 否   | 是否包含原始输出     |
| include_interpretation | boolean | 否   | 是否包含可解释性结果 |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "report_id": "report_001",
    "case_id": "case_001",
    "task_id": "task_001",
    "report_status": "generated",
    "created_at": "2025-01-01T12:30:00Z"
  },
  "request_id": "req-014",
  "timestamp": "2025-01-01T12:30:00Z"
}
```

### 响应字段说明

| 字段          | 类型   | 说明        |
| ------------- | ------ | ----------- |
| report_id     | string | 报告唯一 ID |
| case_id       | string | 病例 ID     |
| task_id       | string | 推理任务 ID |
| report_status | string | 报告状态    |
| created_at    | string | 生成时间    |

---

## 9.2 获取报告详情

### 接口

```http
GET /reports/{report_id}
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "report_id": "report_001",
    "case_id": "case_001",
    "task_id": "task_001",
    "report_type": "summary",
    "content": {
      "title": "ACS综合诊断报告",
      "summary": "患者当前为高风险ACS，建议立即进一步处置。",
      "risk_level": "high",
      "prediction": "ACS",
      "probability": 0.91,
      "clinical_advice": ["建议复查心肌标志物", "建议结合动态心电图进一步评估"]
    },
    "created_at": "2025-01-01T12:30:00Z"
  },
  "request_id": "req-015",
  "timestamp": "2025-01-01T12:30:00Z"
}
```

### 响应字段说明

| 字段        | 类型   | 说明         |
| ----------- | ------ | ------------ |
| report_id   | string | 报告唯一 ID  |
| case_id     | string | 病例 ID      |
| task_id     | string | 推理任务 ID  |
| report_type | string | 报告类型     |
| content     | object | 报告正文内容 |
| created_at  | string | 创建时间     |

#### content 字段说明

| 字段            | 类型          | 说明         |
| --------------- | ------------- | ------------ |
| title           | string        | 报告标题     |
| summary         | string        | 报告摘要     |
| risk_level      | string        | 风险等级     |
| prediction      | string        | 预测结果     |
| probability     | number        | 预测概率     |
| clinical_advice | array[string] | 临床建议列表 |

---

## 9.3 获取报告列表

### 接口

```http
GET /reports?page=1&page_size=10
```

### 查询参数说明

| 字段      | 类型    | 必填 | 说明              |
| --------- | ------- | ---- | ----------------- |
| page      | integer | 否   | 页码，默认 1      |
| page_size | integer | 否   | 每页数量，默认 10 |
| case_id   | string  | 否   | 按病例筛选        |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      {
        "report_id": "report_001",
        "case_id": "case_001",
        "task_id": "task_001",
        "report_type": "summary",
        "report_status": "generated",
        "patient_name": "张三",
        "created_at": "2025-01-01T12:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "page_size": 10,
      "total": 1
    }
  },
  "request_id": "req-rl-001",
  "timestamp": "2025-01-01T12:50:00Z"
}
```

### items 元素字段说明

| 字段          | 类型   | 说明                     |
| ------------- | ------ | ------------------------ |
| report_id     | string | 报告唯一 ID              |
| case_id       | string | 关联病例 ID              |
| task_id       | string | 关联推理任务 ID          |
| report_type   | string | 报告类型                 |
| report_status | string | 报告状态                 |
| patient_name  | string | 患者姓名（便于列表展示） |
| created_at    | string | 生成时间                 |

---

# 10. 可视化数据接口

## 10.1 获取系统首页统计信息

### 接口

```http
GET /dashboard/overview
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total_cases": 120,
    "today_cases": 8,
    "high_risk_cases": 35,
    "completed_tasks": 110,
    "failed_tasks": 3
  },
  "request_id": "req-016",
  "timestamp": "2025-01-01T12:40:00Z"
}
```

### 字段说明

| 字段            | 类型    | 说明             |
| --------------- | ------- | ---------------- |
| total_cases     | integer | 系统累计病例数   |
| today_cases     | integer | 当日新增病例数   |
| high_risk_cases | integer | 高风险病例数     |
| completed_tasks | integer | 已完成推理任务数 |
| failed_tasks    | integer | 失败任务数       |

---

## 10.2 获取风险分布统计

### 接口

```http
GET /dashboard/risk-distribution
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      { "risk_level": "low", "count": 20 },
      { "risk_level": "medium", "count": 30 },
      { "risk_level": "high", "count": 50 },
      { "risk_level": "critical", "count": 20 }
    ]
  },
  "request_id": "req-017",
  "timestamp": "2025-01-01T12:40:00Z"
}
```

### items 元素字段说明

| 字段       | 类型    | 说明     |
| ---------- | ------- | -------- |
| risk_level | string  | 风险等级 |
| count      | integer | 对应数量 |

---

## 10.3 获取病例时间趋势统计

### 接口

```http
GET /dashboard/case-trend?granularity=day
```

### 查询参数说明

| 字段        | 类型   | 必填 | 说明                                |
| ----------- | ------ | ---- | ----------------------------------- |
| granularity | string | 否   | 时间粒度，如 `day`、`week`、`month` |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      { "time": "2025-01-01", "count": 5 },
      { "time": "2025-01-02", "count": 8 }
    ]
  },
  "request_id": "req-018",
  "timestamp": "2025-01-01T12:40:00Z"
}
```

### items 元素字段说明

| 字段  | 类型    | 说明          |
| ----- | ------- | ------------- |
| time  | string  | 时间点/时间段 |
| count | integer | 病例数        |

---

## 10.4 获取单病例可视化结果

### 接口

```http
GET /cases/{case_id}/visualization
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "risk_gauge": {
      "risk_level": "high",
      "probability": 0.91
    },
    "factor_bar": [
      { "feature": "troponin_i", "importance": 0.32 },
      { "feature": "chest_pain", "importance": 0.21 }
    ],
    "timeline": [
      {
        "time": "2025-01-01T08:30:00Z",
        "event": "admission"
      },
      {
        "time": "2025-01-01T09:00:00Z",
        "event": "lab_sample"
      }
    ]
  },
  "request_id": "req-019",
  "timestamp": "2025-01-01T12:40:00Z"
}
```

### data 字段说明

#### risk_gauge 字段说明

| 字段        | 类型   | 说明     |
| ----------- | ------ | -------- |
| risk_level  | string | 风险等级 |
| probability | number | 风险概率 |

#### factor_bar 元素字段说明

| 字段       | 类型   | 说明       |
| ---------- | ------ | ---------- |
| feature    | string | 特征名     |
| importance | number | 重要性分数 |

#### timeline 元素字段说明

| 字段  | 类型   | 说明     |
| ----- | ------ | -------- |
| time  | string | 时间     |
| event | string | 事件名称 |

---

# 11. 模型管理接口（建议预留）

## 11.1 获取模型列表

### 接口

```http
GET /models
```

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      {
        "model_name": "clinical_model",
        "model_version": "v1.0.0",
        "modality": "clinical",
        "status": "active"
      },
      {
        "model_name": "ecg_model",
        "model_version": "v1.0.0",
        "modality": "ecg",
        "status": "active"
      }
    ]
  },
  "request_id": "req-020",
  "timestamp": "2025-01-01T12:50:00Z"
}
```

### items 元素字段说明

| 字段          | 类型   | 说明     |
| ------------- | ------ | -------- |
| model_name    | string | 模型名称 |
| model_version | string | 模型版本 |
| modality      | string | 模态类型 |
| status        | string | 模型状态 |

---

## 11.2 获取模型详情

### 接口

```http
GET /models/{model_name}/{model_version}
```

### 路径参数说明

| 字段          | 类型   | 必填 | 说明     |
| ------------- | ------ | ---- | -------- |
| model_name    | string | 是   | 模型名称 |
| model_version | string | 是   | 模型版本 |

### 响应示例

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "model_name": "clinical_model",
    "model_version": "v1.0.0",
    "modality": "clinical",
    "input_schema": {
      "age": "integer",
      "gender": "string",
      "symptoms": "array[string]"
    },
    "output_schema": {
      "prediction": "string",
      "probability": "number"
    },
    "description": "基于临床结构化数据的ACS辅助诊断模型"
  },
  "request_id": "req-021",
  "timestamp": "2025-01-01T12:50:00Z"
}
```

### 字段说明

| 字段          | 类型   | 说明             |
| ------------- | ------ | ---------------- |
| model_name    | string | 模型名称         |
| model_version | string | 模型版本         |
| modality      | string | 模态类型         |
| input_schema  | object | 模型输入字段定义 |
| output_schema | object | 模型输出字段定义 |
| description   | string | 模型说明         |

---

---

# 12. 错误响应示例

## 12.1 参数错误

```json
{
  "code": 4001,
  "message": "invalid request parameters",
  "data": {
    "errors": [
      {
        "field": "input.clinical_data.age",
        "reason": "must be greater than or equal to 0"
      }
    ]
  },
  "request_id": "req-022",
  "timestamp": "2025-01-01T12:55:00Z"
}
```

### 错误字段说明

| 字段          | 类型          | 说明         |
| ------------- | ------------- | ------------ |
| errors        | array[object] | 详细错误列表 |
| errors.field  | string        | 出错字段路径 |
| errors.reason | string        | 出错原因     |

---

## 12.2 推理失败

```json
{
  "code": 5002,
  "message": "model inference failed",
  "data": {
    "task_id": "task_001",
    "reason": "ecg model service timeout"
  },
  "request_id": "req-023",
  "timestamp": "2025-01-01T12:56:00Z"
}
```

### 字段说明

| 字段    | 类型   | 说明        |
| ------- | ------ | ----------- |
| task_id | string | 失败任务 ID |
| reason  | string | 失败原因    |

---

# 13. 推荐前端对接最小接口集

> 中期评审阶段建议优先对接以下接口：

1. `POST /cases` 创建病例
2. `GET /cases` 获取病例列表
3. `GET /cases/{case_id}` 获取病例详情
4. `POST /cases/{case_id}/files` 上传 ECG/影像文件
5. `POST /cases/{case_id}/data` 上传结构化指标
6. `POST /inference/tasks` 创建推理任务
7. `GET /inference/tasks/{task_id}` 查询任务状态
8. `GET /inference/tasks/{task_id}/result` 获取推理结果
9. `GET /cases/{case_id}/visualization` 获取可视化结果
10. `GET /dashboard/overview` 首页统计
11. `GET /dashboard/risk-distribution` 风险分布图
12. `GET /dashboard/case-trend` 趋势统计图

---

# 14. 推荐数据兼容策略

## 14.1 核心必保字段

建议无论模型最终如何变化，至少保留：

- `case_id`
- `patient_info.gender`
- `patient_info.age`
- `visit_info.chief_complaint`
- `clinical_features.symptoms`
- `modality`
- `task_id`
- `summary.prediction`
- `summary.probability`
- `summary.risk_level`

## 14.2 扩展字段统一放入 `extensions` / `extra_features`

当模型组字段尚未最终确定时：

- 前端固定对接标准字段
- 新增试验性字段全部放到：
  - `extensions`
  - `input.extra_features`
  - `data_content`
  - `raw_output`

这样可以避免频繁改动前端页面与核心 API。

---

# 15. OpenAPI 风格接口清单总览

```http
GET    /api/v1/health
POST   /api/v1/auth/login

POST   /api/v1/cases
GET    /api/v1/cases
GET    /api/v1/cases/{case_id}
PUT    /api/v1/cases/{case_id}
DELETE /api/v1/cases/{case_id}

POST   /api/v1/cases/{case_id}/data
GET    /api/v1/cases/{case_id}/data
POST   /api/v1/cases/{case_id}/files

POST   /api/v1/inference/tasks
GET    /api/v1/inference/tasks
GET    /api/v1/inference/tasks/{task_id}
GET    /api/v1/inference/tasks/{task_id}/result
POST   /api/v1/inference/tasks/{task_id}/cancel

POST   /api/v1/reports
GET    /api/v1/reports
GET    /api/v1/reports/{report_id}

GET    /api/v1/dashboard/overview
GET    /api/v1/dashboard/risk-distribution
GET    /api/v1/dashboard/case-trend
GET    /api/v1/cases/{case_id}/visualization

GET    /api/v1/models
GET    /api/v1/models/{model_name}/{model_version}
```

---

# 16. 命名规范建议

- ID 字段统一使用：
  - `case_id`
  - `patient_id`
  - `visit_id`
  - `data_id`
  - `file_id`
  - `task_id`
  - `report_id`

- 时间字段统一使用 ISO 8601：
  - `2025-01-01T12:00:00Z`

- 布尔值统一使用：
  - `true / false`

- 概率/分数统一范围：
  - `0 ~ 1`

---

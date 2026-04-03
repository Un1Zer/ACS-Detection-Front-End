// ACS 后端接口 Mock 数据
// 使用 vite-plugin-fake-server 拦截，无需真实后端即可开发调试
import { defineFakeRoute } from "vite-plugin-fake-server/client";

// 生成随机 ID
const uid = () => Math.random().toString(36).slice(2, 10).toUpperCase();

// vite-plugin-fake-server 的 query/params 值类型为 string | string[]
// 该辅助函数统一转为 string，避免 parseInt / 字符串比较时的类型错误
const str = (v: string | string[] | undefined): string =>
  Array.isArray(v) ? (v[0] ?? "") : (v ?? "");

// 模拟病例列表数据
const mockCases = [
  {
    case_id: "CASE001",
    patient_name: "张三",
    age: 62,
    gender: "male",
    chief_complaint: "胸痛3小时，伴大汗",
    risk_level: "high",
    created_at: "2026-04-01T08:30:00"
  },
  {
    case_id: "CASE002",
    patient_name: "李四",
    age: 55,
    gender: "female",
    chief_complaint: "心悸、气短1天",
    risk_level: "medium",
    created_at: "2026-04-01T10:00:00"
  },
  {
    case_id: "CASE003",
    patient_name: "王五",
    age: 70,
    gender: "male",
    chief_complaint: "突发胸闷，放射至左臂",
    risk_level: "critical",
    created_at: "2026-04-01T12:15:00"
  },
  {
    case_id: "CASE004",
    patient_name: "赵六",
    age: 45,
    gender: "female",
    chief_complaint: "劳累后胸痛，休息后缓解",
    risk_level: "low",
    created_at: "2026-04-02T09:00:00"
  },
  {
    case_id: "CASE005",
    patient_name: "陈七",
    age: 58,
    gender: "male",
    chief_complaint: "持续性胸骨后压榨感4小时",
    risk_level: "high",
    created_at: "2026-04-02T14:20:00"
  }
];

export default defineFakeRoute([
  // ── 认证 ──────────────────────────────────────────────
  {
    url: "/api/v1/auth/login",
    method: "post",
    response: ({ body }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        token: "mock-jwt-token-" + uid(),
        token_type: "Bearer",
        expires_in: 86400,
        user: {
          username: body.username ?? "admin",
          nickname: body.username === "admin" ? "管理员" : body.username,
          role: "admin",
          avatar: "",
          permissions: ["*:*:*"]
        }
      }
    })
  },

  // ── 健康检查 ──────────────────────────────────────────
  {
    url: "/api/v1/health",
    method: "get",
    response: () => ({
      code: 0,
      message: "ok",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        service: "ACS Detection Service",
        status: "ok",
        version: "1.0.0",
        model_service: "ok",
        database: "ok",
        storage: "ok"
      }
    })
  },

  // ── 仪表盘 ──────────────────────────────────────────
  {
    url: "/api/v1/dashboard/overview",
    method: "get",
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        total_cases: 128,
        today_cases: 5,
        high_risk_cases: 23,
        completed_tasks: 115,
        failed_tasks: 3
      }
    })
  },
  {
    url: "/api/v1/dashboard/risk-distribution",
    method: "get",
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        items: [
          { risk_level: "low", count: 42 },
          { risk_level: "medium", count: 38 },
          { risk_level: "high", count: 35 },
          { risk_level: "critical", count: 13 }
        ]
      }
    })
  },
  {
    url: "/api/v1/dashboard/case-trend",
    method: "get",
    response: ({ query }) => {
      const granularity = str(query.granularity) || "day";
      const items =
        granularity === "day"
          ? [
              { time: "03-27", count: 4 },
              { time: "03-28", count: 7 },
              { time: "03-29", count: 5 },
              { time: "03-30", count: 9 },
              { time: "03-31", count: 6 },
              { time: "04-01", count: 8 },
              { time: "04-02", count: 5 }
            ]
          : granularity === "week"
            ? [
                { time: "第11周", count: 28 },
                { time: "第12周", count: 32 },
                { time: "第13周", count: 25 }
              ]
            : [
                { time: "1月", count: 88 },
                { time: "2月", count: 76 },
                { time: "3月", count: 105 }
              ];
      return {
        code: 0,
        message: "success",
        request_id: uid(),
        timestamp: new Date().toISOString(),
        data: { items }
      };
    }
  },

  // ── 病例管理 ──────────────────────────────────────────
  {
    url: "/api/v1/cases",
    method: "get",
    response: ({ query }) => {
      // 用 str() 将 string | string[] 转为 string 再传给 parseInt
      const page = parseInt(str(query.page) || "1", 10);
      const page_size = parseInt(str(query.page_size) || "10", 10);
      let filtered = [...mockCases];
      const keyword = str(query.keyword);
      if (keyword) {
        const kw = keyword.toLowerCase();
        filtered = filtered.filter(
          c =>
            (c.patient_name ?? "").toLowerCase().includes(kw) ||
            (c.chief_complaint ?? "").toLowerCase().includes(kw)
        );
      }
      const riskLevel = str(query.risk_level);
      if (riskLevel) {
        filtered = filtered.filter(c => c.risk_level === riskLevel);
      }
      const start = (page - 1) * page_size;
      return {
        code: 0,
        message: "success",
        request_id: uid(),
        timestamp: new Date().toISOString(),
        data: {
          items: filtered.slice(start, start + page_size),
          pagination: { page, page_size, total: filtered.length }
        }
      };
    }
  },
  {
    url: "/api/v1/cases",
    method: "post",
    // body 未使用，直接省略解构
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        case_id: "CASE" + uid(),
        patient_id: "PAT" + uid(),
        visit_id: "VIS" + uid(),
        created_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/cases/:case_id",
    method: "get",
    response: ({ params }) => {
      // str() 将 string | string[] 统一转为 string 再做比较
      const caseId = str(params.case_id);
      const found = mockCases.find(c => c.case_id === caseId);
      return {
        code: 0,
        message: "success",
        request_id: uid(),
        timestamp: new Date().toISOString(),
        data: {
          case_id: caseId,
          patient_info: {
            name: found?.patient_name ?? "未知患者",
            gender: found?.gender ?? "unknown",
            age: found?.age ?? 50,
            phone: "138****8888"
          },
          visit_info: {
            visit_type: "emergency",
            admission_time: found?.created_at ?? new Date().toISOString(),
            chief_complaint: found?.chief_complaint ?? "胸痛"
          },
          clinical_features: {
            symptoms: ["胸痛", "大汗", "恶心"],
            vital_signs: { heart_rate: 95, sbp: 145, dbp: 90, spo2: 96 },
            history: {
              hypertension: true,
              diabetes: false,
              smoking: true,
              family_history_cad: false
            }
          },
          extensions: {},
          created_at: found?.created_at ?? new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      };
    }
  },
  {
    url: "/api/v1/cases/:case_id",
    method: "put",
    response: ({ params }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        case_id: str(params.case_id),
        updated_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/cases/:case_id/data",
    method: "get",
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        items: [
          {
            data_id: "DATA001",
            modality: "lab",
            data_name: "入院血常规",
            created_at: new Date().toISOString()
          },
          {
            file_id: "FILE001",
            modality: "ecg",
            data_name: "12导联心电图",
            file_url: null,
            created_at: new Date().toISOString()
          }
        ]
      }
    })
  },
  {
    url: "/api/v1/cases/:case_id/data",
    method: "post",
    response: ({ params }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        data_id: "DATA" + uid(),
        case_id: str(params.case_id),
        modality: "lab",
        created_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/cases/:case_id/files",
    method: "post",
    response: ({ params }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        file_id: "FILE" + uid(),
        case_id: str(params.case_id),
        file_name: "upload.dat",
        file_url: null,
        modality: "ecg",
        created_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/cases/:case_id/visualization",
    method: "get",
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        risk_gauge: null,
        factor_bar: [],
        timeline: []
      }
    })
  },

  // ── 推理任务 ──────────────────────────────────────────
  {
    url: "/api/v1/inference/tasks",
    method: "post",
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        task_id: "TASK" + uid(),
        case_id: "CASE001",
        task_status: "pending",
        created_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/inference/tasks/:task_id",
    method: "get",
    response: ({ params }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        task_id: str(params.task_id),
        case_id: "CASE001",
        task_type: "acs_diagnosis",
        task_status: "success",
        progress: 1.0,
        current_stage: "completed",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/inference/tasks/:task_id/result",
    method: "get",
    response: ({ params }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        task_id: str(params.task_id),
        case_id: "CASE001",
        task_status: "success",
        summary: {
          prediction: "ACS",
          probability: 0.87,
          risk_level: "high",
          diagnosis_suggestion:
            "高度疑似急性冠脉综合征，建议立即行急诊冠脉造影，同时给予抗血小板、抗凝及扩冠治疗。"
        },
        sub_results: [
          {
            model_name: "clinical_model",
            model_version: "v1.0.0",
            modality: "clinical",
            prediction: "ACS",
            probability: 0.84,
            confidence: 0.81
          },
          {
            model_name: "ecg_model",
            model_version: "v2.1.0",
            modality: "ecg",
            prediction: "ACS",
            probability: 0.91,
            confidence: 0.88
          },
          {
            model_name: "lab_model",
            model_version: "v1.2.0",
            modality: "lab",
            prediction: "ACS",
            probability: 0.79,
            confidence: 0.75
          }
        ],
        interpretation: {
          key_factors: [
            {
              feature: "肌钙蛋白I",
              importance: 0.32,
              description: "肌钙蛋白I显著升高，提示心肌损伤"
            },
            {
              feature: "ST段改变",
              importance: 0.28,
              description: "V2-V5导联ST段抬高≥0.2mV"
            },
            {
              feature: "胸痛特征",
              importance: 0.18,
              description: "典型压榨性胸痛，持续时间>30分钟"
            },
            {
              feature: "年龄",
              importance: 0.11,
              description: "高龄为ACS独立危险因素"
            },
            {
              feature: "高血压史",
              importance: 0.07,
              description: "合并高血压增加心血管风险"
            },
            {
              feature: "吸烟史",
              importance: 0.04,
              description: "吸烟史为冠心病危险因素"
            }
          ]
        },
        raw_output: null,
        generated_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/inference/tasks/:task_id/cancel",
    method: "post",
    response: ({ params }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        task_id: str(params.task_id),
        task_status: "cancelled"
      }
    })
  },

  // ── 报告 ──────────────────────────────────────────────
  {
    url: "/api/v1/reports",
    method: "post",
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        report_id: "RPT" + uid(),
        case_id: "CASE001",
        task_id: "TASK001",
        report_type: "summary",
        report_status: "completed",
        created_at: new Date().toISOString()
      }
    })
  },
  {
    url: "/api/v1/reports/:report_id",
    method: "get",
    response: ({ params }) => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        report_id: str(params.report_id),
        case_id: "CASE001",
        task_id: "TASK001",
        report_type: "summary",
        report_status: "completed",
        patient_name: "张三",
        created_at: new Date().toISOString(),
        content: {
          title: "ACS综合诊断报告",
          summary:
            "根据患者临床表现、心电图及实验室检查结果综合分析，患者符合急性冠脉综合征（ACS）诊断标准。肌钙蛋白I明显升高，心电图示ST段抬高，结合典型胸痛症状，ACS概率为87%，属高风险等级。",
          risk_level: "high",
          prediction: "ACS",
          probability: 0.87,
          clinical_advice: [
            "立即启动胸痛中心救治流程，行急诊冠状动脉造影",
            "给予阿司匹林300mg + 替格瑞洛180mg负荷剂量",
            "予以低分子肝素抗凝治疗",
            "监测生命体征，备除颤仪及急救药品",
            "完善心脏超声、胸部CT等辅助检查",
            "联系心脏外科做好CABG手术准备"
          ]
        }
      }
    })
  },

  // ── 模型管理 ──────────────────────────────────────────
  {
    url: "/api/v1/models",
    method: "get",
    response: () => ({
      code: 0,
      message: "success",
      request_id: uid(),
      timestamp: new Date().toISOString(),
      data: {
        items: [
          {
            model_name: "clinical_model",
            model_version: "v1.0.0",
            modality: "clinical",
            status: "active",
            description: "基于临床结构化数据的ACS分类模型"
          },
          {
            model_name: "ecg_model",
            model_version: "v2.1.0",
            modality: "ecg",
            status: "active",
            description: "12导联心电图深度学习分析模型"
          },
          {
            model_name: "lab_model",
            model_version: "v1.2.0",
            modality: "lab",
            status: "active",
            description: "实验室指标（肌钙蛋白、BNP等）分析模型"
          },
          {
            model_name: "multimodal_fusion",
            model_version: "v1.0.0",
            modality: "multimodal",
            status: "active",
            description: "多模态融合诊断模型"
          }
        ]
      }
    })
  }
]);

export interface ListItem {
  avatar: string;
  title: string;
  datetime: string;
  type: string;
  description: string;
  status?: "primary" | "success" | "warning" | "info" | "danger";
  extra?: string;
}

export interface TabItem {
  key: string;
  name: string;
  list: ListItem[];
  emptyText: string;
}

export const noticesData: TabItem[] = [
  {
    key: "1",
    name: "通知",
    list: [
      {
        avatar: "",
        title: "系统更新",
        description:
          "ACS智诊 v1.0.0 已正式上线，欢迎使用急性冠脉综合征综合诊断平台。",
        datetime: "今天",
        type: "1"
      },
      {
        avatar: "",
        title: "模型更新",
        description:
          "ACS-Multimodal v2.1 模型已完成部署，多模态推理精度提升至 94.2%。",
        datetime: "昨天",
        type: "1"
      }
    ],
    emptyText: "暂无通知"
  },
  {
    key: "2",
    name: "消息",
    list: [
      {
        avatar: "",
        title: "推理任务完成",
        description:
          "病例 CASE001（张三）的 ACS 风险推理任务已完成，综合风险等级：高风险，请及时查阅报告。",
        datetime: "10分钟前",
        type: "2"
      }
    ],
    emptyText: "暂无消息"
  },
  {
    key: "3",
    name: "待办",
    list: [],
    emptyText: "暂无待办"
  }
];

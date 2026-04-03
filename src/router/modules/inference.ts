const Layout = () => import("@/layout/index.vue");

export default {
  path: "/inference",
  name: "Inference",
  component: Layout,
  redirect: "/inference/tasks",
  meta: {
    icon: "ri:brain-line",
    title: "推理中心",
    rank: 3
  },
  children: [
    {
      path: "/inference/tasks",
      name: "InferenceTaskList",
      component: () => import("@/views/inference/task-list.vue"),
      meta: {
        title: "推理任务",
        keepAlive: true
      }
    },
    {
      path: "/inference/tasks/:taskId",
      name: "InferenceTaskResult",
      component: () => import("@/views/inference/result.vue"),
      meta: {
        title: "推理结果",
        showLink: false,
        activePath: "/inference/tasks",
        dynamicLevel: 5
      }
    }
  ]
} satisfies RouteConfigsTable;

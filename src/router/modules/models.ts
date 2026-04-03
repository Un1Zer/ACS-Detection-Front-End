const Layout = () => import("@/layout/index.vue");

export default {
  path: "/models",
  name: "Models",
  component: Layout,
  redirect: "/models/list",
  meta: {
    icon: "ri:cpu-line",
    title: "模型管理",
    rank: 5
  },
  children: [
    {
      path: "/models/list",
      name: "ModelList",
      component: () => import("@/views/models/list.vue"),
      meta: {
        title: "模型列表",
        keepAlive: true
      }
    }
  ]
} satisfies RouteConfigsTable;

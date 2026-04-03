const Layout = () => import("@/layout/index.vue");

export default {
  path: "/system",
  name: "System",
  component: Layout,
  redirect: "/system/about",
  meta: {
    icon: "ri:information-line",
    title: "系统信息",
    rank: 6
  },
  children: [
    {
      path: "/system/about",
      name: "SystemAbout",
      component: () => import("@/views/system/about.vue"),
      meta: {
        title: "关于系统"
      }
    }
  ]
} satisfies RouteConfigsTable;

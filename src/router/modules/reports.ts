const Layout = () => import("@/layout/index.vue");

export default {
  path: "/reports",
  name: "Reports",
  component: Layout,
  redirect: "/reports/list",
  meta: {
    icon: "ri:file-chart-line",
    title: "报告中心",
    rank: 4
  },
  children: [
    {
      path: "/reports/list",
      name: "ReportList",
      component: () => import("@/views/reports/list.vue"),
      meta: {
        title: "诊断报告",
        keepAlive: true
      }
    },
    {
      path: "/reports/:reportId",
      name: "ReportDetail",
      component: () => import("@/views/reports/detail.vue"),
      meta: {
        title: "报告详情",
        showLink: false,
        activePath: "/reports/list",
        dynamicLevel: 5
      }
    }
  ]
} satisfies RouteConfigsTable;

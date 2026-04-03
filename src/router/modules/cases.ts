const Layout = () => import("@/layout/index.vue");

export default {
  path: "/cases",
  name: "Cases",
  component: Layout,
  redirect: "/cases/list",
  meta: {
    icon: "ri:heart-pulse-line",
    title: "病例管理",
    rank: 2
  },
  children: [
    {
      path: "/cases/list",
      name: "CaseList",
      component: () => import("@/views/cases/list.vue"),
      meta: {
        title: "病例列表",
        keepAlive: true
      }
    },
    {
      path: "/cases/create",
      name: "CaseCreate",
      component: () => import("@/views/cases/create.vue"),
      meta: {
        title: "新建病例"
      }
    },
    {
      path: "/cases/:id",
      name: "CaseDetail",
      component: () => import("@/views/cases/detail.vue"),
      meta: {
        title: "病例详情",
        showLink: false,
        activePath: "/cases/list",
        dynamicLevel: 5
      }
    },
    {
      path: "/cases/:id/edit",
      name: "CaseEdit",
      component: () => import("@/views/cases/edit.vue"),
      meta: {
        title: "编辑病例",
        showLink: false,
        activePath: "/cases/list"
      }
    }
  ]
} satisfies RouteConfigsTable;

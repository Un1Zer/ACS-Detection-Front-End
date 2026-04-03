const Layout = () => import("@/layout/index.vue");

export default {
  path: "/",
  name: "Home",
  component: Layout,
  redirect: "/dashboard/index",
  meta: {
    title: "",
    showLink: false,
    rank: 0
  }
} satisfies RouteConfigsTable;

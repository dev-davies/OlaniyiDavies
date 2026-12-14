import type { RouteRecordRaw } from "vue-router";
import HomeView from "../views/HomeView.vue";
import ProjectsView from "../views/ProjectsView.vue";
import BlogHubView from "../views/BlogHubView.vue";
import BlogPostView from "../views/BlogPostView.vue";
import NotFoundView from "../views/NotFoundView.vue";
import { useBlog } from "../composables/useBlog";

export const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "home",
    component: HomeView,
  },
  {
    path: "/projects",
    name: "projects",
    component: ProjectsView,
  },
  {
    path: "/blog",
    name: "blog",
    component: BlogHubView,
  },
  {
    path: "/blog/:slug",
    name: "blog-post",
    component: BlogPostView,
    props: true,
    // An unknown post shows the site's 404 page (same component the server's
    // 404.html was built from, so the page hydrates cleanly). The address bar
    // keeps the URL the visitor typed.
    beforeEnter: (to) => {
      if (useBlog().getPostBySlug(String(to.params.slug))) return true;
      return {
        name: "not-found",
        params: { pathMatch: to.path.slice(1).split("/") },
        query: to.query,
        hash: to.hash,
      };
    },
  },
  // Pre-rendered to dist/404.html, which Vercel serves for unknown addresses.
  {
    path: "/404",
    name: "404",
    component: NotFoundView,
  },
  // Client-side navigation to any other address.
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: NotFoundView,
  },
];

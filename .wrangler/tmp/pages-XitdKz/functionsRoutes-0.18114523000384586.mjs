import { onRequestGet as __api_views_js_onRequestGet } from "/Users/owenbueno/Documents/repo/blog-andrea/functions/api/views.js"

export const routes = [
    {
      routePath: "/api/views",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_views_js_onRequestGet],
    },
  ]
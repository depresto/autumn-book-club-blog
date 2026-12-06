import { Router } from "express";
import { requireAuthorPage } from "../auth.js";
import { adminEditPage, adminListPage, notFoundPage } from "../views.js";

// 後台：作者管理自己的文章
export function adminRoutes(store) {
  const router = Router();

  router.use(requireAuthorPage);

  router.get("/", (req, res) => {
    const mine = store.listArticles().filter((article) => article.owner === req.user.username);
    res.send(adminListPage({ user: req.user, articles: mine }));
  });

  router.get("/posts/:slug/edit", (req, res) => {
    const article = store.getArticle(req.params.slug);
    if (!article) return res.status(404).send(notFoundPage({ user: req.user }));
    res.send(adminEditPage({ user: req.user, article }));
  });

  return router;
}

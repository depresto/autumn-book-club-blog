import { Router } from "express";
import { requireLoginApi } from "../auth.js";

const MAX_TITLE = 120;
const MAX_BODY = 20000;

// 文章 API：後台的編輯畫面按「儲存」時會呼叫這裡
export function apiRoutes(store) {
  const router = Router();

  router.get("/articles/:slug", (req, res) => {
    const article = store.getArticle(req.params.slug);
    if (!article) return res.status(404).json({ error: "找不到這篇文章" });
    res.json(article);
  });

  router.patch("/articles/:slug", requireLoginApi, (req, res) => {
    const article = store.getArticle(req.params.slug);
    if (!article) return res.status(404).json({ error: "找不到這篇文章" });

    const title = typeof req.body.title === "string" ? req.body.title.trim() : article.title;
    const body = typeof req.body.body === "string" ? req.body.body.trim() : article.body;
    if (!title || title.length > MAX_TITLE) return res.status(400).json({ error: "標題不能空白，也不能超過 120 個字" });
    if (!body || body.length > MAX_BODY) return res.status(400).json({ error: "內文不能空白，也不能超過 20000 個字" });

    const updated = store.updateArticle(article.slug, { title, body });
    res.json({ ok: true, article: updated, updatedBy: req.user.username });
  });

  return router;
}

import { Router } from "express";
import { login, logout } from "../auth.js";
import { articlePage, homePage, loginPage, notFoundPage } from "../views.js";

// 訪客看得到的頁面：首頁、文章頁、登入、登出
export function siteRoutes(store) {
  const router = Router();

  router.get("/", (req, res) => {
    res.send(homePage({ user: req.user, articles: store.listArticles() }));
  });

  router.get("/posts/:slug", (req, res) => {
    const article = store.getArticle(req.params.slug);
    if (!article) return res.status(404).send(notFoundPage({ user: req.user }));
    const author = store.findUser(article.owner);
    res.send(articlePage({ user: req.user, article, author }));
  });

  router.get("/login", (req, res) => {
    res.send(loginPage({ user: req.user }));
  });

  router.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (!login(store, res, username, password)) {
      return res.status(401).send(loginPage({ user: null, error: "帳號或密碼不對。" }));
    }
    res.redirect("/");
  });

  router.post("/logout", (req, res) => {
    logout(store, req, res);
    res.redirect("/");
  });

  return router;
}

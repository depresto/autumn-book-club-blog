import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { ARTICLES, USERS } from "./seed.js";

const hashPassword = (password, salt) => scryptSync(password, salt, 32);

// 資料放在記憶體裡：使用者、文章、登入狀態
export function createStore() {
  const users = new Map(
    USERS.map(({ password, ...user }) => {
      const salt = randomBytes(16);
      return [user.username, { ...user, salt, passwordHash: hashPassword(password, salt) }];
    }),
  );
  const articles = new Map(ARTICLES.map((article) => [article.slug, { ...article, updatedAt: article.publishedAt }]));
  const sessions = new Map();

  return {
    findUser(username) {
      const user = users.get(username);
      return user ? { username: user.username, name: user.name, role: user.role } : null;
    },

    checkPassword(username, password) {
      const user = users.get(username);
      if (!user || typeof password !== "string") return false;
      return timingSafeEqual(user.passwordHash, hashPassword(password, user.salt));
    },

    createSession(username) {
      const id = randomBytes(24).toString("hex");
      sessions.set(id, username);
      return id;
    },

    sessionUser(id) {
      const username = sessions.get(id);
      return username ? this.findUser(username) : null;
    },

    deleteSession(id) {
      sessions.delete(id);
    },

    listArticles() {
      return [...articles.values()].sort((a, b) => b.publishedAt - a.publishedAt);
    },

    getArticle(slug) {
      return articles.get(slug) ?? null;
    },

    updateArticle(slug, { title, body }) {
      const current = articles.get(slug);
      if (!current) return null;
      const next = { ...current, title, body, updatedAt: Date.now() };
      articles.set(slug, next);
      return next;
    },
  };
}

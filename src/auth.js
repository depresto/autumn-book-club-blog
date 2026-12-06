const COOKIE = "session";

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

// 每個請求先看 cookie，把登入的人放到 req.user（沒登入是 null）
export function loadUser(store) {
  return (req, res, next) => {
    const sessionId = readCookie(req, COOKIE);
    req.sessionId = sessionId;
    req.user = sessionId ? store.sessionUser(sessionId) : null;
    next();
  };
}

export function login(store, res, username, password) {
  if (!store.checkPassword(username, password)) return false;
  const sessionId = store.createSession(username);
  res.cookie(COOKIE, sessionId, { httpOnly: true, sameSite: "lax", path: "/" });
  return true;
}

export function logout(store, req, res) {
  if (req.sessionId) store.deleteSession(req.sessionId);
  res.clearCookie(COOKIE, { path: "/" });
}

// 頁面用：沒登入就帶去登入頁
export function requireLoginPage(req, res, next) {
  if (!req.user) return res.redirect("/login");
  next();
}

// 後台用：只有作者能進後台
export function requireAuthorPage(req, res, next) {
  if (!req.user) return res.redirect("/login");
  if (req.user.role !== "author") return res.status(403).send("只有作者可以進入後台。");
  next();
}

// API 用：沒登入回 401
export function requireLoginApi(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "請先登入" });
  next();
}

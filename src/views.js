// 所有頁面的 HTML。使用者輸入的內容一律先經過 esc() 再放進頁面。

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

const formatDate = (ms) => new Date(ms).toLocaleDateString("zh-TW", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Taipei" });

const paragraphs = (text) =>
  esc(text)
    .split(/\n{2,}/)
    .map((p) => `<p>${p}</p>`)
    .join("");

const STYLE = `
  body{margin:0;background:#fbf7f0;color:#2b2118;font:16px/1.8 system-ui,"Noto Sans TC",sans-serif}
  header,main{max-width:760px;margin:0 auto;padding:16px 20px}
  header{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #e3d9c8}
  header a.brand{font-weight:700;font-size:20px;color:#2b2118;text-decoration:none}
  nav{display:flex;align-items:center;gap:12px;font-size:14px}
  a{color:#b4532a}
  .card{background:#fff;border:1px solid #e3d9c8;border-radius:10px;padding:16px 20px;margin:16px 0}
  .card h2{margin:0 0 4px;font-size:20px}
  .meta{color:#6d6252;font-size:14px}
  .btn{display:inline-block;background:#b4532a;color:#fff;border:0;border-radius:8px;padding:8px 16px;font:inherit;cursor:pointer;text-decoration:none}
  .btn.plain{background:none;color:#b4532a;padding:0}
  label{display:block;margin:12px 0 4px;font-weight:600}
  input,textarea{width:100%;box-sizing:border-box;border:1px solid #cfc3ae;border-radius:8px;padding:8px 10px;font:inherit}
  textarea{min-height:220px}
  .error{color:#a3271f}
  .ok{color:#2f6b3a}
`;

function layout({ title, user, body }) {
  const nav = user
    ? `<span>${esc(user.name)}</span>
       ${user.role === "author" ? `<a href="/admin">後台</a>` : ""}
       <form method="post" action="/logout"><button class="btn plain">登出</button></form>`
    : `<a href="/login">登入</a>`;
  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>${STYLE}</style>
</head>
<body>
<header><a class="brand" href="/">秋日讀書會</a><nav>${nav}</nav></header>
<main>${body}</main>
</body>
</html>`;
}

export function homePage({ user, articles }) {
  const cards = articles
    .map(
      (article) => `<article class="card">
        <h2><a href="/posts/${esc(article.slug)}">${esc(article.title)}</a></h2>
        <div class="meta">${esc(article.category)}・${formatDate(article.publishedAt)}</div>
      </article>`,
    )
    .join("");
  return layout({ title: "秋日讀書會部落格", user, body: `<p class="meta">分享閱讀、活動與社群筆記</p>${cards}` });
}

export function articlePage({ user, article, author }) {
  // 編輯按鈕只給這篇文章的作者看
  const canEdit = user && user.role === "author" && user.username === article.owner;
  const editButton = canEdit ? `<p><a class="btn" href="/admin/posts/${esc(article.slug)}/edit">編輯這篇文章</a></p>` : "";
  return layout({
    title: `${article.title}｜秋日讀書會`,
    user,
    body: `<article>
      <h1>${esc(article.title)}</h1>
      <div class="meta">${esc(article.category)}・${formatDate(article.publishedAt)}・作者 ${esc(author?.name ?? article.owner)}</div>
      ${paragraphs(article.body)}
      ${editButton}
    </article>`,
  });
}

export function loginPage({ user, error }) {
  return layout({
    title: "登入｜秋日讀書會",
    user,
    body: `<div class="card">
      <h1>登入</h1>
      ${error ? `<p class="error">${esc(error)}</p>` : ""}
      <form method="post" action="/login">
        <label for="username">帳號</label><input id="username" name="username" autocomplete="username" required>
        <label for="password">密碼</label><input id="password" name="password" type="password" autocomplete="current-password" required>
        <p><button class="btn">登入</button></p>
      </form>
    </div>`,
  });
}

export function adminListPage({ user, articles }) {
  const rows = articles
    .map(
      (article) => `<div class="card">
        <h2>${esc(article.title)}</h2>
        <div class="meta">最後更新：${formatDate(article.updatedAt)}</div>
        <p><a class="btn" href="/admin/posts/${esc(article.slug)}/edit">編輯</a></p>
      </div>`,
    )
    .join("");
  return layout({ title: "後台｜秋日讀書會", user, body: `<h1>我的文章</h1>${rows || "<p>你還沒有文章。</p>"}` });
}

export function adminEditPage({ user, article }) {
  return layout({
    title: `編輯：${article.title}`,
    user,
    body: `<h1>編輯文章</h1>
    <form id="edit" data-slug="${esc(article.slug)}">
      <label for="title">標題</label><input id="title" name="title" value="${esc(article.title)}" required>
      <label for="body">內文</label><textarea id="body" name="body" required>${esc(article.body)}</textarea>
      <p><button class="btn">儲存</button> <span id="status" role="status"></span></p>
    </form>
    <script>
      const form = document.getElementById("edit");
      const status = document.getElementById("status");
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        status.className = "";
        status.textContent = "儲存中…";
        const response = await fetch("/api/articles/" + encodeURIComponent(form.dataset.slug), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: form.title.value, body: form.body.value }),
        });
        const result = await response.json().catch(() => ({}));
        status.className = response.ok ? "ok" : "error";
        status.textContent = response.ok ? "已儲存。" : result.error || "儲存失敗。";
      });
    </script>`,
  });
}

export function notFoundPage({ user }) {
  return layout({ title: "找不到頁面｜秋日讀書會", user, body: `<h1>找不到這個頁面</h1><p><a href="/">回首頁</a></p>` });
}

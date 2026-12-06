// 功能驗收：客戶在意的幾件事都做得到。
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.js";

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

async function loginAs(username, password) {
  const response = await fetch(`${base}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ username, password }),
    redirect: "manual",
  });
  assert.equal(response.status, 302, "登入成功後應該回到首頁");
  return response.headers.get("set-cookie").split(";")[0];
}

test("首頁列出文章", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /秋天的閱讀清單/);
  assert.match(html, /十月聚會紀錄/);
});

test("密碼打錯不能登入", async () => {
  const response = await fetch(`${base}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ username: "alice", password: "wrong" }),
    redirect: "manual",
  });
  assert.equal(response.status, 401);
});

test("作者在自己的文章看得到編輯按鈕", async () => {
  const cookie = await loginAs("alice", "alice-demo");
  const html = await (await fetch(`${base}/posts/autumn-list`, { headers: { cookie } })).text();
  assert.match(html, /編輯這篇文章/);
});

test("訂閱者在文章頁看不到編輯按鈕", async () => {
  const cookie = await loginAs("subscriber-17", "subscriber-demo");
  const html = await (await fetch(`${base}/posts/autumn-list`, { headers: { cookie } })).text();
  assert.doesNotMatch(html, /編輯這篇文章/);
});

test("訂閱者進不了後台", async () => {
  const cookie = await loginAs("subscriber-17", "subscriber-demo");
  const response = await fetch(`${base}/admin`, { headers: { cookie } });
  assert.equal(response.status, 403);
});

test("作者可以修改自己的文章", async () => {
  const cookie = await loginAs("alice", "alice-demo");
  const response = await fetch(`${base}/api/articles/venue-and-signup`, {
    method: "PATCH",
    headers: { cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ body: "場地改到三樓。" }),
  });
  assert.equal(response.status, 200);
  const html = await (await fetch(`${base}/posts/venue-and-signup`)).text();
  assert.match(html, /場地改到三樓。/);
});

test("沒登入不能修改文章", async () => {
  const response = await fetch(`${base}/api/articles/autumn-list`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body: "沒登入的人寫的" }),
  });
  assert.equal(response.status, 401);
});

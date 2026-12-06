// 種子資料。帳號、文章、密碼全部是虛構的，只給本機練習用。

export const USERS = [
  { username: "alice", name: "Alice", role: "author", password: "alice-demo" },
  { username: "subscriber-17", name: "訂閱者 17", role: "subscriber", password: "subscriber-demo" },
];

const day = (month, date) => Date.UTC(2026, month - 1, date, 2, 0, 0);

export const ARTICLES = [
  {
    slug: "november-preview",
    owner: "alice",
    title: "十一月預告：冬日散文選讀",
    category: "公告",
    publishedAt: day(10, 22),
    body: [
      "天氣轉涼，十一月的聚會我們打算換個節奏：不讀長篇，改讀散文。每個人先挑一篇喜歡的短文，聚會時輪流分享為什麼選它。",
      "預計的聚會時間是 11 月 8 日（週六）下午兩點，地點照舊在小南門旁的咖啡館二樓。座位有限，想參加的朋友請提早告訴我們。",
    ].join("\n\n"),
  },
  {
    slug: "autumn-list",
    owner: "alice",
    title: "秋天的閱讀清單",
    category: "書單推薦",
    publishedAt: day(10, 18),
    body: "這篇文章整理了社群讀書會的推薦書單，也邀請大家在留言區交換讀後感。",
  },
  {
    slug: "october-meetup",
    owner: "alice",
    title: "十月聚會紀錄：短篇小說與記憶",
    category: "活動紀錄",
    publishedAt: day(10, 11),
    body: [
      "十月的聚會有十二位朋友到場，其中三位是第一次來。我們從一篇不到五千字的短篇小說開始，討論主角為什麼在故事最後選擇沉默。",
      "討論很快從情節轉到「記憶」：同一件事，每個人記得的細節都不一樣。有人認為這是敘事的缺陷，也有人覺得正是這種不一致，才讓故事有了讀下去的力氣。",
    ].join("\n\n"),
  },
  {
    slug: "venue-and-signup",
    owner: "alice",
    title: "聚會場地與報名須知",
    category: "公告",
    publishedAt: day(9, 20),
    body: [
      "讀書會每月第二個週六下午兩點，在小南門旁的咖啡館二樓舉行，約兩小時。場地費由咖啡館的低消平均分攤，不另外收費。",
      "報名不需要事先付費，直接現場告訴我們即可。第一次來的朋友，不用事先讀完書，來聽聽也很歡迎。",
    ].join("\n\n"),
  },
];

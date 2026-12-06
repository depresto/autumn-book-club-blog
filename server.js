import { createApp } from "./src/app.js";

const port = Number(process.env.PORT) || 3000;

createApp().listen(port, () => {
  process.stdout.write(`秋日讀書會部落格：http://localhost:${port}\n`);
});

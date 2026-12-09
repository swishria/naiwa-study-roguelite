# 排行榜服务端部署（Cloudflare Worker）

目的：把 JsonStorage 的写入密钥藏到服务端，前端不再持有。玩家仍是一点就上榜、无需登录；别人拿不到写密钥，无法直接清空或篡改榜单数据。

---

## 一、注册 Cloudflare（免费，无需信用卡）

1. 打开 https://dash.cloudflare.com/sign-up
2. 填邮箱 + 密码 → 点 Create Account
3. 去邮箱收验证邮件，点验证链接
4. 登录后进入 Dashboard

## 二、创建 Worker

1. 左侧菜单：**Workers & Pages** → **Create** → **Worker** → **Start from Hello World**
2. Name 填：`naiwa-leaderboard`（名字随意，但记住生成的域名，形如 `naiwa-leaderboard.<你的子域>.workers.dev`）
3. 点 **Deploy**
4. 部署后点 **Edit code**（或 Workers → 你的 Worker → 右上 **Quick Edit**）
5. 把编辑器里所有内容删掉，粘贴本目录 `worker.js` 的完整内容
6. 点 **Deploy** 保存

## 三、设置密钥（secret）

1. Worker 页面 → **Settings** → **Variables** → **Secrets** 区
2. 点 **Add variable**
   - Variable name：`JS_KEY`
   - Value：你的 JsonStorage **API Key**（请从 JsonStorage 后台复制，不要写进任何仓库文件）
   - 类型选 **Secret**（加密，不显示在日志里）
3. 保存后**重新部署**一次 Worker（或 secret 改动会自动触发新版本，等几秒即可）

## 四、拿到 Worker 地址

部署成功后，Worker 的访问地址形如：

```
https://naiwa-leaderboard.<你的子域>.workers.dev
```

记下这个完整 URL（不带斜杠结尾）。

## 五、填入前端

把下面的 URL 发给助手，助手会改 `game.js` 里的 `LB_WORKER` 常量，重新部署 Pages。

`worker.js` 源码里已经写死了榜单的 userId / itemId（这两个是公开信息），只有 `JS_KEY` 通过 secret 提供，**源码里没有密钥**。

## 六、验证

- 浏览器打开 `https://<你的Worker域名>/` 应返回 `{"ok":true,"entries":[...]}`
- 游戏里一点上榜正常
- 如果密钥曾经写进过前端代码或公开仓库的历史提交，必须先去 JsonStorage 后台**作废并重新生成**，再用新密钥更新 Worker 的 `JS_KEY` secret；旧密钥不作废，服务端保护就形同虚设。真正的防护来自「密钥只在服务端」+「Worker 的来源校验和频率限制」

## 注意事项

- 免费层限额：每天 10 万请求，足够小游戏用
- IP 频率限制是 best-effort（Worker 实例可能重启），主要防手滑连点
- 这不能阻止别人直接调用 Worker 的 `/submit` 接口提交伪造成绩（任何免登录公开接口都做不到）。要彻底防伪造只能加登录或人机验证（Turnstile）

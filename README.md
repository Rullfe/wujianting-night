# 五间厅之夜

八幕纪事体互动叙事网页游戏。原生 JS，无框架、无外部资源，按 **Cloudflare Pages + Pages Functions（Workers 运行时）** 结构组织，clone 下来即可部署。

剧情依用户给定的八个节点展开：枪声惊醒 → 东侧后门突围 → 跌落墙外沟壑 → 攀爬后山北坡 → 巨石旁隐蔽 → 卧房被发现异常（插叙视角）→ 视线暴露 → 被架下山。选择只改变过程状态（时刻、伤势、搜山强度、随身/遗落物品），不改变这一夜的去处。

**线上地址**：https://wujianting-night.pages.dev

仓库已配置 GitHub Actions（`.github/workflows/deploy.yml`）：向 `main` 推送即自动部署到 Cloudflare Pages，并校验 `/api/meta`、`/api/record`。所需凭证为仓库 Secrets 中的 `CLOUDFLARE_API_TOKEN`（Account → Cloudflare Pages: Edit 即可），Account ID 由 workflow 自动解析。

## 目录结构

```
li-shan-night/
├── public/                  # 静态产物（Pages 的 Build output directory）
│   ├── index.html           # 页面骨架
│   ├── styles.css           # 夜色 / 竖屏 / 逐字排版
│   ├── game.js              # 八幕剧本、状态机、存档、Web Audio 音效
│   ├── _routes.json         # 仅 /api/* 进 Functions，其余走静态
│   └── _headers             # 缓存与安全响应头
├── functions/               # Pages Functions = Workers（必须在项目根，与输出目录同级）
│   └── api/
│       ├── meta.js          # GET  /api/meta    叙事元数据
│       └── record.js        # GET/POST /api/record  通关记录（KV 可选）
├── wrangler.toml            # Pages / Worker 配置 + 可选 KV 绑定示例
├── package.json             # dev / deploy / check 脚本
└── README.md
```

## 部署

### 方式一：Git 连接 Cloudflare Pages（推荐）

1. 把整个目录推到 GitHub / GitLab 仓库（**仓库根目录 = 本目录**，`public/` 与 `functions/` 同级）。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git。
3. 构建设置：
   - Framework preset：**None**
   - Build command：留空
   - Build output directory：**`public`**
   - Root directory：**`/`**
4. Deploy。Pages 会自动识别根目录下的 `functions/` 并编译成 Worker 路由，`/api/meta`、`/api/record` 即刻可用。

### 方式二：Wrangler CLI

```bash
npm install
npm run dev       # 本地预览：http://localhost:8788（含 /api/*）
npm run deploy    # 首次会引导创建/选择 Pages 项目
```

`npm run check` 可本地校验三个 JS 文件语法。

## API

| 路径 | 方法 | 说明 |
|---|---|---|
| `/api/meta` | GET | 返回标题、幕数、起始时刻、边缘节点，缓存 5 分钟 |
| `/api/record` | GET | 最近 20 条通关记录 |
| `/api/record` | POST | 提交一局结算 `{ at, clock, elapsed, injury, alert, left[], choices[] }` |

**零绑定即可部署**：未绑定 KV 时 GET 返回 `stored:false, source:"local"`，POST 返回 202 与 `stored:false`，前端静默降级，完整行迹仍保存在浏览器 `localStorage`，不会报错。

开启边缘存档（可选）：

```bash
npx wrangler kv namespace create GAME_KV
```

把返回的 id 填入 `wrangler.toml` 中取消注释的 `[[kv_namespaces]]`，并在 Pages 项目 Settings → Bindings 里绑定同名 `GAME_KV`。之后记录写入边缘 KV。

## 玩法与实现

- 竖屏移动端优先，`env(safe-area-inset-*)` 适配刘海屏；衬线中文排版 + 噪点夜色 + 八点进度轴。
- 叙述逐字显示，点正文可跳过；每幕 2–3 个选择，选择后给出一行「回响」再进入下一幕。
- 状态：距 05:00 的分钟数、伤势、搜山强度、随身物品、遗落物品。第六幕文本会根据**第一幕是否带走帽子/皮包/假牙**动态变化，与「被褥余温、判断人没跑远」形成因果呼应；第四幕分头引开侍卫、第五幕藏身位置会影响第七幕的暴露描写。
- 刷新可「续上一夜」；结算后清空存档并记录行迹复盘。
- 音效由 Web Audio 实时合成（枪声、跌落、风声、脚步），默认关闭，用户点开才创建 AudioContext，不请求任何外部资源。

## 史实说明

据通行记述，一九三六年十二月十二日凌晨华清池五间厅枪声骤起，住者由东侧翻后墙出，跌入墙外沟壑伤及腰足，经侍卫搀扶背负攀上骊山北坡，匿于半山腰巨石夹缝，晨间被搜山队伍发现后架下山。本作为叙事化互动重现，细节取舍与措辞以叙事节奏为准，非史料考据。

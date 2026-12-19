# 五间厅之夜 · 史料纪事

一九三六年十二月十二日凌晨五时至上午九时许，从临潼华清池五间厅三号房到骊山西绣岭虎斑石岩隙，再到西安绥靖公署新城大楼东厢房。八幕纪事，全部叙述、人名、番号、地名、器物、时刻与引语均取自公开史料与亲历者回忆；回忆录彼此出入处并列标注为「异文」，不择一为真。

**线上地址**：https://wujianting-night.pages.dev

原生 JS，无框架、无外部资源，按 **Cloudflare Pages + Pages Functions（Workers 运行时）** 结构组织，clone 下来即可部署。

## 八幕与史实对应

| 幕 | 节点 | 主要依据 |
|---|---|---|
| 其一 | 05:00 枪声惊醒，遗落衣帽、皮包、假牙 | 人民网、澎湃新闻、西安市地方志 |
| 其二 | 后窗出 → 东侧后门上锁 → 翻后墙 | 中新网、金羊网·羊城晚报 |
| 其三 | 跌入墙外深沟，脊骨跌伤、脚破、失鞋 | 中新网、中国军网 |
| 其四 | 侍卫背负攀骊山北坡，卫队拉网搜山 | 亲历者回忆、中国军网 |
| 其五 | 匿于虎斑石（卧虎石）岩隙 | 人民网实地寻访、百度百科卧虎石 |
| 其六 | 卧房被褥尚温、遗物俱在，下令封锁搜山（倒叙） | 孙铭九回忆、中国军网 |
| 其七 | 蒋孝镇斜乜一眼暴露方位，陈思孝先发现 | 中新网、现代快报、文汇网 |
| 其八 | 腰痛不能走，背／抬下山，车牌1577，扣于新城大楼东厢房 | 中新网、人民网、亲历者回忆 |

## 考据设计

- **引文**：每幕附亲历者口述或文献原句，标注说话人与出处编号。
- **史料注**：每幕 3–4 条，含「出处」「异文」「时序」等类型，编号对应页末史料索引（16 种）。
- **档案浮层**：时间轴、人物、地点、器物、出处五类，可随时查阅；地点含真实经纬度（虎斑石 34.361033, 109.215888；兵谏亭 34.36077, 109.21593）。
- **骊山剖面示意图**：按真实地名标出「五间厅 → 后墙沟壑 → 北坡 → 虎斑石 → 西安方向」，随幕次高亮，纯内联 SVG。
- **时刻口径**：史料未载精确分钟处标「约」或「×」，仅据「凌晨五时」「晨曦初露」「天色微明」「上午9时许」等表述推定，不作补写。
- **无虚构分支**：不设改变史实的选项，玩家操作仅为翻阅史料与推进幕次。
- 音效为 Web Audio 合成的环境氛围音，非史料录音，默认关闭。

## 目录结构

```
li-shan-night/
├── public/                  # 静态产物（Pages 的 Build output directory）
│   ├── index.html           # 页面骨架
│   ├── styles.css           # 夜色 / 竖屏 / 档案排版
│   ├── game.js              # 八幕史料正文、史料索引、档案、剖面图、存档、音效
│   ├── _routes.json         # 仅 /api/* 进 Functions，其余走静态
│   └── _headers             # 缓存与安全响应头
├── functions/               # Pages Functions = Workers（必须在项目根，与输出目录同级）
│   └── api/
│       ├── meta.js          # GET  /api/meta    叙事元数据
│       └── record.js        # GET/POST /api/record  阅读记录（KV 可选）
├── .github/workflows/deploy.yml  # push 到 main 自动部署并校验线上接口
├── wrangler.toml            # Pages / Worker 配置 + 可选 KV 绑定示例
├── package.json             # dev / deploy / check 脚本
└── README.md
```

## 部署

仓库已配置 GitHub Actions：向 `main` 推送即自动部署到 Cloudflare Pages，并校验 `/api/meta`、`/api/record`。所需凭证为仓库 Secrets 中的 `CLOUDFLARE_API_TOKEN`（Account → Cloudflare Pages: Edit 即可），Account ID 由 workflow 自动解析。

### 方式一：Git 连接 Cloudflare Pages

1. 仓库根目录 = 本目录，**`public/` 与 `functions/` 同级**。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git。
3. 构建设置：Framework preset **None**，Build command 留空，Build output directory **`public`**，Root directory **`/`**。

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
| `/api/meta` | GET | 返回标题、幕数、事件日期、路线、史料数、边缘节点，缓存 5 分钟 |
| `/api/record` | GET | 最近 20 条阅读记录 |
| `/api/record` | POST | 提交结算 `{ at, event, chapters, sources, finishedChapter }` |

**零绑定即可部署**：未绑定 KV 时 GET 返回 `stored:false, source:"local"`，POST 返回 202 与 `stored:false`，前端静默降级，续读进度仍保存在浏览器 `localStorage`。

开启边缘存档（可选）：

```bash
npx wrangler kv namespace create GAME_KV
```

把返回的 id 填入 `wrangler.toml` 中取消注释的 `[[kv_namespaces]]`，并在 Pages 项目 Settings → Bindings 里绑定同名 `GAME_KV`。

## 史料索引

正文与档案中的编号 S1–S16 对应以下来源（游戏内「档案 → 出处」可直接点开原文）：

1. 人民网《1936年12月12日 华清池里改变历史的枪声》
2. 中国新闻网《史海：张学良警卫营长忆西安事变捉蒋过程》
3. 中国新闻网《揭秘西安事变前张学良等"捉蒋"方案形成始末》
4. 中国军网《白凤翔：从"西安事变"捉蒋到抗日殉国》
5. 蒋中正《西安半月记》
6. 西安市地方志办公室《文化纵横｜华清宫五间厅的前世今生》
7. 陕西互联网+革命文物教育平台《西安事变旧址五间厅》
8. 百度百科《卧虎石》
9. 澎湃新闻《为什么有西安事变？张学良："实在是逼上梁山啊！"》
10. 文汇网《文汇记忆》
11. 金羊网·羊城晚报《人物面对面：华清池抓蒋促抗日》
12. 现代快报《张学良警卫忆捉蒋细节》
13. 中国青年网《我的祖父抗战骁将白凤翔》
14. 腾讯新闻《历史丰碑·事变回顾》
15. 天津台联·天津黄埔《风雨千秋——我的抗战、我的人生》(十) 亲历西安事变③（吕瑞周回忆录）
16. 江城党史（中共吉林市委党史研究室）《回溯历史｜抗日十四年：西安事变(二)：骊山枪声骤响》

亲历者回忆彼此存在出入（如抵达时刻 4 时余／5 时、搀扶跳窗者、下山方式、发现者姓名），本作一律并列呈现，不以单一版本覆盖其余。

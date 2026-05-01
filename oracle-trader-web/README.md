# Oracle Trader · 玄机交易台

> 融合东方占卜（小六壬、梅花易数、大六壬、八字流年）与西方塔罗，将玄学信号映射至美股模拟交易决策的 Web 平台。

## 特色

- **5 种占卜方式**，全部用 TypeScript 实现，运行在浏览器里
  - 小六壬（掌中决）
  - 梅花易数（邵雍秘传，本卦/互卦/变卦）
  - 大六壬（三式之首，月将加时/四课/三传/贵人）
  - 塔罗（78 张牌库，4 种牌阵：单牌/三牌/交易五牌/凯尔特十字）
  - 八字流年（精确到节气，流年/流月/流日推算）

- **8 档标准化交易信号**：BUY_STRONG / BUY / BUY_SMALL / HOLD / WAIT / SELL / SELL_STRONG / AVOID

- **真实的模拟交易引擎**
  - 多账户支持，账户间数据完全隔离
  - 风控硬规则（仓位上限、单日亏损熔断、最大回撤、白名单）
  - 完整订单历史与持仓 P&L

- **API key 安全**：行情数据通过 Netlify Function 代理，key 存在服务端环境变量，不会暴露到前端

- **设计美学**：暗色金黄主题、Cinzel + Cormorant Garamond + Noto Serif SC 衬线字体、四角金线装饰，"古庙 × 彭博终端" 风格

---

## 一键部署到 Netlify

### 方法 1：Git 部署（推荐）

1. 把这个仓库推到 GitHub
2. 登录 [Netlify](https://app.netlify.com) → "Add new site" → "Import an existing project"
3. 选择你的 GitHub 仓库
4. Netlify 会自动识别 `netlify.toml`，无需配置
5. 点击 "Deploy" — 几分钟后拿到 `xxx.netlify.app` 域名

### 方法 2：CLI 部署

```bash
npm install -g netlify-cli
cd oracle-trader-web
npm install
npm run build
netlify deploy --prod
```

---

## 本地开发

```bash
# 装依赖
npm install

# 仅前端开发（行情会回退到 mock 数据）
npm run dev
# → http://localhost:5173

# 完整开发（含 Netlify Function，连真实行情 API）
npm install -g netlify-cli
netlify dev
# → http://localhost:8888
```

---

## 行情数据源配置

默认使用 **Mock 数据**（多周期正弦波生成的确定性"实时价"），不需要任何 API key 就能跑。

要接真实行情，在 Netlify 站点的 **Site settings → Environment variables** 里配置：

| 变量名 | 取值 | 说明 |
|---|---|---|
| `DATA_PROVIDER` | `polygon` 或 `finnhub` 或 `mock`（默认） | 选择数据源 |
| `POLYGON_API_KEY` | 你的 key | [免费申请](https://polygon.io/) |
| `FINNHUB_API_KEY` | 你的 key | [免费申请](https://finnhub.io/) |

**免费额度参考**：
- **Polygon.io**：免费 5 次请求/分钟，覆盖美股全市场（实时延迟 15 分钟）
- **Finnhub**：免费 60 次请求/分钟，含实时报价

不配 key 也能用 — Mock 数据足够把整个链路跑通。

---

## 数据存储

**当前**：浏览器 LocalStorage
- 零成本、零依赖
- 所有账户、占卜记录、订单、持仓、盈亏都在你的浏览器里
- **限制**：换设备数据不同步，清浏览器缓存就清空

**未来升级路径**：Supabase（推荐）
- 已经做好了存储层抽象（`src/lib/storage/adapter.ts`）
- 把 `src/lib/storage/local.ts` 替换成 `src/lib/storage/supabase.ts`，实现同样的 `StorageAdapter` 接口即可
- 其他代码完全不用改
- Supabase 免费层：500MB Postgres + 5GB 存储 + 用户认证

---

## 重要使用提示

1. **占卜资金应隔离**：建议从主账户拨出 5%-10% 作为「占卜资金」专用账户，不要把全部资金都拿来做这种交易

2. **算法局限说明**：
   - 大六壬目前实现的是简化版（月将以农历月近似，未严格按节气；涉害法只做了基本处理）
   - 八字十神计算靠 `lunar-typescript` 库，节气精度到秒
   - 64 卦数据库完整；78 张塔罗牌（22 大阿尔卡纳 + 56 小阿尔卡纳）完整

3. **风控不可关闭**：单笔仓位上限、单日亏损熔断、最大回撤都是硬规则，超限直接拒单

---

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | Vite + React 18 + TypeScript |
| 农历/节气/八字 | `lunar-typescript`（精确到秒） |
| 行情代理 | Netlify Function |
| 存储 | LocalStorage（可换 Supabase） |
| 部署 | Netlify |

---

## 目录结构

```
oracle-trader-web/
├── src/
│   ├── lib/
│   │   ├── divination/        # 5 种占卜算法
│   │   │   ├── xiaoLiuRen.ts
│   │   │   ├── meiHua.ts
│   │   │   ├── yijingData.ts  # 完整 64 卦数据库
│   │   │   ├── daLiuRen.ts
│   │   │   ├── tarot.ts
│   │   │   ├── tarotData.ts   # 完整 78 张牌库
│   │   │   └── baZi.ts
│   │   ├── trading/           # 交易引擎
│   │   │   ├── account.ts     # 账户/订单/PnL
│   │   │   ├── risk.ts        # 风控
│   │   │   └── marketData.ts  # 调用 /api/quote
│   │   ├── signals/
│   │   │   └── mapping.ts     # 信号→动作映射
│   │   ├── storage/
│   │   │   ├── adapter.ts     # 存储抽象接口
│   │   │   └── local.ts       # LocalStorage 实现
│   │   └── types.ts
│   ├── components/
│   │   ├── Divinations.tsx    # 5 个占卜面板
│   │   └── Trading.tsx        # 交易台 + 信号日志
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css             # 完整设计系统
├── netlify/
│   └── functions/
│       └── quote.ts           # 行情代理（API key 安全）
├── netlify.toml
├── package.json
├── vite.config.ts
├── tsconfig.json
└── index.html
```

---

## License

MIT — 自由使用、修改、分发。

但请记住：**这是一个玩具项目**，所有"信号"都基于古代占卜术，**不构成任何投资建议**。请勿将真实资金的交易决策完全依赖于此。

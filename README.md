# Math Champion 數學冠軍

香港學生奧數智能學習系統：圍繞考試目標組建自己的「學習本」，用 AI 把真實題目
批量收進來、動態出變式反覆練，直到把整本題目「消滅」（完全掌握）。

## 核心玩法

```
收錄（題庫 / 拍照 AI 識題 / 手動錄入）→ 練習（AI 三策略變式）→ 自報對/錯
→ 紅綠燈軌跡 → 連續 3 次正確即「消滅」→ 重複直至清空學習本 🏆
```

- **學習本**：像音樂播放列表一樣組題；紅綠燈展示每題最近作答軌跡
- **AI 助理**：拍照/截圖批量識題（人工確認後才入本）、圍繞當前題目問思路
- **三策略變式**：數值替換 · 同類變式 · 進階拔高，全部附答案解析
- **列印模式**：選題生成 A4 紙本練習（護眼），家長批改結果計入紅綠燈
- **社群題庫**：自錄題可公開分享（署名 + 頂/踩），管理員獨立維護介面

## 快速開始

```bash
npm install
cp .env.example .env.local   # 填入真實值（最少：DATABASE_URL + BETTER_AUTH_SECRET）
npx drizzle-kit migrate      # 建表（Neon Postgres）
npm run seed:demo            # 演示帳號 + 預置題庫/學習本/軌跡（可重跑）
npm run dev                  # http://localhost:3000
```

演示帳號：`demo@mathchampion.app` / `demo1234`（管理員，含預置內容）。
鑰匙申請、Vercel 部署、功能降級對照：**[docs/deployment.md](docs/deployment.md)**。

## 技術棧

Next.js 16（App Router，Server-first 模塊化單體）· TypeScript strict · Tailwind v4 ·
Drizzle ORM + Neon Postgres · Better Auth（Google + 郵箱密碼）· AI SDK 7 → 智譜 GLM ·
Cloudflare R2 · Vercel。架構不變量（AD-1..12）見
`_bmad-output/initiative-math-champion/architecture-math-champion/`。

## 開發

```bash
npm run spec    # 每道門禁（gate-sync / lint / typecheck / vitest），CI 同序鏡像
npm run dev     # 本地開發（Turbopack）
```

規劃看板在 `.scratch/`，倉庫大腦在 [AGENTS.md](AGENTS.md)，協作流程在
[docs/agents/workflow.md](docs/agents/workflow.md)。

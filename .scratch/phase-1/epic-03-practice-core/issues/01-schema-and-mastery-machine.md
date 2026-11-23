# 01: 数据层——attempts/question_mastery/question_variants 与掌握状态机
**What to build:** `features/practice/schema.ts`（三表，spec B1/B2/B3，FK RESTRICT）+ 聚合 `src/db/schema.ts` + drizzle 迁移；`features/practice/mastery.ts` 纯函数核：`computeNextMastery(prev, result, threshold)`（连 threshold 次正确→mastered，任一错误重置）、`recomputeMasteryFromAttempts(userId, attempts, threshold)`；`actions/record-attempt.ts`：单事务 insert attempt + upsert mastery（threshold 经 `@/features/settings` 读，stub 规则见票 04）；`queries.ts`：`getMastery(userId, questionIds)`、`getRecentLights(userId, questionIds, window)`（spec B5）；`index.ts` 导出 + revalidateKeys；vitest（`npm i -D vitest`，`vitest.config.ts`，`mastery.test.ts` 覆盖：连 3 消灭/错误重置/阈值 1 或 10 边界/recompute 与增量一致）。
**Blocked by:** —
**Bound by:** AD-3, AD-8, AD-11；spec B1/B2/B4/B5/B7
**Status:** done 2026-11-23 — d15c563
- [x] 迁移生成、npm run spec 绿、`npx vitest run` 全过
- [x] 全仓无任何 update/delete attempts 的代码路径（append-only）
- [x] recordAttempt 单事务（评审可见 drizzle transaction 包裹两写）
- [x] getRecentLights 是唯一窗口推导出口

## Comments
- 2026-11-23（implementer）: attempts/question_mastery.user_id 不設 FK 到 user（同 exam_goals/user_settings 先例：Better Auth 核心表由 CLI 生成，userId 來自 session，應用層保完整性）；question_id FK RESTRICT 按 AD-9。variant_id 為備注列不設 FK（變式永不刪除，無完整性風險）。
- 2026-11-23（implementer）: 「任一错误重置」實現為 streak 歸零 **並解除 mastered、清空 masteredAt**（紅燈語義：新錯題回到輪換池）；消滅後繼續答對保留首次 masteredAt 不覆寫。recompute 與增量走同一純函數，mastery.test.ts 鎖住一致不變式（13 例）。
- 2026-11-23（implementer）: recomputeMastery 落在 `actions/recompute-mastery.ts`（"use server"，自身事務全量 upsert）。AD-8 要求 settings 閾值變更「同一事務內」重算——epic 05 接線時按「調用點適配」規則把該 Action 的核心改為接收調用方 tx 的變體，本次不改 settings（epic 02 已合併，不動其導出面）。
- 2026-11-23（implementer）: vitest 裝 **vitest@^4.1.12**（vitest@5 的 @types/node peer 與倉內 ^20 衝突；且 npm 11.3 對 better-auth⇄vitest peerOptional 解析觸發 arborist bug，需 `npm install --legacy-peer-deps` 一次；lockfile 僅新增 vitest 樹，無既有版本漂移）。test gate 未註冊進 spec 鏈（按票面，merger 收尾做）。

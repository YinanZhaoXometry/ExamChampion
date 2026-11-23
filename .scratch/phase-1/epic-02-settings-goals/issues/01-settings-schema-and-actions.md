# 01: 设置——user_settings 表、actions 与设置页
**What to build:** `features/settings/schema.ts`（user_settings，spec B1）、聚合导入 `src/db/schema.ts`、迁移、`actions.ts`（saveSettings：grade/masteryThreshold/lightsWindow，clamp 见 spec B3）、`queries.ts`（getUserSettings，无记录返回默认值）、`index.ts` 导出（getUserSettings/saveSettings/getMasteryThreshold/getLightsWindow/revalidateKeys）、`app/(user)/settings/page.tsx`（stepper + 年级选择 + 判分方式/语言只读行，原型 §settings 为交互基线）。
**Blocked by:** —
**Bound by:** AD-3, AD-11；spec B1/B3
**Status:** done 2026-11-23 — 4bce68d
- [x] clamp 双侧生效（zod + UI），阈值 1–10、窗口 5–10
- [x] getUserSettings 对新用户返回默认（3/8）而不抛错
- [x] `npx drizzle-kit generate` 产出迁移、npm run spec 绿
- [x] index.ts 导出齐全（practice epic 将 import getMasteryThreshold）

## Comments

- 2026-11-23（Lane B）：新增仓库级 `drizzle.config.ts`（schema → `src/db/schema.ts`，out → `src/db/migrations`）——脚手架期从未落地，generate 的必要入口。
- user_settings 不设跨 feature FK 到 auth 的 `user` 表（userId 主键、来自 session）：Better Auth 核心表待 CLI 生成，提前 FK 会使迁移脆弱；与 B2 的 goal_topics 同一取舍。
- revalidateKeys 落在 `keys.ts`，barrel（index.ts）re-export；客户端组件直 import `constants.ts`/`actions.ts` 叶模块（barrel 会带入 db）。
- grade 用 `text` 存 P1..P6/S1..S6 代码，合法值由 zod `z.enum(GRADES)` 校验；常量在 `constants.ts`（client-safe）。
- AD-8 的「阈值变更 → 同事务 recomputeMastery」依赖 practice feature，本票只留注释占位，epic 05 接线。

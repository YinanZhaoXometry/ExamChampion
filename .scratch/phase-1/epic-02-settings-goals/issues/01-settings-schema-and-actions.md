# 01: 设置——user_settings 表、actions 与设置页
**What to build:** `features/settings/schema.ts`（user_settings，spec B1）、聚合导入 `src/db/schema.ts`、迁移、`actions.ts`（saveSettings：grade/masteryThreshold/lightsWindow，clamp 见 spec B3）、`queries.ts`（getUserSettings，无记录返回默认值）、`index.ts` 导出（getUserSettings/saveSettings/getMasteryThreshold/getLightsWindow/revalidateKeys）、`app/(user)/settings/page.tsx`（stepper + 年级选择 + 判分方式/语言只读行，原型 §settings 为交互基线）。
**Blocked by:** —
**Bound by:** AD-3, AD-11；spec B1/B3
**Status:** ready-for-agent
- [ ] clamp 双侧生效（zod + UI），阈值 1–10、窗口 5–10
- [ ] getUserSettings 对新用户返回默认（3/8）而不抛错
- [ ] `npx drizzle-kit generate` 产出迁移、npm run spec 绿
- [ ] index.ts 导出齐全（practice epic 将 import getMasteryThreshold）

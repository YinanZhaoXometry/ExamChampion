# 01: 数据层——print_sessions 与批改动作
**What to build:** `features/print/schema.ts`（spec B1 两表）+ 聚合 + 迁移（env 注入，见 Gotchas）；`actions.ts`：createSession(questionIds)（title 自动「紙本練習 · M月D日 · N 題」）、markResult（先调 practice record-attempt 导出（同一 Server Action 引用，非复制逻辑）再写 item result + 全批改置 done——AD-8 唯一 mutation 纪律）、finishSession（手动提前完成）；`queries.ts`：listSessions（含 graded/total 聚合）、getSessionDetail（题目全量 + 已批结果）；`index.ts` 导出 + revalidateKeys。全部 userId 谓词。
**Blocked by:** —
**Bound by:** AD-3, AD-8（唯一 mutation）, AD-11；spec B1/B4
**Status:** ready-for-agent
- [ ] markResult 内部调用 practice 的 recordAttempt 导出（非自建第二判分路径）
- [ ] 迁移生成、npm run spec 绿

# 01: 会话存储 + R2 presign 上传
**What to build:** `features/agent/schema.ts`（agent_messages，spec B1）+ 聚合 + 迁移（env 注入方式见 Gotchas）；`queries.ts`：getThread(userId, bookId, limit)（userId 谓词）；`app/api/uploads/presign/route.ts`：POST {contentType, sizeBytes} → session 校验 → lib/storage assertUploadable + objectKey + presignPut → {key, publicUrl}；客户端 `features/agent/upload.ts`（client）：压缩可略、PUT 进度简化、返回 key；vitest 不需要（route 薄）。
**Blocked by:** —
**Bound by:** AD-1（presign 例外）, AD-6, AD-11；spec B1/B2
**Status:** done 2026-11-23 — 7a18042
- [x] presign 无会话 401；类型/大小白名单生效（超限 4xx）
- [x] object key 形如 u/<userId>/<uuid>.<ext>
- [x] 迁移生成、npm run spec 绿

## Comments
- presign 响应在票面 {key, publicUrl} 之外多返回 `putUrl`——客户端直传 R2 必需（presigned PUT 地址），超集不破坏票面契约。
- 超限/类型不符返回 400（类型不在白名单返回 415）；`assertUploadable` 抛错文案去掉 `[storage]` 前缀后直出给用户。
- 迁移 `0003_purple_nuke.sql` 仅 generate 未 migrate（NEVER migrate 纪律）；`image_keys text[] DEFAULT '{}'`，book_id RESTRICT。
- getThread 用 desc+limit 取「最近 N 条」再反转为旧→新聊天序（asc+limit 会取到最旧的 N 条）。
- 真 Worktree bootstrap 需 `next dev` 或 `next typegen` 一次生成路由类型，否则 `tsc` 报 `LayoutProps` 不存在（fresh checkout 无 `.next/dev/types`）。
- 未跑登录态上传手测（401 路径已 headless 验证：curl 无会话 POST → 401）。

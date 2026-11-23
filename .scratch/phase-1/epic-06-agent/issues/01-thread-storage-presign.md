# 01: 会话存储 + R2 presign 上传
**What to build:** `features/agent/schema.ts`（agent_messages，spec B1）+ 聚合 + 迁移（env 注入方式见 Gotchas）；`queries.ts`：getThread(userId, bookId, limit)（userId 谓词）；`app/api/uploads/presign/route.ts`：POST {contentType, sizeBytes} → session 校验 → lib/storage assertUploadable + objectKey + presignPut → {key, publicUrl}；客户端 `features/agent/upload.ts`（client）：压缩可略、PUT 进度简化、返回 key；vitest 不需要（route 薄）。
**Blocked by:** —
**Bound by:** AD-1（presign 例外）, AD-6, AD-11；spec B1/B2
**Status:** ready-for-agent
- [ ] presign 无会话 401；类型/大小白名单生效（超限 4xx）
- [ ] object key 形如 u/<userId>/<uuid>.<ext>
- [ ] 迁移生成、npm run spec 绿

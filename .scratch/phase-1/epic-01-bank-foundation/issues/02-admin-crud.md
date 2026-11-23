# 02: 管理端——题库 CRUD 与标签管理
**What to build:** `/admin` 面（features/bank 的 admin 组件 + `app/(admin)/admin/page.tsx`）：题目表格（标题/年级/知识点/来源/操作：编辑占位、🖨️ 列印占位、下架=软删）、新增题目弹窗（标题/年级/知识点/Markdown 题干/答案/解析，调 createQuestion origin='official'）、标签管理（chip 列表+新增）。admin layout 复查 role（非 admin 显示无权限态）。全部走 Server Actions。
**Blocked by:** 01
**Bound by:** AD-1, AD-4, AD-9, AD-11；spec B4/B6/B8/B9
**Status:** done 2026-11-23 — 14253bc on epic/p1-01-bank-foundation
- [ ] 非 admin 访问 /admin 被 layout 复查拦下（服务端，非仅 UI 隐藏）
- [ ] 下架=软删（status='removed'），数据不物理消失
- [ ] 新增题目走 createQuestion，无第二写路径
- [ ] npm run spec 绿；手测清单（/admin 增、下架、标签新增）通过

## Comments

- 2026-11-23 (t02 agent): 管理員新增題目以 `visibility: 'public'` 寫入——學生端 /bank 只讀 public+active（ticket 03），官方內容須可瀏覽；FR-34 默認私人針對的是學生自建題，不影響此處。
- 2026-11-23 (t02 agent): `getUserDisplayNames` 一併落在 `features/auth/queries.ts`（與 `getUserRole` 同文件），ticket 03 的署名顯示直接消費，不再動 auth。
- 2026-11-23 (t02 agent): 編輯／🖨️列印為禁用佔位按鈕（title 註明隨後續 epic）；下架帶 confirm 提示。
- 2026-11-23 (t02 agent): 手測清單延後——worktree 無真實 DB/Google OAuth，無法登入真實 admin 賬號操作。已驗證：`npm run spec` 綠、`next build` 通過、dev server 冒煙（未帶會話訪問 /admin 得 307 → /login，proxy 門禁生效；layout role 復查為服務端代碼路徑，待 owner 有 DB 後按清單手測）。

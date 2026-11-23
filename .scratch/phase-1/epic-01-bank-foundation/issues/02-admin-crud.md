# 02: 管理端——题库 CRUD 与标签管理
**What to build:** `/admin` 面（features/bank 的 admin 组件 + `app/(admin)/admin/page.tsx`）：题目表格（标题/年级/知识点/来源/操作：编辑占位、🖨️ 列印占位、下架=软删）、新增题目弹窗（标题/年级/知识点/Markdown 题干/答案/解析，调 createQuestion origin='official'）、标签管理（chip 列表+新增）。admin layout 复查 role（非 admin 显示无权限态）。全部走 Server Actions。
**Blocked by:** 01
**Bound by:** AD-1, AD-4, AD-9, AD-11；spec B4/B6/B8/B9
**Status:** ready-for-agent
- [ ] 非 admin 访问 /admin 被 layout 复查拦下（服务端，非仅 UI 隐藏）
- [ ] 下架=软删（status='removed'），数据不物理消失
- [ ] 新增题目走 createQuestion，无第二写路径
- [ ] npm run spec 绿；手测清单（/admin 增、下架、标签新增）通过

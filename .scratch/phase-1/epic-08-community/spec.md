# Epic 08 spec — community-bank

已读：spine AD-9、PRD §4.9、bank 现状（votes 表已在，UI 未建；createQuestion 无 visibility 入参）、AGENTS.md。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `createQuestion` 输入新增可选 `share?: 'private'\|'public'`（默认 private）——服务端 zod 校验后落 visibility 列；origin/uploader/status 仍服务端裁定（AD-9 不变，见 epic.md 澄清） | FR-34 用户选择通路 |
| B2 | 手动录入弹窗：公開 toggle 激活（🔒 私人自用 / 🌍 公開分享到題庫，默认私人）→ importManual 透传 share | FR-34 |
| B3 | Agent 确认卡：私人/公開 mini-toggle 激活（Lane F 实现的卡片已预留 UI 位置）→ confirm 动作透传 | FR-34 双通路 |
| B4 | 公开题流转：visibility='public' + status='active' → 即出现在 bank 浏览（现查询已按此过滤，Lane A t03）——无需额外同步 | 现成查询 |
| B5 | 投票动作 `setVote(questionId, value)`：value∈{1,-1,0 切换取消}；official 题拒绝（服务端校验 origin）；一人一票 upsert；revalidate bank | FR-35、[A10] |
| B6 | bank 浏览页投票 UI：👍/👎 按钮对（official 显示「官方維護」无投票）+ 计数；myVote 高亮（listBankQuestions 需补 myVote 返回——additive 查询扩展） | FR-36 |
| B7 | vitest：setVote 边界（official 拒绝/切换取消/重复投票幂等） | 测试纪律 |

Slice: 01（createQuestion share 通路 + setVote 动作 + myVote 查询扩展 + vitest）→ 02（两处 toggle 接线 + bank 投票 UI）。

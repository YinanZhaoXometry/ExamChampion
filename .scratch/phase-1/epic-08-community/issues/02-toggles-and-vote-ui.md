# 02: toggle 接线 + 题库投票 UI
**What to build:** 手动录入弹窗公開/私人 toggle 激活（默认私人，透传 share）；Agent 确认卡 mini-toggle 激活（确认动作透传）；bank 浏览页投票 UI（👍/👎 + 计数 + myVote 高亮 + official「官方維護」）；公开题即时出现在题库（现查询已支持，回归验证即可）。
**Blocked by:** 01
**Bound by:** AD-1, AD-11; spec B2/B3/B4/B6
**Status:** ready-for-agent
- [ ] 两处 toggle 默认私人、透传生效（公开题在 bank 可见且署名）
- [ ] 投票 UI 与 setVote 接线（official 无投票）
- [ ] npm run spec 绿

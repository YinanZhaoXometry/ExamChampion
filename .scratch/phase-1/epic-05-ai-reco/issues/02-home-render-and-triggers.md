# 02: 首页快照渲染 + 埋点 + 触发点接线
**What to build:** 首页推荐区改造（spec B5）：读 recommendations 快照（rank 序）渲染；basis='ai' 卡标「AI 推薦」+ reason 行，basis='rule' 标「規則推薦」；加入學習本成功 → click 事件落库；渲染后 after() 批量 impression。触发点接线（spec B2，全部路由层组合、无 feature 反向边）：practice 页 recordAttempt 成功后第二动作调 recomputeRecommendations（revalidate 不阻塞）；goals 保存动作页同理；首页渲染快照缺失时 after() 重算。
**Blocked by:** 01
**Bound by:** AD-1, AD-11, AD-12；spec B2/B5
**Status:** ready-for-agent
- [ ] 首页渲染不等 LLM（只读快照 + after 重算）
- [ ] 三个触发点存在且经路由层（代码可见无 feature 反向 import）
- [ ] impression/click 落 reco_events
- [ ] npm run spec 绿

# 02: 首页快照渲染 + 埋点 + 触发点接线
**What to build:** 首页推荐区改造（spec B5）：读 recommendations 快照（rank 序）渲染；basis='ai' 卡标「AI 推薦」+ reason 行，basis='rule' 标「規則推薦」；加入學習本成功 → click 事件落库；渲染后 after() 批量 impression。触发点接线（spec B2，全部路由层组合、无 feature 反向边）：practice 页 recordAttempt 成功后第二动作调 recomputeRecommendations（revalidate 不阻塞）；goals 保存动作页同理；首页渲染快照缺失时 after() 重算。
**Blocked by:** 01
**Bound by:** AD-1, AD-11, AD-12；spec B2/B5
**Status:** ready-for-agent
- [x] 首页渲染不等 LLM（只读快照 + after 重算）
- [x] 三个触发点存在且经路由层（代码可见无 feature 反向 import）
- [x] impression/click 落 reco_events
- [x] npm run spec 绿

## Comments

- **渲染**：快照 rank 序 + bank.getQuestionsByIds 水合卡面（题干/标签；目标考点
  匹配路由层算）；已下架/消失题的快照行跳过（防御，快照只靠触发点重建）。
  快照缺失 → 规则序渲染（basis='rule'）+ after() 重算（B2③）。
- **revalidatePath 不在页面 after() 里调**：revalidatePath 仅限 Server
  Function/Route Handler；首页是动态渲染（每次请求重读 session），重算完成后
  下一次访问自然读新快照。server actions（saveGoalAction / recordAttemptAction）
  的 after() 完成重算后调 revalidatePath(home)——bust 客户端 router cache。
- **impression 对规则回退渲染也记**（M3/C2 需要对比 AI 重排 vs 规则序的基线，
  AD-12）；点击只在首页推荐卡「加入学习本」成功时记（AddToBookButton 新增可选
  onAdded 附带动作，bank 页用法不变、行为零变化）。
- **触发点①**：practice 页 `actions.ts` 组合 recordAttemptAction（recordAttempt
  + 重算第二动作）注入 PracticeClient prop（render-slot 同款纪律，practice 不
  反向 import goals）；**②** goals 保存经 home `actions.ts` saveGoalAction 注入
  GoalManager/GoalForm（新增可选 saveAction prop，缺省直连 feature 动作）——
  v1 只覆盖 create/update（delete/setRecent 不触发，Deferred）；**③** 首页
  after()。三个触发点重算都在 after() 离线跑，LLM 不阻塞响应（AD-12）。
- **Deferred**：快照过期 TTL（v1 只判缺失，attempt/goal 保存触发已足够新鲜）；
  reco_events 评估面板（B6 v1 只落库）。

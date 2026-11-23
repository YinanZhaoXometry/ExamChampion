# Epic 02 spec — settings-goals

Grill output。已读：spine（AD-3/11/12）、PRD §4.3、FR-14、AGENTS.md。

| # | 决策 | 理由 |
|---|---|---|
| B1 | `user_settings`：user 1:1（grade text, masteryThreshold int default 3, lightsWindow int default 8）；settings feature 所有 | FR-6/14、spine AD-8 阈值消费方 |
| B2 | `exam_goals`：`(id, user_id, name, date, goal_topics text[], is_recent)`；goal_topics 存**标签名数组**而非 FK——跨 feature FK 会把 bank 的表耦合进 goals schema（AD-11），名字在应用层经 bank.listTags 校验 | 简单、解耦；标签改名容忍 |
| B3 | 阈值 clamp 1–10、红绿灯窗口 clamp 5–10（zod + UI stepper 双侧） | FR-14、PRD §7 |
| B4 | 倒计时天数在**客户端**算（无时区坑：目标日为日期语义，`new Date(dateStr)` 本地即可） | 深度考量见 FR-8 |
| B5 | 规则预筛 = `goals/reco.ts` 导出 `ruleCandidates(userId)`：只调 `bank.index.ts` 导出（listBankQuestions + user 的掌握状态——practice 未建前仅按 未收录 排序，03 落地后由 epic 05 接 mastery 维度） | AD-11 单向依赖；分阶段接线 |
| B6 | 未设年级 → 推荐区显示"先去设定年级"引导（FR-9） | PRD |
| B7 | 首页 `/(user)/home`：目标 hero（最近目标倒计时+次近 chip）+ 推荐区（本 epic 读规则候选；快照归 epic 05）+ 学习本进度占位 | 原型为交互基线 |
| B8 | 根路径 `/` 登录后 redirect 到 `/home`（替换现落地占位页） | 现有代码衔接 |

Slice: issues/01（settings schema+actions+页）→ issues/02（goals 页+倒计时）→ issues/03（规则预筛+首页推荐区）。

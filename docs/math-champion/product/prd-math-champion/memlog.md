---
topic: 香港学生奥数智能学习系统 (Math Champion)
updated: 2026-11-22T23:10
---


- (event) BMad first-time setup in repo; initiative initiative-math-champion created and set active
- (decision) Intent=Create (from user's full draft), stakes=hobby/personal (PRD ~2 pages), working mode=Fast path
- (decision) 判分机制=学生对照答案自报对/错(v1不做AI自动判分)
- (decision) 掌握判定=母题及其变式连续3次正确即消灭,任一次错误重置连续计数,阈值可设置(默认3)
- (decision) 平台形态=响应式Web全端:桌面三栏(列表/主区/Agent),窄屏降级为抽屉+视图切换
- (decision) UI语言=繁體中文(题目内容语言不限)
- (event) 竞品调研完成:HK竞赛生态无同类轻量Web产品;错题→变式闭环在国内AI学习机已被验证但锁在硬件
- (decision) 列印模式纳入 v1:三入口选题→每题分别生成PDF(A4含作答区/批改栏)→家长批改计入红绿灯;屏幕作答渠道保留
- (decision) 题库社群贡献:用户收新题(手录/AI确认)可设公开/私人(默认私人),公开题按年级入库并署名上传者,其他用户可顶/踩(一人一票可改)
- (decision) 题库管理=网站管理人员专用独立界面,与学生端分离;学生端题库仅浏览/导入/投票
- (event) PRD draft updated: §1 roles rewritten, §4.2 separated, new §4.8 纸本练习(FR-29..32) + §4.9 社群贡献(FR-33..37), assumptions A6/A9/A10, counter-metric C4
- (event) 对账:原始草稿无重大缺口(FR-1唯一登录/FR-9规则式为有意收紧)
- (decision) 评审门(静默)findings已修:家长信任模型入A8+§4.8;FR-7目标带考点标签+FR-9可实现化;FR-23题目问题反馈入口(支撑C1);FR-25语义明确(全新变式+实时更新);自报真实性/UGC人工审核已注明;假设列表重排A1-A10并标注确认状态
- (decision) 开放项延后:OQ1题库冷启动(revisit=题库内容epic)/OQ2新一轮计时汇总(revisit=UX)/OQ3移出题加回(revisit=UX);owner=用户
- (event) PRD finalized (status:final, 2026-11-23)
- (change) FR-9/[A5]/非目标同步修订:推荐从纯规则式改为规则预筛+LLM重排混合式(用户裁决要AI);不变量=spine AD-12
- (change) FR-1 修订(用户裁决):登录从 Google 唯一改为 Google+邮箱密码双通道(密码>=8,无邮箱验证);演示账号 demo@mathchampion.app/demo1234 需求落地为 seed:demo 脚本

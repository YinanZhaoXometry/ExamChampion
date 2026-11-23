# Epic 08 — community-bank（社群贡献与投票）

Owner's ask (verbatim): “接下来开始规划所有的工作，并且开始并行开搞” — 2026-11-23。
Requirements source: PRD §4.9（FR-34..36），spine AD-9（visibility 列已存在）。

Status: claimed 2026-11-23（worktree 于 epic 06 合并后创建，branch epic/p1-08-community）

Scope: 公開/私人分享通路（手动录入 + Agent 确认卡）、题库顶/踩投票 UI 与动作。
Blocks: —。
Dev port: 3002（复用，与 07 串行）。

**AD-9 语义澄清（merger 记录）**：spine AD-9 服务端裁定的字段是
origin/uploader_id/status 三项（防伪造）；**visibility 是 FR-34 明文的用户选择**
（默认私人），不属于伪造面——createQuestion 输入因此新增可选 `share` 字段
（'private'|'public'，默认 private），服务端仍校验枚举并落库。此为对 Lane A
保守默认的有意放开，不改动 spine 原文（其 Rule 未列 visibility）。

# Epic 08 — community-bank（社群贡献与投票）

Owner's ask (verbatim): “接下来开始规划所有的工作，并且开始并行开搞” — 2026-11-23。
Requirements source: PRD §4.9（FR-34..36），spine AD-9（visibility 列已存在）。

Status: shipped 2026-11-23 — tickets t01 94dd582 / t02 21108b8（share 通路 + setVote + myVote + 投票 UI；51/51 測試）；admin 對話框 visibility→share 遷移留清理項；worktree + branch 已刪（merge 429db7e）

Scope: 公開/私人分享通路（手动录入 + Agent 确认卡）、题库顶/踩投票 UI 与动作。
Blocks: —。
Dev port: 3002（复用，与 07 串行）。

**AD-9 语义澄清（merger 记录）**：spine AD-9 服务端裁定的字段是
origin/uploader_id/status 三项（防伪造）；**visibility 是 FR-34 明文的用户选择**
（默认私人），不属于伪造面——createQuestion 输入因此新增可选 `share` 字段
（'private'|'public'，默认 private），服务端仍校验枚举并落库。此为对 Lane A
保守默认的有意放开，不改动 spine 原文（其 Rule 未列 visibility）。

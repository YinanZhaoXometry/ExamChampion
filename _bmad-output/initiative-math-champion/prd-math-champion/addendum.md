# Addendum — Math Champion PRD

本文件保存不适合放入 PRD 正文、但对下游（架构、UX、设计）有价值的深度内容。由 PRD 流程于 2026-11-22 整理。

## 1. 市场与竞品调研摘要（2026-11-22）

### 竞品一览

| 产品 | 定位 | AI 能力 | 定价参考 |
|---|---|---|---|
| Think Academy HK 學而思 | 香港 P1–S4 数学思维/奥数面授巨头，杯赛培训（香港盃/Think Cup） | 家长 App 有 P1–F6 全科題庫 + AI 智能練習；Thinkpal 学习机拍照解题 | 促销 ~HK$199/课（原价 ~HK$480） |
| AoPS / Beast Academy | 美国竞赛数学金标准，直播课+教材 | 无 AI 生成，人工授课 | AMC8 年课 ~US$2,180 |
| Math Academy | 全自动自适应掌握平台，间隔重复 | 算法自适应，无内容生成 | ~US$49/月 |
| Khan Academy + Khanmigo | 免费掌握式练习 | Khanmigo 苏格拉底式 AI ~US$4/月 | 注意：研究显示学生会走捷径直接要答案 |
| 洋蔥學園 | 内地课程动画课 | — | VIP 会员制；不对齐香港课程 |
| Komodo Math | 5–11 岁自适应练习 | — | ~US$15/月 |
| 内地 AI 学习机（作业帮/小猿/好未来 MathGPT/讯飞） | 拍照搜题 → 错题本 → 自动变式（错题约生成 3 道变式）→ 学情档案 | 与本项目"三策略变式"模式同构 | 硬件 HK$3,000+，内地课程体系 |
| Squirrel AI 松鼠AI | 细粒度知识图谱自适应 | 自研大模型，重基建 | — |
| Mathpix | 数学/手写 OCR 转 LaTeX/Markdown | API ~US$0.002/张 | 可作手写识别兜底 |

### HK 市场空位

香港竞赛生态（HKMO 由教育局×教大主办、HKIMO/奧冠、香港數學奧林匹克協會、香港盃、呈分試）完全是线下赛事 + 实体试卷 + 面授培训，无练习平台/软件产品。Think Academy 題庫专有且锁在其 App；内地学习机是错误课程体系 + 错误文字（简体）。

**结论**：Google OAuth + 学习本（播放列表隐喻）+ 拍照收录（human-in-the-loop）+ 三策略 AI 变式的轻量 Web 应用，指向真实空白。

### 对独立开发者的要点

1. 核心闭环（错题 → N 道变式 → 掌握追踪）已被内地头部学习机验证为标准配置——风险不在需求真伪，而在执行。
2. "收录 → 确认 → 学习本"的流程与拍照搜题的"直接给答案"相反；Khanmigo 的参与度数据警示 AI 直接给答案会破坏练习动机——本产品的 Agent 讲解应默认"先不出完整答案"或至少提供练习优先的交互（**待 UX 阶段决策**）。
3. 技术可行性：前沿 LLM 视觉模型大概率能单管线完成"OCR 提取 + 理解 + 出题"；Mathpix 是手写识别保真度的低成本兜底（~US$0.002/张）。均无需自研模型。
4. 不要复刻松鼠 AI 的知识图谱；按标签的掌握度 + 间隔重复即可支撑单人家庭场景。

## 2. 技术方向备忘（供 bmad-architecture 阶段，非需求）

- **富文本引擎**：Markdown 为源格式；图片/SVG/Mermaid/LaTeX 均为渲染层能力，需懒加载。
- **AI 管线（待架构定案）**：识题提取与变式生成可用同一多模态 LLM；出题质量保障（NFR-3）可考虑"生成后自检"二次校验步骤。
- **鉴权**：Google OAuth 单一来源；管理员白名单配置化（PRD `[A6]`）。
- **存储**：作答轨迹是高频写入、不可变追加（红绿灯），适合 append-only 设计。
- **响应式**：三栏 ↔ 抽屉/视图切换的双布局是 UX 规格重点（PRD NFR-1）。

## 3. 调研来源

- [Think Academy HK](https://hk.thethinkacademy.com)、[AoPS Online School](https://artofproblemsolving.com/school)、[Math Academy](https://www.mathacademy.com/how-it-works)、[EDB HKMO](https://www.edb.gov.hk/en/curriculum-development/kla/ma/res/sa/hkmo-index.html)、[Mathpix](https://mathpix.com/ocr)、[Komodo Math](https://komodomath.com/plans)、[mathshongkong.com](https://www.mathshongkong.com/5thmathscontest)

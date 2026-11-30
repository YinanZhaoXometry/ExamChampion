# Math Champion

Goal-driven Olympiad and school mathematics mastery system for Hong Kong students (P1–S6) and their parents.

## Language

### Practice & Mastery

**Mother Question（母題）**:
An original math problem in the system registry, serving as the fundamental anchor for tracking practice history and mastery across all its generated variations.
_Avoid_: Base problem, parent item, template

**Variant（變式題）**:
An AI-generated math problem derived from a Mother Question using numeric substitution, isomorphic framing, or advanced extension; answering it counts toward the Mother Question's trajectory.
_Avoid_: Sub-question, clone, spin-off

**Traffic Lights（紅綠燈）**:
The chronological append-only sequence of green (correct) and red (incorrect) attempt outcomes recorded against a Mother Question across both screen self-reporting and paper grading.
_Avoid_: Score history, answer log, status dots

**Mastery（消滅）**:
The state achieved when a student answers a Mother Question (or its Variants) correctly for N consecutive attempts (configurable threshold, default 3); any wrong attempt resets the streak, while once-achieved Mastery is retained until thresholds change.
_Avoid_: Completion, graduation, pass

**Print Session（列印練習）**:
A paper worksheet grouping selected Mother Questions for offline solving and parent grading, where each graded item records a Traffic Light attempt against its Mother Question.
_Avoid_: Paper test, PDF batch, worksheet job

### Curation & Guidance

**Study Book（學習本）**:
A student-curated collection of Mother Questions—analogous to a playlist—whose goal is achieving Mastery on every included Mother Question; removing a question from a Study Book preserves its Traffic Lights and Mastery history.
_Avoid_: Notebook, folder, error book, deck

**Question Extraction（識題提取）**:
The human-in-the-loop intake flow where uploaded images are parsed into candidate Mother Questions with answers, solutions, and suggested tags, entering a Study Book only upon explicit confirmation.
_Avoid_: OCR import, auto-ingest

**Question Bank（題庫）**:
The shared catalog of active public Mother Questions (official and community-shared), organized by Hong Kong grade and topic tags and rated via community up/down votes.
_Avoid_: Problem pool, repository, library

**Exam Goal（考試目標）**:
A target competition or school exam with a target date and optional focus topic tags; the single active ("recent") Exam Goal drives countdown tracking and topic prioritization.
_Avoid_: Milestone, study plan, target

**Recommendation Snapshot（推薦快照）**:
A student's materialized ranked shortlist of unmastered Mother Questions matching their grade and active Exam Goal topics, ordered by mastery priority and personalized with brief rationales.
_Avoid_: Feed, suggestion cache

**Learning Transition（學習狀態變更）**:
Any student action that advances or reshapes learning state—recording an attempt, grading a Print Session item, updating grade or Mastery threshold, changing Study Book membership, or modifying Exam Goals—along with its resulting Mastery and Recommendation Snapshot updates.
_Avoid_: Post-mutation hook, route wrapper, side-effect handler

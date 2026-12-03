import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { requireUser } from "@/features/auth/session";

import "./landing.css";

// A blocking route (Cache Components): the signed-in redirect reads the
// session, so nothing can show before it is known.
export const instant = false;

export const metadata: Metadata = {
  title: { absolute: "Exam Champion — 香港小學練習" },
};

/**
 * The landing page (phase 9 issue 04; owner, 2026-12-03): synapse's landing
 * posture on this product's own facts — the 三步循環 the 語文 side runs and
 * the two subjects it serves. A signed-in visitor goes straight to the app
 * (the List stays the app's front door, stage 3's ruling).
 */
export default async function LandingPage() {
  const user = await requireUser();
  if (user) {
    redirect("/list");
  }

  return (
    <div className="lp-root">
      <header className="lp-header">
        <div className="lp-container lp-header-inner">
          <Link href="/" className="lp-brand">
            <span className="lp-brand-mark">EC</span>
            <span className="lp-brand-name">Exam Champion</span>
          </Link>
          <Link href="/login" className="lp-login">
            登入
          </Link>
        </div>
      </header>

      <main>
        <section className="lp-hero lp-container">
          <p className="lp-eyebrow">香港小學 · 語文與數學</p>
          <h1>讓每一次練習，都長成本領</h1>
          <p>
            生字詞從字庫到練習紙再到批改，一個循環回到未會；數學題庫、學習本與紅綠燈，
            把「快會了」和「已掌握」看得清清楚楚。
          </p>
          <div className="lp-cta-row">
            <Link href="/login" className="lp-cta lp-cta-primary">
              免費開始
            </Link>
            <Link href="#how" className="lp-cta lp-cta-ghost">
              看看怎麼用
            </Link>
          </div>
        </section>

        <section id="how" className="lp-section lp-container">
          <div className="lp-section-head">
            <h2>三步一個循環</h2>
            <p>語文的生字詞記憶，靠「錄入 → 列印 → 批改」轉起來：批改說未會的，下一張練習紙再見。</p>
          </div>
          <div className="lp-grid">
            <div className="lp-card">
              <span className="lp-step-no">1</span>
              <h3>字庫</h3>
              <p>按年級錄入生字詞——單個或整批貼上。設好我的年級，字庫只看眼前這一級。</p>
            </div>
            <div className="lp-card">
              <span className="lp-step-no">2</span>
              <h3>列印練習紙</h3>
              <p>選詞、選抄寫或默寫、每字寫幾遍，A4 一頁排好；拼音逐格印在田字格上方，示範行下就是練習行。</p>
            </div>
            <div className="lp-card">
              <span className="lp-step-no">3</span>
              <h3>批改</h3>
              <p>孩子寫完，點錯的字——它們回到未會，等下一張紙；寫對的標成已會，字庫自己會瘦下來。</p>
            </div>
          </div>
        </section>

        <section className="lp-section lp-container">
          <div className="lp-section-head">
            <h2>兩個科目，一個地方</h2>
            <p>同一個帳號，同一側邊欄：語文管生字詞，數學管題庫與掌握。</p>
          </div>
          <div className="lp-grid">
            <div className="lp-card">
              <span className="lp-tag">語文</span>
              <h3>生字詞記憶</h3>
              <p>字庫按年級歸檔；抄寫紙有範字可照著寫，默寫紙只有拼音和提示，憑記憶寫。</p>
            </div>
            <div className="lp-card">
              <span className="lp-tag">數學</span>
              <h3>題庫與學習本</h3>
              <p>公開題庫按年級與知識點篩選（奧數自成一欄）；收進學習本，紅綠燈記住每一題的溫度。</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer lp-container">
        Exam Champion · 為香港小學家庭而做
      </footer>
    </div>
  );
}

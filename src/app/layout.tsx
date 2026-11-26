import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "字庫 | Exam Champion",
  description: "香港小學生字練習：生字詞字庫",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

// 會話路由按 Next 16 約定聲明為可阻塞（spec B8：根路徑只做分流）。
export const instant = false;

// 根路徑（spec B8）：登入後 redirect 到 /home（目標/倒計時/推薦），未登入去登入頁（FR-1）。
export default async function RootPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (session) redirect("/home");
  redirect("/login");
}

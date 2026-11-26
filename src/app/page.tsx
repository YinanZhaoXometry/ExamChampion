import { redirect } from "next/navigation";

// The one screen of stage 1 lives at /list (EXPERIENCE.md, Foundation).
export default function Home() {
  redirect("/list");
}

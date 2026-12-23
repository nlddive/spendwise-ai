import type { ReactNode } from "react";
import Shell from "@/components/Shell";
import "./globals.css";
export const metadata = { title: "SpendWise AI", description: "Track spending, set budgets and get AI insights on your month.", icons: { icon: "/favicon.svg" } };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}

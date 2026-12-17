import type { ReactNode } from "react";
import { PageTransitionShell } from "@/features/public-site/components/motion/PageTransitionShell";

export default function AuthTemplate({ children }: { children: ReactNode }) {
  return <PageTransitionShell>{children}</PageTransitionShell>;
}

import type { ReactNode } from "react";
import PregnancyPageLayout from "@/components/pregnancy/PregnancyPageLayout";

export default function Layout({ children }: { children: ReactNode }) {
    return <PregnancyPageLayout>{children}</PregnancyPageLayout>;
}

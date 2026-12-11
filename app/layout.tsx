import { Metadata } from "next";
import "./globals.css";
import "@/styles/tailwind/tailwind.theme.css"

import { pretendard, nanumSquareRound } from "@/styles/font/font";
import { cn } from "@/lib/utils";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { Suspense } from "react";
import AuthHydration from "@/components/auth/AuthHydration";


export const metadata: Metadata = {
  title: "NESTEP",
  description: "재밌게 공부하는 Next 16!",
  icons: { icon: "/assets/images/icons/nestep_main_icon.png" },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(pretendard.variable, nanumSquareRound.variable, "font-sans [scrollbar-gutter:stable]")}>
      {/* 모달이 body 스크롤을 잠가도 오른쪽 스크롤바 너비를 유지합니다. */}
      <body className="min-w-330 overflow-y-scroll font-pretendard">
        <ReactQueryProvider>
          <Suspense fallback={null}><AuthHydration /></Suspense>
          {children}
        </ReactQueryProvider>
      </body>
    </html>
  );
}

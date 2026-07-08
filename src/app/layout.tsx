import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "IELTS Prep",
  description: "Gamified IELTS exam prep study app",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={nunito.variable}>
      <body className="font-sans">
        <div className="min-h-screen bg-page flex flex-col lg:flex-row">
          <Sidebar />
          <main className="flex-1 min-w-0 min-h-screen overflow-y-auto flex justify-center">
            <div className="w-full max-w-[920px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 lg:pt-10 pb-20 lg:pb-[60px]">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
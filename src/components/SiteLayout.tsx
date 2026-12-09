import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FirstPartyAnalytics } from "@/components/FirstPartyAnalytics";
import { LangProvider } from "@/components/LangProvider";
import { HTML_LANG, type Lang } from "@/lib/i18n";

const META: Record<Lang, { title: string; description: string; og: string }> = {
  en: {
    title: "Radeon Arena - Run local LLMs on AMD Radeon",
    description:
      "Measured LLM inference speeds on AMD Radeon GPUs, the recipe behind each result, a desktop app that deploys a model for you, and an A2A assistant your agent can call.",
    og: "Local LLMs on AMD Radeon: leaderboard, recipes, Radeon Deploy Helper and an A2A assistant",
  },
  zh: {
    title: "Radeon Arena - 在 AMD Radeon 上跑本地大模型",
    description:
      "AMD Radeon 显卡上的大模型实测速度、每条结果的部署配方、替你把模型装好的桌面程序，以及给你的 agent 调用的 A2A 助手。",
    og: "AMD Radeon 本地大模型：榜单、部署配方、Radeon 部署助手和 A2A 助手",
  },
};

export function siteMetadata(lang: Lang): Metadata {
  const m = META[lang];
  return {
    metadataBase: new URL("https://radeon-arena.com"),
    title: m.title,
    description: m.description,
    keywords: ["local LLM", "LLM", "benchmark", "AMD", "Radeon", "ROCm", "RDNA", "vLLM", "llama.cpp", "deployment", "A2A", "API"],
    applicationName: "Radeon Arena",
    icons: { icon: "/icon.svg" },
    openGraph: {
      title: m.title,
      description: m.og,
      type: "website",
      locale: lang === "zh" ? "zh_CN" : "en_US",
    },
    twitter: { card: "summary", title: m.title, description: m.og },
  };
}

export function SiteLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={HTML_LANG[lang]}>
      <body className="min-h-screen flex flex-col">
        <LangProvider lang={lang}>
          <FirstPartyAnalytics />
          <Header lang={lang} />
          <main className="flex-1">{children}</main>
          <Footer lang={lang} />
        </LangProvider>
      </body>
    </html>
  );
}

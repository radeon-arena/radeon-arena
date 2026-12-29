import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AssistantButton } from "@/components/AssistantButton";
import { FirstPartyAnalytics } from "@/components/FirstPartyAnalytics";
import { LangProvider } from "@/components/LangProvider";
import { HTML_LANG, type Lang } from "@/lib/i18n";

const META: Record<Lang, { title: string; description: string; og: string }> = {
  en: {
    title: "Radeon Arena - Run AI locally on AMD Radeon",
    description:
      "Run AI models locally on AMD Radeon: a leaderboard of measured speeds, deployment recipes, a desktop app that sets a model up for you, and an A2A assistant your agent can call. Built on Radeon Arena measurements, official AMD documentation and community reports.",
    og: "Local AI on AMD Radeon: leaderboard, recipes, Radeon Deploy Helper and an A2A assistant",
  },
  zh: {
    title: "Radeon Arena - 在 AMD Radeon 上跑本地 AI",
    description:
      "在 AMD Radeon 上本地跑 AI 模型：实测速度榜单、部署配方、替你把模型装好的部署助手，以及给 agent 调用的 A2A 助手。信息来自 Radeon Arena 实测、AMD 官方资料和各社区。",
    og: "AMD Radeon 本地 AI：榜单、部署配方、Radeon 部署助手和 A2A 助手",
  },
};

export function siteMetadata(lang: Lang): Metadata {
  const m = META[lang];
  return {
    metadataBase: new URL("https://radeon-arena.com"),
    title: m.title,
    description: m.description,
    keywords: ["local AI", "local LLM", "LLM", "benchmark", "AMD", "Radeon", "ROCm", "RDNA", "vLLM", "llama.cpp", "deployment", "A2A", "API"],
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
          <AssistantButton lang={lang} />
        </LangProvider>
      </body>
    </html>
  );
}

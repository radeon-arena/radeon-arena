import type { Metadata } from "next";
import { t, type Lang } from "@/lib/i18n";
import { HandbookChat } from "@/components/handbook/HandbookChat";

// ROCm Assistant: a chat with ROCm-Handbook-27B, shared by /handbook and /zh/handbook.
// Facts behind this copy: the model card of ROCm-Handbook-27B and the lookup in front of it
// (the 1,704 questions and answers of the FAQ, AMD and framework documentation).

export function handbookMetadata(lang: Lang): Metadata {
  const title = t(lang, "ROCm Assistant - Radeon Arena", "ROCm 助手 - Radeon Arena");
  const description = t(
    lang,
    "Ask about AMD ROCm: installation, local LLMs, PyTorch, HIP, performance and choosing hardware. ROCm-Handbook-27B answers from the AMD ROCm community support FAQ and AMD documentation, and lists its sources.",
    "问 AMD ROCm 的问题：安装、本地大模型、PyTorch、HIP、性能和硬件选型。ROCm-Handbook-27B 依据 AMD ROCm 官方社区支持 FAQ 和 AMD 官方文档回答，并列出出处。",
  );
  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: lang === "zh" ? "zh_CN" : "en_US" },
    twitter: { card: "summary", title, description },
  };
}

export function HandbookView({ lang }: { lang: Lang }) {
  return <HandbookChat lang={lang} />;
}

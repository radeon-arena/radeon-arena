import { t, type Lang } from "@/lib/i18n";

// Same list as the support agent's GET /a2a/frameworks (radeon_mcp/a2a/frameworks.py).
// Shown on /agent and /local-helper.
export type Framework = { name: string; url: string; win: boolean; linux: boolean; en: string; zh: string };
export const FRAMEWORKS: Framework[] = [
  { name: "AMD Lemonade", url: "https://github.com/lemonade-sdk/lemonade", win: true, linux: true,
    en: "AMD's official local LLM server: one installer, llama.cpp on Vulkan or ROCm.",
    zh: "AMD 官方的本地大模型服务：一个安装包，后端是 Vulkan 或 ROCm 的 llama.cpp。" },
  { name: "llama.cpp", url: "https://github.com/ggml-org/llama.cpp", win: true, linux: true,
    en: "GGUF models on Vulkan or ROCm/HIP.", zh: "GGUF 模型，Vulkan 或 ROCm/HIP。" },
  { name: "Ollama", url: "https://github.com/ollama/ollama", win: true, linux: true,
    en: "Simple model pulls and a background service.", zh: "拉取模型简单，后台服务运行。" },
  { name: "LM Studio", url: "https://lmstudio.ai", win: true, linux: true,
    en: "Desktop app with a model browser and a local server.", zh: "桌面应用，带模型浏览和本地服务。" },
  { name: "vLLM", url: "https://github.com/vllm-project/vllm", win: false, linux: true,
    en: "ROCm containers; many concurrent requests.", zh: "ROCm 容器，适合多请求并发。" },
  { name: "SGLang", url: "https://github.com/sgl-project/sglang", win: false, linux: true,
    en: "ROCm containers with prefix caching.", zh: "ROCm 容器，带前缀缓存。" },
  { name: "Strata", url: "https://github.com/Niko1221/Strata", win: true, linux: true,
    en: "Its own engine for a few large models (Qwen3.8-Flash-Next, Qwen3.6-35B-A3B, Inkling-2-Mini and others); RX 7000/9000, Radeon AI PRO R9700, Strix Halo.",
    zh: "自带引擎，只跑少数几个大模型（Qwen3.8-Flash-Next、Qwen3.6-35B-A3B、Inkling-2-Mini 等）；RX 7000/9000、Radeon AI PRO R9700、Strix Halo。" },
  { name: "Radiance", url: "https://codeberg.org/StillDeadcode/radiance", win: false, linux: true,
    en: "AMD-only engine with its own kernels, serving .rad model files from one Docker image; RX 9000, Radeon AI PRO R9700, RX 7000 and Strix Halo. Which models run differs by GPU family.",
    zh: "只支持 AMD 显卡的推理引擎，自带内核，用一个 Docker 镜像运行 .rad 模型文件；RX 9000、Radeon AI PRO R9700、RX 7000、Strix Halo。能运行哪些模型因显卡系列而异。" },
];

export function FrameworkTable({ lang }: { lang: Lang }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="text-zinc-500">
          <tr className="border-b border-ink-700">
            <th className="py-2 pr-4 font-medium">{t(lang, "Framework", "框架")}</th>
            <th className="py-2 pr-4 font-medium">Windows</th>
            <th className="py-2 pr-4 font-medium">Linux</th>
            <th className="py-2 font-medium">{t(lang, "Notes", "说明")}</th>
          </tr>
        </thead>
        <tbody>
          {FRAMEWORKS.map((f) => (
            <tr key={f.name} className="border-b border-ink-700 align-top">
              <td className="py-3 pr-4 font-semibold text-zinc-50">
                <a href={f.url} className="hover:text-radeon-600 hover:underline">{f.name}</a>
              </td>
              <td className="py-3 pr-4 text-zinc-300">{f.win ? "✓" : "—"}</td>
              <td className="py-3 pr-4 text-zinc-300">{f.linux ? "✓" : "—"}</td>
              <td className="py-3 leading-6 text-zinc-400">{lang === "zh" ? f.zh : f.en}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

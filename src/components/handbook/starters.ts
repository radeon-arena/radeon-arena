// Topics and sample questions shown on an empty ROCm Assistant page. The questions are the kind the
// AMD ROCm community support FAQ answers (installation, local LLMs, frameworks, HIP, performance,
// hardware), so the first answer a visitor sees comes with sources.
import type { Lang } from "@/lib/i18n";
import { IconChip, IconGauge, IconLayers, IconPackage, IconServer, IconTerminal } from "./icons";

export type Topic = { key: string; icon: (p: { size?: number }) => JSX.Element; label: string; questions: string[] };

export function topics(lang: Lang): Topic[] {
  const zh = lang === "zh";
  return [
    {
      key: "install",
      icon: IconPackage,
      label: zh ? "安装与驱动" : "Installing ROCm",
      questions: zh
        ? ["Ubuntu 24.04 怎么安装 ROCm？", "怎么确认 ROCm 装好了、GPU 能被识别？", "Windows 上怎么用 ROCm？要装哪些东西？"]
        : ["How do I install ROCm on Ubuntu 24.04?", "How do I check that ROCm is installed and sees my GPU?", "How do I use ROCm on Windows?"],
    },
    {
      key: "llm",
      icon: IconServer,
      label: zh ? "本地大模型" : "Local LLMs",
      questions: zh
        ? ["Strix Halo 上怎么让 GPU 用更多内存跑大模型？", "RX 9070 XT 跑 llama.cpp，用 ROCm 还是 Vulkan 更快？", "两张 R9700 用 vLLM 跑多卡要注意什么？"]
        : [
            "How do I give the GPU more memory for large models on Strix Halo?",
            "llama.cpp on an RX 9070 XT: is ROCm or Vulkan faster?",
            "What should I watch for when running vLLM on two R9700 cards?",
          ],
    },
    {
      key: "frameworks",
      icon: IconLayers,
      label: zh ? "PyTorch 与框架" : "PyTorch and frameworks",
      questions: zh
        ? ["怎么安装支持 ROCm 的 PyTorch？", "torch.cuda.is_available() 返回 False 怎么排查？", "Windows 上怎么用 AMD 显卡跑 ComfyUI？"]
        : [
            "How do I install PyTorch for ROCm?",
            "torch.cuda.is_available() returns False. What should I check?",
            "How do I run ComfyUI on an AMD GPU under Windows?",
          ],
    },
    {
      key: "hip",
      icon: IconTerminal,
      label: zh ? "HIP 编程" : "HIP programming",
      questions: zh
        ? ["CUDA 代码怎么迁移到 HIP？", "hipify-perl 和 hipify-clang 怎么选？", "HIP 程序报 invalid device function 是什么原因？"]
        : ["How do I port CUDA code to HIP?", "hipify-perl or hipify-clang: which should I use?", "What causes \"invalid device function\" in a HIP program?"],
    },
    {
      key: "perf",
      icon: IconGauge,
      label: zh ? "性能与调优" : "Performance",
      questions: zh
        ? ["怎么用 rocprof 看 GPU 内核耗时？", "vLLM 在 AMD 显卡上有哪些常用调优参数？", "推理时 GPU 利用率低，可以从哪些方面查？"]
        : ["How do I time GPU kernels with rocprof?", "Which vLLM settings matter most on AMD GPUs?", "GPU utilization is low during inference. Where do I start?"],
    },
    {
      key: "hardware",
      icon: IconChip,
      label: zh ? "硬件选型" : "Choosing hardware",
      questions: zh
        ? ["跑 27B 的模型，R9700 和 W7900 怎么选？", "Ryzen AI Max+ 395 128GB 能跑多大的模型？", "哪些 Radeon 显卡支持 ROCm？"]
        : ["R9700 or W7900 for a 27B model?", "How large a model can a Ryzen AI Max+ 395 with 128 GB run?", "Which Radeon GPUs does ROCm support?"],
    },
  ];
}

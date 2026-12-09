// Model owner ("brand") and canonical model name for the leaderboard navigator.
//
// Brand = the organisation that publishes the official model on Hugging Face / ModelScope,
// never the repo the weights were downloaded from (unsloth, bartowski, ggml-org, cyankiwi …
// only repackage) and never a guess from the model name. Each model is listed in OFFICIAL
// with its official repo; checked against the Hugging Face and ModelScope APIs on 2026-12-07.
// A model missing from the table shows under "Unlisted" until someone adds it here.

export type Brand = {
  id: string;
  /** Hugging Face organisation */
  hf: string;
  /** ModelScope organisation, when the owner publishes there */
  ms?: string;
  zh: string;
  en: string;
  color: string;
};

const BRANDS: Record<string, Brand> = {
  qwen: { id: "qwen", hf: "Qwen", ms: "Qwen", zh: "Qwen（阿里通义）", en: "Qwen (Alibaba)", color: "#615ced" },
  deepseek: { id: "deepseek", hf: "deepseek-ai", ms: "deepseek-ai", zh: "DeepSeek", en: "DeepSeek", color: "#4d6bfe" },
  zai: { id: "zai", hf: "zai-org", ms: "ZhipuAI", zh: "智谱 Z.ai", en: "Z.ai (Zhipu)", color: "#3859ff" },
  xiaomi: { id: "xiaomi", hf: "XiaomiMiMo", ms: "XiaomiMiMo", zh: "小米 MiMo", en: "Xiaomi MiMo", color: "#ff6900" },
  openbmb: { id: "openbmb", hf: "openbmb", ms: "OpenBMB", zh: "面壁智能 OpenBMB", en: "OpenBMB", color: "#e11d48" },
  inclusionai: { id: "inclusionai", hf: "inclusionAI", ms: "inclusionAI", zh: "蚂蚁 inclusionAI", en: "inclusionAI (Ant Group)", color: "#1677ff" },
  tencent: { id: "tencent", hf: "tencent", ms: "Tencent-Hunyuan", zh: "腾讯混元", en: "Tencent Hunyuan", color: "#0052d9" },
  stepfun: { id: "stepfun", hf: "stepfun-ai", ms: "stepfun-ai", zh: "阶跃星辰 StepFun", en: "StepFun", color: "#0ea5e9" },
  liquid: { id: "liquid", hf: "LiquidAI", ms: "LiquidAI", zh: "Liquid AI", en: "Liquid AI", color: "#6d28d9" },
  thinkingmachines: { id: "thinkingmachines", hf: "thinkingmachines", ms: "thinkingmachines", zh: "Thinking Machines", en: "Thinking Machines", color: "#111827" },
  google: { id: "google", hf: "google", ms: "google", zh: "Google", en: "Google", color: "#4285f4" },
  ibm: { id: "ibm", hf: "ibm-granite", ms: "ibm-granite", zh: "IBM Granite", en: "IBM Granite", color: "#0f62fe" },
  meta: { id: "meta", hf: "meta-llama", zh: "Meta", en: "Meta", color: "#0668e1" },
  nvidia: { id: "nvidia", hf: "nvidia", zh: "NVIDIA", en: "NVIDIA", color: "#76b900" },
  ornith: { id: "ornith", hf: "ornith-ai", ms: "ornith-ai", zh: "Ornith AI", en: "Ornith AI", color: "#0d9488" },
  ukisai: { id: "ukisai", hf: "ukisai", ms: "ukisai", zh: "ukisai", en: "ukisai", color: "#db2777" },
};

export const UNLISTED_BRAND: Brand = { id: "unlisted", hf: "", zh: "未登记", en: "Unlisted", color: "#71717a" };

// canonical model (lower case) -> [brand id, official Hugging Face repo]
const OFFICIAL: Record<string, [string, string]> = {
  "qwen3-4b": ["qwen", "Qwen/Qwen3-4B"],
  "qwen3-8b": ["qwen", "Qwen/Qwen3-8B"],
  "qwen3-14b": ["qwen", "Qwen/Qwen3-14B"],
  "qwen3-32b": ["qwen", "Qwen/Qwen3-32B"],
  "qwen3-30b-a3b": ["qwen", "Qwen/Qwen3-30B-A3B"],
  "qwen3.6-27b": ["qwen", "Qwen/Qwen3.6-27B"],
  "qwen3.6-35b-a3b": ["qwen", "Qwen/Qwen3.6-35B-A3B"],
  "qwen3.8-27b": ["qwen", "Qwen/Qwen3.8-27B"],
  "qwen3.8-flash-next": ["qwen", "Qwen/Qwen3.8-Flash-Next"],
  // ISTA-DASLab's coding-calibrated quantisation of the official model (base_model Qwen/Qwen3.8-Flash-Next)
  "qwen3.8-flash-next-coder": ["qwen", "Qwen/Qwen3.8-Flash-Next"],
  "qwen4-35b-a3b": ["qwen", "Qwen/Qwen4-35B-A3B"],
  // a fine-tune published by ukisai (base_model Qwen/Qwen3.8-Flash-Next): ukisai owns it
  "swift-1.5-qwen3.8-flash-next": ["ukisai", "ukisai/Swift1.5-Qwen3.8-Flash-Next"],
  "deepseek-v4-flash-0731": ["deepseek", "deepseek-ai/DeepSeek-V4-Flash-0731"],
  "glm-5.3-flash": ["zai", "zai-org/GLM-5.3-Flash"],
  "mimo-v2.5": ["xiaomi", "XiaomiMiMo/MiMo-V2.5"],
  "mimo-v2.6-distill-qwen-9b": ["xiaomi", "XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B"],
  "mimo-v2.6-flash-rl": ["xiaomi", "XiaomiMiMo/MiMo-V2.6-Flash-RL"],
  "minicpm-v-4.7-1b": ["openbmb", "openbmb/MiniCPM-V-4.7-1B"],
  "minicpm-v-4.7-35b-a3b": ["openbmb", "openbmb/MiniCPM-V-4.7-35B-A3B"],
  "minicpm5-2b": ["openbmb", "openbmb/MiniCPM5-2B"],
  "minicpm5-15b-a2.5b": ["openbmb", "openbmb/MiniCPM5-15B-A2.5B"],
  "ling-3.0-flash": ["inclusionai", "inclusionAI/Ling-3.0-flash"],
  "ling-3.0-tiny": ["inclusionai", "inclusionAI/Ling-3.0-tiny"],
  "hy4-flash": ["tencent", "tencent/Hy4-flash"],
  "step-3.5-flash": ["stepfun", "stepfun-ai/Step-3.5-Flash"],
  "lfm2.5-24b-a2b": ["liquid", "LiquidAI/LFM2.5-24B-A2B"],
  "lfm3-1.7b": ["liquid", "LiquidAI/LFM3-1.7B"],
  "inkling-2-mini": ["thinkingmachines", "thinkingmachines/Inkling-2-Mini"],
  "gemma-4-26b-a4b-it": ["google", "google/gemma-4-26B-A4B-it"],
  "gemma-4-31b-it": ["google", "google/gemma-4-31B-it"],
  "diffusiongemma-26b-a4b-it": ["google", "google/diffusiongemma-26B-A4B-it"],
  "granite-4.2-8b": ["ibm", "ibm-granite/granite-4.2-8b"],
  "granite-4.2-30b": ["ibm", "ibm-granite/granite-4.2-30b"],
  "llama-3.1-8b-instruct": ["meta", "meta-llama/Llama-3.1-8B-Instruct"],
  "nvidia-nemotron-3.5-bolt-74b-a9b": ["nvidia", "nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB"],
  "nvidia-nemotron-3.5-bolt-e4b": ["nvidia", "nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-BF16"],
  "nvidia-nemotron-3.5-lightning-30b-a3b": ["nvidia", "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16"],
  "nvidia-nemotron-3.5-super-vl-120b-a12b": ["nvidia", "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16"],
  "ornith-1.5-35b-a3b": ["ornith", "ornith-ai/Ornith-1.5-35B-A3B"],
  // Strata packs carry no weights repo in the snapshot, only their display name
  "tencent hy4-flash": ["tencent", "tencent/Hy4-flash"],
  "swift 1.5 (qwen3.8-flash-next)": ["ukisai", "ukisai/Swift1.5-Qwen3.8-Flash-Next"],
};

// Packaging / quantisation suffixes third-party repos add to the model name.
const SUFFIXES = [
  /-gguf(-.*)?$/i,
  /-strata$/i,
  /-mtp$/i,
  /-fp8$/i,
  /-awq-(4bit|int4)$/i,
  /-quark-w8a8-int8$/i,
  /-int4-mixed-autoround$/i,
  /-iq8r-rtn$/i,
  /-iqr-v\d+$/i,
  /-gyro$/i,
];

/** Canonical model name from the weights repo (falls back to the entry's model name). */
export function canonicalModel(modelFullPath: string, modelName: string): string {
  let base = (modelFullPath.split("/").filter(Boolean).pop() || modelName).trim();
  if (!base) base = modelName;
  base = base.replace(/-GSQ-RCO/i, "");
  let prev = "";
  while (prev !== base) {
    prev = base;
    for (const re of SUFFIXES) base = base.replace(re, "");
  }
  return base;
}

/** Case-insensitive key so "gemma-4-26b-a4b-it" and "gemma-4-26B-A4B-it" are one model. */
export function modelKey(model: string): string {
  return model.toLowerCase();
}

/** Official owner of a canonical model, from the verified table. */
export function brandOf(model: string): Brand {
  const hit = OFFICIAL[modelKey(model)];
  return hit ? BRANDS[hit[0]] ?? UNLISTED_BRAND : UNLISTED_BRAND;
}

/** Official Hugging Face repo of a canonical model, if listed. */
export function officialRepo(model: string): string | undefined {
  return OFFICIAL[modelKey(model)]?.[1];
}

// Official repo -> release date: the day the publisher created the repo on Hugging Face
// (`createdAt` from the Hugging Face API, read on 2026-12-09).
const RELEASED: Record<string, string> = {
  "meta-llama/Llama-3.1-8B-Instruct": "2024-07-18",
  "Qwen/Qwen3-4B": "2025-04-27",
  "Qwen/Qwen3-8B": "2025-04-27",
  "Qwen/Qwen3-14B": "2025-04-27",
  "Qwen/Qwen3-30B-A3B": "2025-04-27",
  "Qwen/Qwen3-32B": "2025-04-27",
  "stepfun-ai/Step-3.5-Flash": "2026-02-01",
  "google/gemma-4-31B-it": "2026-03-11",
  "google/gemma-4-26B-A4B-it": "2026-03-11",
  "Qwen/Qwen3.6-35B-A3B": "2026-04-15",
  "Qwen/Qwen3.6-27B": "2026-04-21",
  "XiaomiMiMo/MiMo-V2.5": "2026-04-27",
  "google/diffusiongemma-26B-A4B-it": "2026-06-09",
  "deepseek-ai/DeepSeek-V4-Flash-0731": "2026-07-31",
  "nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16": "2026-08-01",
  "inclusionAI/Ling-3.0-flash": "2026-08-02",
  "Qwen/Qwen3.8-27B": "2026-08-05",
  "ibm-granite/granite-4.2-8b": "2026-08-07",
  "ibm-granite/granite-4.2-30b": "2026-08-07",
  "inclusionAI/Ling-3.0-tiny": "2026-08-10",
  "ornith-ai/Ornith-1.5-35B-A3B": "2026-08-18",
  "Qwen/Qwen3.8-Flash-Next": "2026-08-24",
  "zai-org/GLM-5.3-Flash": "2026-08-25",
  "openbmb/MiniCPM5-2B": "2026-09-06",
  "XiaomiMiMo/MiMo-V2.6-Flash-RL": "2026-09-21",
  "XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B": "2026-09-21",
  "ukisai/Swift1.5-Qwen3.8-Flash-Next": "2026-09-22",
  "nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-BF16": "2026-10-05",
  "openbmb/MiniCPM-V-4.7-1B": "2026-10-06",
  "openbmb/MiniCPM-V-4.7-35B-A3B": "2026-10-07",
  "nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB": "2026-10-07",
  "LiquidAI/LFM2.5-24B-A2B": "2026-10-12",
  "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16": "2026-10-12",
  "LiquidAI/LFM3-1.7B": "2026-10-23",
  "thinkingmachines/Inkling-2-Mini": "2026-11-17",
  "tencent/Hy4-flash": "2026-11-17",
  "openbmb/MiniCPM5-15B-A2.5B": "2026-11-18",
  "Qwen/Qwen4-35B-A3B": "2026-12-03",
};

/** Release date (YYYY-MM-DD) of a canonical model's official repo; "" when unlisted. */
export function releasedAt(model: string): string {
  const repo = officialRepo(model);
  return (repo && RELEASED[repo]) || "";
}

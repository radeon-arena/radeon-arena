// Model brand / canonical model name for the leaderboard navigator.
//
// Entries carry either a curated model name ("Qwen4-35B-A3B") or a recipe-derived one
// ("qwen3-6-27b-q4-k-m"), and a weights repo ("unsloth/Qwen3.6-27B-GGUF"). The canonical
// model comes from the repo name with packaging/quantisation suffixes removed, so every
// quantisation and engine of one model lands under the same chip.

export type Brand = { id: string; zh: string; en: string; color: string };

// Order = display order when counts tie. First match wins, so fine-tunes named after a
// base model (MiMo distilled from Qwen) must come before the base brand.
const BRANDS: (Brand & { re: RegExp })[] = [
  { id: "xiaomi", zh: "小米 MiMo", en: "Xiaomi MiMo", color: "#ff6900", re: /mimo/i },
  { id: "qwen", zh: "阿里通义 Qwen", en: "Qwen (Alibaba)", color: "#615ced", re: /qwen|swift-1\.5/i },
  { id: "deepseek", zh: "DeepSeek", en: "DeepSeek", color: "#4d6bfe", re: /deepseek/i },
  { id: "zhipu", zh: "智谱 GLM", en: "Zhipu GLM", color: "#3859ff", re: /glm/i },
  { id: "google", zh: "Google Gemma", en: "Google Gemma", color: "#4285f4", re: /gemma/i },
  { id: "meta", zh: "Meta Llama", en: "Meta Llama", color: "#0668e1", re: /llama-?\d/i },
  { id: "thinkingmachines", zh: "Thinking Machines", en: "Thinking Machines", color: "#111827", re: /inkling/i },
  { id: "tencent", zh: "腾讯混元 Hy", en: "Tencent Hy", color: "#0052d9", re: /\bhy\d|hunyuan/i },
  { id: "nvidia", zh: "NVIDIA Nemotron", en: "NVIDIA Nemotron", color: "#76b900", re: /nemotron/i },
  { id: "ibm", zh: "IBM Granite", en: "IBM Granite", color: "#0f62fe", re: /granite/i },
  { id: "liquid", zh: "Liquid AI", en: "Liquid AI", color: "#6d28d9", re: /\blfm\d/i },
  { id: "ant", zh: "蚂蚁百灵 Ling", en: "inclusionAI Ling", color: "#1677ff", re: /\bling-\d/i },
  { id: "openbmb", zh: "面壁 MiniCPM", en: "OpenBMB MiniCPM", color: "#e11d48", re: /minicpm/i },
  { id: "stepfun", zh: "阶跃星辰 Step", en: "StepFun Step", color: "#0ea5e9", re: /\bstep-\d/i },
];

export const OTHER_BRAND: Brand = { id: "other", zh: "其他", en: "Other", color: "#71717a" };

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
  if (base.startsWith("/") || !base) base = modelName;
  base = base.replace(/-GSQ-RCO/i, "");
  let prev = "";
  while (prev !== base) {
    prev = base;
    for (const re of SUFFIXES) base = base.replace(re, "");
  }
  return base;
}

export function brandOf(model: string): Brand {
  const hit = BRANDS.find((b) => b.re.test(model));
  return hit ? { id: hit.id, zh: hit.zh, en: hit.en, color: hit.color } : OTHER_BRAND;
}

/** Case-insensitive key so "gemma-4-26b-a4b-it" and "gemma-4-26B-A4B-it" are one model. */
export function modelKey(model: string): string {
  return model.toLowerCase();
}

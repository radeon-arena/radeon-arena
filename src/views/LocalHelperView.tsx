import Link from "next/link";
import type { Metadata } from "next";
import { lp, t, type Lang } from "@/lib/i18n";

// Product page for Radeon Deploy Helper, the Windows and Linux app that deploys local
// LLMs through a chat with the Radeon Arena support agent. Shared by
// /local-helper and /zh/local-helper.

// The packages come from the GitHub Release built by CI and are uploaded next to
// the static site under /downloads/. Update these values together with the files.
export const HELPER_INSTALLER = {
  version: "0.3.0",
  file: "RadeonLocalHelper-Setup-0.3.0.exe",
  sizeMB: "4.5",
  sha256: "0a32c26ccf1113ddddb335d2298f023184e82c719dfa4374284ca8dbe9158ead",
};
export const HELPER_LINUX = {
  file: "RadeonLocalHelper-0.3.0-linux-x86_64.tar.gz",
  sizeMB: "5.2",
  sha256: "53fc80f8719316b18b96b28859d0ad3bf915c2f5a8c0f0b1c31189e46684a40c",
};

export function localHelperMetadata(lang: Lang): Metadata {
  const title = t(lang, "Radeon Deploy Helper - Radeon Arena", "Radeon 部署助手 - Radeon Arena");
  const description = t(
    lang,
    "A Windows and Linux app that deploys local LLMs on AMD GPUs through a chat: it recommends a framework and model, runs each step on your PC after you confirm, and ends with a local OpenAI-compatible endpoint.",
    "在 Windows 和 Linux 上用对话部署本地大模型：推荐框架和模型，经你确认后在本机逐步执行，最后得到本机 OpenAI 兼容地址。",
  );
  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: lang === "zh" ? "zh_CN" : "en_US" },
    twitter: { card: "summary", title, description },
  };
}

type Item = { title: string; body: string };

// Same list as the support agent's GET /a2a/frameworks (radeon_mcp/a2a/frameworks.py).
type Framework = { name: string; url: string; win: boolean; linux: boolean; en: string; zh: string };
const FRAMEWORKS: Framework[] = [
  { name: "AMD Lemonade", url: "https://github.com/lemonade-sdk/lemonade", win: true, linux: true,
    en: "AMD's local LLM server; recommended first on Windows with Radeon or Ryzen AI.",
    zh: "AMD 的本地大模型服务；Windows 上有 Radeon 或 Ryzen AI 时优先推荐。" },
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
];

function features(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        {
          title: "要推荐，直接给推荐",
          body: "说“推荐几个写代码的模型”，直接给出至少 3 个：模型、量化、大小、本机实测速度和适合的框架。Windows 上框架优先推荐 AMD Lemonade。",
        },
        {
          title: "只给推荐，由你决定",
          body: "没说框架和模型时，先选框架，再选模型，推荐的排在前面；也可以直接说别的，助手查过后给结论。运行方式、安装目录这些要你定的事，写方案前先问你。",
        },
        {
          title: "每条命令先给你看",
          body: "方案按目标分 3–5 步，每步一行，点开看命令、预期和风险；确认一次后才在本机按顺序执行。方案给出后可以继续提问，只回答问题，不会重出方案。",
        },
        {
          title: "执行进度像待办一样打勾",
          body: "开始执行后，输入框上方显示待办，逐项打勾。需要你本人操作的步骤会停下来等你；某步失败，带上报错调用 Radeon Arena A2A 分析，可执行修复、重试或跳过。",
        },
        {
          title: "部署完直接能用",
          body: "最后给出本机 OpenAI 兼容地址、模型名和 API Key，并发一次测试请求确认能回复。服务连同部署记录登记在“本地服务”页，可查看状态、复制地址或停止。",
        },
        {
          title: "移除和更换，也在对话里说",
          body: "比如“把这个模型删掉，框架留着”或“换成 vLLM”。助手按部署记录给出移除或更换方案，只动你要求的部分，同样确认后执行。",
        },
        {
          title: "问速度给数字，来源放最后",
          body: "问速度一定给出数字：有实测用实测，没有就按显存带宽估算并说明依据。回复简短分条，只写查到的内容，来源统一列在每一轮最下面。",
        },
        {
          title: "历史对话，可重试可分支",
          body: "对话保存在本机，可随时打开继续。每条回复可停止、重试、复制、从这里分支或恢复到此前的检查点。",
        },
        {
          title: "中英文、主题，可用自己的模型",
          body: "界面和回复可选中文或英文，6 套主题可切换。驱动对话的模型默认用 Radeon Arena 在线模型，也可以填自己的 OpenAI 兼容地址和 Key。",
        },
      ]
    : [
        {
          title: "Ask for a recommendation, get one",
          body: "Say “recommend some coding models” and it names at least three, with quantization, size, measured speed on your PC and the framework that fits. On Windows it puts AMD Lemonade first.",
        },
        {
          title: "It recommends, you decide",
          body: "If you have not named a framework or model, pick a framework, then a model, with the recommended ones first; or name anything else and the agent looks into it. Choices that are yours, such as how to run it and where to install, are asked before the plan is written.",
        },
        {
          title: "You see every command first",
          body: "The plan has 3–5 steps, one line each; expand a step to see its command, expected result and risk. Nothing runs until you confirm once; then the steps run in order. Questions after the plan get answers, not a new plan.",
        },
        {
          title: "Progress checks off like a to-do list",
          body: "While it runs, a to-do list above the input box checks off each step. Steps only you can do pause until you are done. If a step fails, the helper calls the Radeon Arena A2A with the error; run the fix, retry, or skip.",
        },
        {
          title: "Ready to use at the end",
          body: "You get a local OpenAI-compatible URL, model name and API key, checked with a test request. Services and their deployment records are listed on the Local services page, where you can see their status, copy the URL, or stop them.",
        },
        {
          title: "Remove or switch in the chat too",
          body: "Say “delete this model but keep the framework” or “switch to vLLM”. The agent writes a removal or switch plan from the deployment records, touches only what you asked for, and runs it after you confirm.",
        },
        {
          title: "Speed questions get numbers",
          body: "Ask about speed and you get a number: measured when available, otherwise estimated from memory bandwidth with the basis stated. Replies are short and only state what was found; sources go at the end of each turn.",
        },
        {
          title: "History, retry and branches",
          body: "Conversations are saved on your PC and can be reopened. Each reply can be stopped, retried, copied, branched from, or restored to an earlier checkpoint.",
        },
        {
          title: "English or Chinese, themes, your own model",
          body: "The app and replies are in English or Chinese, with six themes. The chat runs on a Radeon Arena online model by default; you can use your own OpenAI-compatible URL and key instead.",
        },
      ];
}

function steps(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        { title: "下载并安装", body: "Windows：运行安装包，先选语言，同意使用条款，再选安装位置。Linux：解压后运行 ./install.sh。都按当前用户安装，不需要管理员权限。" },
        { title: "用 GitHub 登录 Radeon Arena", body: "登录在程序弹出的窗口里完成，不用另开浏览器。" },
        { title: "在 Assistant 里说出需求", body: "比如“想在这台电脑上跑一个写代码的模型”，然后按推荐一步步选。" },
      ]
    : [
        { title: "Download and install", body: "Windows: run the installer, choose a language, accept the terms of use and pick where to install. Linux: unpack the archive and run ./install.sh. Both install for the current user, without administrator rights." },
        { title: "Sign in to Radeon Arena with GitHub", body: "Sign-in happens in a window the app opens; no separate browser needed." },
        { title: "Tell the Assistant what you want", body: "For example, “I want to run a coding model on this PC”, then follow the recommendations." },
      ];
}

function notes(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        { title: "系统", body: "Windows 10 或 11，64 位，界面用系统自带的 Microsoft Edge 打开；或 Linux x86_64（glibc 2.35 及以上，如 Ubuntu 22.04+），界面用 Chrome、Chromium、Edge 或 Brave 打开。" },
        { title: "显卡", body: "AMD Radeon 独立显卡，或 Ryzen AI / Strix Halo 集成显卡。" },
        { title: "网络", body: "登录和对话走系统代理（Windows 系统设置，Linux 为 https_proxy 等环境变量）。方案里的模型从 Hugging Face 下载，本机连不上时会问你改用 hf-mirror.com、魔搭，还是仍用原地址。" },
        { title: "需要管理员的步骤", body: "Windows 上请以管理员身份运行本程序再执行；Linux 上需要 sudo 的步骤由你在终端执行，程序不代你输入密码。" },
        { title: "安装包未签名", body: "Windows 可能提示“Windows 已保护你的电脑”，点“更多信息”，再点“仍要运行”。下载后可以用下面的 SHA-256 核对。" },
        { title: "卸载", body: "Windows 在系统设置里卸载，Linux 运行 ~/.local/lib/RadeonLocalHelper/uninstall.sh。卸载时会停止它启动的服务；下载的模型和数据默认保留。" },
        { title: "数据", body: "你的需求、本机硬件配置和执行结果会发给 Radeon Arena 支持助手，用来给出方案和修复办法。详见隐私政策。" },
      ]
    : [
        { title: "System", body: "Windows 10 or 11, 64-bit; the app opens in Microsoft Edge, which comes with Windows. Or Linux x86_64 (glibc 2.35 or later, such as Ubuntu 22.04+); the app opens in Chrome, Chromium, Edge or Brave." },
        { title: "GPU", body: "An AMD Radeon discrete GPU, or Ryzen AI / Strix Halo integrated graphics." },
        { title: "Network", body: "Sign-in and chat go through the system proxy (Windows settings; https_proxy and similar variables on Linux). Models in a plan download from Hugging Face; if this PC cannot reach it, you are asked whether to use hf-mirror.com, ModelScope, or keep the original address." },
        { title: "Steps that need admin rights", body: "On Windows, run the app as administrator for those steps. On Linux, steps that need sudo are run by you in a terminal; the app never types your password." },
        { title: "The installer is not signed yet", body: "Windows may say “Windows protected your PC”. Click “More info”, then “Run anyway”. You can check the download against the SHA-256 below." },
        { title: "Uninstalling", body: "Uninstall from Windows Settings, or on Linux run ~/.local/lib/RadeonLocalHelper/uninstall.sh. Uninstalling stops the services it started. Downloaded models and data are kept by default." },
        { title: "Data", body: "Your request, your PC's hardware configuration and step results are sent to the Radeon Arena support agent to produce plans and fixes. See the privacy policy." },
      ];
}

// Illustrative start of a chat on a Strix Halo PC (hardware values from our test machine).
function Transcript({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  return (
    <figure className="rounded-xl border border-ink-700 bg-ink-900 p-5 shadow-sm">
      <figcaption className="text-xs text-zinc-500">{t(lang, "Example", "示例")}</figcaption>
      <div className="mt-4 space-y-4 text-sm leading-6">
        <p className="ml-auto max-w-[85%] rounded-lg bg-ink-800 px-3 py-2 text-zinc-100">
          {zh ? "想在这台电脑上跑一个写代码的模型" : "I want to run a coding model on this PC"}
        </p>
        <div className="max-w-[92%] text-zinc-300">
          <p>
            {zh
              ? "检测到 Radeon 8060S（Strix Halo），可用于模型的内存约 127 GB。先选部署框架："
              : "Found a Radeon 8060S (Strix Halo) with about 127 GB of memory for models. Pick a framework first:"}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            <li className="rounded-md border border-radeon-500 px-2.5 py-1 text-zinc-50">
              Lemonade <span className="text-radeon-600">{t(lang, "recommended", "推荐")}</span>
            </li>
            <li className="rounded-md border border-ink-700 px-2.5 py-1">llama.cpp</li>
            <li className="rounded-md border border-ink-700 px-2.5 py-1">LM Studio</li>
            <li className="rounded-md border border-ink-700 px-2.5 py-1">Ollama</li>
          </ul>
          <p className="mt-3 text-zinc-500">
            {zh ? "也可以直接输入别的框架或问题。" : "Or type another framework or a question."}
          </p>
        </div>
      </div>
    </figure>
  );
}

export function LocalHelperView({ lang }: { lang: Lang }) {
  const href = `/downloads/${HELPER_INSTALLER.file}`;
  const linuxHref = `/downloads/${HELPER_LINUX.file}`;
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6">
      <section className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
            {t(lang, "Radeon Deploy Helper", "Radeon 部署助手")}
          </h1>
          <p className="mt-5 text-lg leading-8 text-zinc-400">
            {t(
              lang,
              "Deploy a local LLM on your AMD GPU by talking to it. Say what you want to run; it recommends a framework and a model, runs each step on your PC once you confirm, and gives you a local OpenAI-compatible endpoint.",
              "在 AMD 显卡上部署本地大模型，用对话就行。说出想跑什么，它推荐框架和模型，经你确认后在本机一步步装好，最后给你一个本机 OpenAI 兼容地址。",
            )}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href={href} download className="btn-primary inline-flex min-h-[44px] items-center px-5 text-base">
              {t(lang, "Download for Windows", "下载 Windows 安装包")}
            </a>
            <a href={linuxHref} download className="btn-ghost inline-flex min-h-[44px] items-center px-5 text-base">
              {t(lang, "Download for Linux", "下载 Linux 版")}
            </a>
            <span className="text-sm text-zinc-500">
              {t(
                lang,
                `Version ${HELPER_INSTALLER.version} preview. Windows 10/11 64-bit, ${HELPER_INSTALLER.sizeMB} MB; Linux x86_64, ${HELPER_LINUX.sizeMB} MB`,
                `${HELPER_INSTALLER.version} 预览版。Windows 10/11 64 位，${HELPER_INSTALLER.sizeMB} MB；Linux x86_64，${HELPER_LINUX.sizeMB} MB`,
              )}
            </span>
          </div>
        </div>
        <Transcript lang={lang} />
      </section>

      <section aria-labelledby="lh-start" className="mt-20 border-t border-ink-700 pt-10">
        <h2 id="lh-start" className="text-xl font-semibold tracking-tight text-zinc-50">
          {t(lang, "Get started", "开始使用")}
        </h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {steps(lang).map((s, i) => (
            <li key={s.title}>
              <span className="text-sm font-semibold text-radeon-600">{i + 1}</span>
              <h3 className="mt-1 font-semibold text-zinc-50">{s.title}</h3>
              <p className="mt-1 text-sm leading-6 text-zinc-400">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="lh-what" className="mt-16 border-t border-ink-700 pt-10">
        <h2 id="lh-what" className="text-xl font-semibold tracking-tight text-zinc-50">
          {t(lang, "What it does", "它能做什么")}
        </h2>
        <dl className="mt-6 grid gap-x-12 md:grid-cols-2">
          {features(lang).map((f) => (
            <div key={f.title} className="border-b border-ink-700 py-5">
              <dt className="font-semibold text-zinc-50">{f.title}</dt>
              <dd className="mt-1 text-sm leading-6 text-zinc-400">{f.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="lh-fw" className="mt-16 border-t border-ink-700 pt-10">
        <h2 id="lh-fw" className="text-xl font-semibold tracking-tight text-zinc-50">
          {t(lang, "Supported frameworks", "支持的框架")}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
          {t(
            lang,
            "Radeon Arena recommends these and writes plans for them. You can still name another tool; the plan then says what is untested.",
            "Radeon Arena 会推荐这些框架并为它们写方案。说别的工具也可以，方案里会写明哪些未经测试。",
          )}
        </p>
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
      </section>

      <section aria-labelledby="lh-notes" className="mt-16 border-t border-ink-700 pt-10">
        <h2 id="lh-notes" className="text-xl font-semibold tracking-tight text-zinc-50">
          {t(lang, "Requirements and notes", "运行要求与说明")}
        </h2>
        <dl className="mt-6 max-w-3xl">
          {notes(lang).map((n) => (
            <div key={n.title} className="grid gap-x-8 gap-y-1 border-b border-ink-700 py-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
              <dt className="text-sm font-semibold text-zinc-50">{n.title}</dt>
              <dd className="text-sm leading-6 text-zinc-400">{n.body}</dd>
            </div>
          ))}
          <div className="grid gap-x-8 gap-y-1 border-b border-ink-700 py-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <dt className="text-sm font-semibold text-zinc-50">{t(lang, "SHA-256 (Windows)", "SHA-256（Windows）")}</dt>
            <dd className="break-all font-mono text-xs leading-6 text-zinc-400">{HELPER_INSTALLER.sha256}</dd>
          </div>
          <div className="grid gap-x-8 gap-y-1 border-b border-ink-700 py-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <dt className="text-sm font-semibold text-zinc-50">{t(lang, "SHA-256 (Linux)", "SHA-256（Linux）")}</dt>
            <dd className="break-all font-mono text-xs leading-6 text-zinc-400">{HELPER_LINUX.sha256}</dd>
          </div>
        </dl>
        <p className="mt-6 text-sm text-zinc-500">
          <Link href={lp(lang, "/local-helper/terms")} className="text-radeon-600 hover:underline">
            {t(lang, "Terms of use", "使用条款")}
          </Link>
          {t(lang, " · ", " · ")}
          <Link href={lp(lang, "/privacy")} className="text-radeon-600 hover:underline">
            {t(lang, "Privacy policy", "隐私政策")}
          </Link>
          {t(lang, " · ", " · ")}
          <a href="https://github.com/radeon-arena/radeon-local-helper" className="text-radeon-600 hover:underline">
            {t(lang, "Source code", "源代码")}
          </a>
          {t(lang, ". Calling the support agent from your own code? See the ", "。想在自己的程序里直接调用支持助手？看 ")}
          <Link href={lp(lang, "/docs")} className="text-radeon-600 hover:underline">
            {t(lang, "API docs", "API 文档")}
          </Link>
          {t(lang, ".", "。")}
        </p>
      </section>
    </div>
  );
}

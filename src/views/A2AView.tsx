import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { API } from "@/lib/site";
import { lp, t, type Lang } from "@/lib/i18n";
import { CopyCode } from "@/components/CopyCode";
import { FrameworkTable } from "@/views/Frameworks";

// Introduction to Radeon Arena A2A: the AMD GPU Support Agent as a service that a
// person's own agent calls. Shared by /agent and /zh/agent; /a2a is the endpoint itself.
// Field-level reference stays on /docs. The app built on the same agent is /local-helper.
// Facts behind this copy: the Agent Card, /docs, the agent's scope and evidence rules
// (radeon_mcp/a2a/llm.py: check_scope, analyze_issue, answer_question) and
// radeon-local-helper v0.3.2 for rlh.

export function a2aMetadata(lang: Lang): Metadata {
  const title = "Radeon Arena A2A";
  const description = t(
    lang,
    "An all-round assistant for AMD devices that your own agent calls over A2A: questions, environment checks, troubleshooting, model deployment and tuning for AI on Radeon and Instinct GPUs and Ryzen AI, answered for the machine at hand from Radeon Arena measurements and AMD documentation. Works with any model; needs a free Radeon Arena account.",
    "给你自己的 agent 调用的 AMD 设备全能助手：在 Radeon、Instinct 显卡和 Ryzen AI 上做 AI，回答问题、检查环境、排查报错、部署模型、调性能，按本机软硬件作答，依据 Radeon Arena 实测和 AMD 官方资料。agent 用什么大模型都行，需要登录 Radeon Arena（免费）。",
  );
  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: lang === "zh" ? "zh_CN" : "en_US" },
    twitter: { card: "summary", title, description },
  };
}

type Item = { title: string; body: ReactNode };

// Sign-in and token details are kept in one place: the Authentication section of the API docs.
function AuthDocs({ lang }: { lang: Lang }) {
  return (
    <Link href={`${lp(lang, API.docs)}#authentication`} className="text-radeon-600 hover:underline">
      {t(lang, "Authentication in the API docs", "API 文档的“鉴权”一节")}
    </Link>
  );
}

// Requests from the samples on /docs, plus one check and one speed question; reply kinds per /docs.
type Ask = { action: string; text: string; reply: string };
function asks(lang: Lang): Ask[] {
  return lang === "zh"
    ? [
        { action: "ask", text: "哪个 ROCm 版本支持 gfx1151？", reply: "回答，附出处" },
        { action: "ask", text: "这台机器的 ROCm 环境装对了吗？", reply: "指出问题，给出检查命令" },
        { action: "troubleshoot", text: "RuntimeError: No HIP GPUs are available", reply: "原因和修法" },
        { action: "ask", text: "这块卡跑 30B 的模型能有多快？", reply: "实测数字，或标明的估算" },
        { action: "start", text: "跑个 30B 左右的模型，提供 OpenAI 兼容接口", reply: "框架和模型推荐，分步方案" },
        { action: "remove", text: "把 Qwen3-8B 模型删了，llama.cpp 留着", reply: "只动这些文件的移除方案" },
      ]
    : [
        { action: "ask", text: "Which ROCm release supports gfx1151?", reply: "An answer with sources" },
        { action: "ask", text: "Is ROCm set up correctly on this machine?", reply: "What is wrong, and commands to check" },
        { action: "troubleshoot", text: "RuntimeError: No HIP GPUs are available", reply: "The likely cause and fixes" },
        { action: "ask", text: "How fast will a 30B model run on this card?", reply: "Measured numbers, or a marked estimate" },
        { action: "start", text: "Run a model of about 30B behind an OpenAI-compatible endpoint", reply: "Framework and model picks, then a step-by-step plan" },
        { action: "remove", text: "Delete the Qwen3-8B model but keep llama.cpp", reply: "A removal plan that touches only those files" },
      ];
}

function features(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        {
          title: "回答问题，附出处",
          body: "在 AMD 设备上做 AI 的问题都可以问：哪个版本支持这块卡，该用哪个框架，某个参数怎么设。回答先给结论，再给步骤和命令，并列出所依据的资料。",
        },
        {
          title: "检查环境",
          body: "把本机的驱动、ROCm、内核、用户组、Docker 等信息发来，它指出哪里会出问题。信息不够时给出只读的检查命令，agent 运行后把输出发回来。",
        },
        {
          title: "排查报错",
          body: "报错原文发来，返回最可能的原因、把握程度和最多 3 个修法，每个修法写明命令和成功标志。复现过的已知问题直接给验证过的修法。",
        },
        {
          title: "部署模型",
          body: "按这台机器推荐框架和模型，写出分步方案：每步的命令、成功标志、是否需要管理员权限和风险等级，最后是本机 OpenAI 兼容地址、模型名和 API Key。",
        },
        {
          title: "性能和选型",
          body: "问速度一定给数字：有 Radeon Arena 在同款设备上的实测就用实测，没有就估算并标明。该选哪个量化、多卡怎么配、买哪块卡，也可以问。",
        },
        {
          title: "更换和移除",
          body: "换模型、换框架或删除时，agent 带上本机的部署记录，A2A 列出要动的文件、软件包和容器，方案只动这些。",
        },
      ]
    : [
        {
          title: "Answers with sources",
          body: "Ask anything about AI on AMD devices: which release supports this card, which framework to use, how to set an option. The answer leads with the conclusion, then the steps and commands, and lists the material it rests on.",
        },
        {
          title: "Environment checks",
          body: "Send the machine's driver, ROCm, kernel, user-group and Docker details and it points out what will cause trouble. When something is missing it returns read-only commands to check; your agent runs them and sends the output back.",
        },
        {
          title: "Troubleshooting",
          body: "Send the error text and get the most likely cause, how confident it is, and up to three fixes, each with its commands and what success looks like. Issues it has reproduced come back with a verified fix.",
        },
        {
          title: "Model deployment",
          body: "It recommends frameworks and models for the machine and writes a step-by-step plan: for each step the command, what success looks like, whether it needs admin rights and a risk level, ending with the local OpenAI-compatible URL, model name and API key.",
        },
        {
          title: "Speed and sizing",
          body: "A speed question always gets numbers: Radeon Arena's own runs on the same device where they exist, otherwise a marked estimate. Which quantization to pick, how to split a model across cards and which card to buy are fair questions too.",
        },
        {
          title: "Switching and removing",
          body: "To switch models or frameworks, or to delete something, your agent sends its record of what was deployed. The plan lists the files, packages and containers involved and touches only those.",
        },
      ];
}

function coverage(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        { title: "硬件", body: "Radeon 和 Instinct 显卡，Ryzen AI 的 APU 与 NPU。" },
        { title: "环境", body: "安装驱动和 ROCm；配置 Linux、Windows、WSL、容器、虚拟机和开发者云。" },
        { title: "推理", body: "llama.cpp、Ollama、LM Studio、Lemonade、vLLM、SGLang、Strata、Radiance 等推理工具；模型的选择与量化。" },
        { title: "性能", body: "性能调优，GPU 监控与剖析，硬件选型，多卡和集群。" },
        { title: "开发", body: "PyTorch 等框架和 ROCm 各库，HIP 编程与 CUDA 代码移植，为 ROCm 编译第三方项目，训练与微调。" },
        { title: "应用", body: "ComfyUI 和图像、视频生成，语音、OCR、视觉与机器人应用，在 AMD 硬件上运行的 agent、RAG 和编程助手。" },
      ]
    : [
        { title: "Hardware", body: "Radeon and Instinct GPUs; Ryzen AI APUs and NPUs." },
        { title: "Setup", body: "Installing drivers and ROCm; Linux, Windows, WSL, containers, virtual machines and developer clouds." },
        { title: "Inference", body: "llama.cpp, Ollama, LM Studio, Lemonade, vLLM, SGLang, Strata, Radiance and similar tools; choosing and quantizing models." },
        { title: "Performance", body: "Tuning, GPU monitoring and profiling, choosing hardware, multi-GPU and cluster setups." },
        { title: "Development", body: "PyTorch and other frameworks, the ROCm libraries, HIP programming and porting CUDA code, building third-party projects for ROCm, training and fine-tuning." },
        { title: "Applications", body: "ComfyUI and image or video generation; speech, OCR, vision and robotics; agents, RAG and coding assistants running on AMD hardware." },
      ];
}

function reasons(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        {
          title: "针对这台机器",
          body: "agent 把本机的显卡型号、显存、内存、系统、内核、ROCm 版本和已部署的服务一起发来，回答、修法和方案都按这些来写。",
        },
        {
          title: "实测排在前面",
          body: "依据的先后是：Radeon Arena 自己的实测和复现过的问题，AMD 官方资料和各项目文档，第三方跑分和社区报告。实测在 Radeon 8060S（Strix Halo）、Radeon AI PRO R9700 和 Radeon PRO W7900 上做，数据就是本站榜单。",
        },
        {
          title: "资料每天更新",
          body: "知识库每天收录 AMD 官方资料，每天扫描新发布的模型，记下 llama.cpp、vLLM、Lemonade、Ollama 是否已经支持。知识库里没有的，它去查 GitHub、Hugging Face 和社区近期的讨论。",
        },
        {
          title: "只给建议，不动你的电脑",
          body: "框架、模型、安装位置都由你定，可以选推荐以外的。A2A 不连接你的电脑，也不执行命令；它不会建议关闭安全机制、运行来历不明的脚本或 curl | sh。",
        },
        {
          title: "回复是结构化的",
          body: "每条回复都有固定的类型和 JSON Schema，agent 直接读字段，不用从大段文字里找命令。",
        },
        {
          title: "免费",
          body: "注册 Radeon Arena 账户就能用。每个账户每分钟 30 条消息，不限会话数、每日次数和轮数。",
        },
      ]
    : [
        {
          title: "Written for the machine at hand",
          body: "Your agent sends the PC's GPU model, GPU memory, system memory, OS, kernel, ROCm version and the services already deployed. Answers, fixes and plans are written from those.",
        },
        {
          title: "Measurements come first",
          body: "The order of evidence is Radeon Arena's own measurements and reproduced issues, then official AMD and project documentation, then third-party benchmarks and community reports. The measurements are run on the Radeon 8060S (Strix Halo), Radeon AI PRO R9700 and Radeon PRO W7900 and are the data on this site's leaderboard.",
        },
        {
          title: "Updated every day",
          body: "The knowledge base takes in official AMD material daily and scans newly released models daily, noting whether llama.cpp, vLLM, Lemonade and Ollama support them yet. For what it does not hold, it searches GitHub, Hugging Face and recent community threads.",
        },
        {
          title: "Advice only; your PC is untouched",
          body: "Framework, model and install location are your call, and you can pick outside the recommendations. Radeon Arena A2A never connects to your PC or runs a command, and it does not suggest disabling security, running untrusted scripts or curl | sh.",
        },
        {
          title: "Structured replies",
          body: "Every reply has a fixed type and a JSON Schema, so your agent reads fields and does not have to dig commands out of prose.",
        },
        {
          title: "Free",
          body: "A Radeon Arena account is all it takes. 30 messages per minute per account, with no cap on sessions, daily use or turns.",
        },
      ];
}

function steps(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        { title: "注册并登录 Radeon Arena", body: <>免费，用 GitHub 或邮箱验证码；agent 调用时要带令牌，取法见 <AuthDocs lang={lang} />。</> },
        { title: "把 A2A 接进你的 agent", body: "三种接法任选：Agent Card、JSON-RPC 接口、rlh 命令行，见下一节。" },
        { title: "让 agent 带着本机信息来问", body: "每个请求附上本机软硬件版本和你的原话，A2A 回答、给修法或给方案。执行在你这边：agent 把内容给你看过，再在本机运行。" },
      ]
    : [
        { title: "Sign up and sign in to Radeon Arena", body: <>Free, with GitHub or an email code; your agent needs a token for each call (see <AuthDocs lang={lang} />).</> },
        { title: "Connect your agent", body: "Pick one of three ways: the Agent Card, the JSON-RPC endpoint or the rlh command line. See the next section." },
        { title: "Let it ask with the machine's details", body: "Each request carries the PC's hardware and software versions and your own words; an answer, fixes or a plan come back. Running anything stays on your side: your agent shows you what came back, then runs it on the PC." },
      ];
}

// Sent as is to the person's own agent, so it names full addresses and the sign-in method.
function prompt(lang: Lang): string {
  const docs = `https://radeon-arena.com${lp(lang, API.docs)}`;
  return lang === "zh"
    ? `用 Radeon Arena 的 AMD GPU Support Agent（A2A 接口）帮我解决 AMD 设备上的 AI 问题。
1. 先读 ${API.agentCard} 和 ${docs}
2. 用设备授权登录：把链接和确认码给我，等我授权；令牌存在本机，下次接着用
3. 检测这台机器的显卡、驱动、系统和 ROCm 版本，填进状态文件一起发
4. 问它：<换成你的问题>
每条命令都先给我看过再运行。`
    : `Use Radeon Arena's AMD GPU Support Agent (an A2A endpoint) to help me with AI on my AMD hardware.
1. Read ${API.agentCard} and ${docs} first.
2. Sign in with device authorization: give me the link and the code, then wait for my approval. Keep the token on this machine for next time.
3. Detect this machine's GPU, driver, OS and ROCm versions and send them in the state file.
4. Ask it: <your question>
Show me every command before you run it.`;
}

type Row = { label: string; a2a: string; helper: string };

function compare(lang: Lang): Row[] {
  return lang === "zh"
    ? [
        { label: "适合谁", a2a: "已经在用自己的 agent", helper: "想要一个装上就能用的应用" },
        { label: "界面", a2a: "你的 agent", helper: "Windows、Linux 桌面应用" },
        { label: "对话用的大模型", a2a: "你的 agent 自己的，哪家都行", helper: "Radeon Arena 在线模型，可换成你自己的" },
        { label: "谁执行命令", a2a: "你的 agent", helper: "部署助手：命令先给你看，你确认后执行" },
        { label: "账户", a2a: "需要登录 Radeon Arena", helper: "需要登录 Radeon Arena" },
      ]
    : [
        { label: "Best for", a2a: "People already working with an agent", helper: "People who want an app that works once installed" },
        { label: "Interface", a2a: "Your agent", helper: "A Windows and Linux desktop app" },
        { label: "Model behind the chat", a2a: "Your agent's own, from any provider", helper: "A Radeon Arena online model, or your own" },
        { label: "Who runs the commands", a2a: "Your agent", helper: "The app: it shows the commands and runs them after you confirm" },
        { label: "Account", a2a: "Radeon Arena sign-in required", helper: "Radeon Arena sign-in required" },
      ];
}

function notes(lang: Lang): Item[] {
  return lang === "zh"
    ? [
        { title: "名称", body: "Agent Card 和 API 文档里叫 AMD GPU Support Agent（AMD GPU 支持助手），是同一个服务。" },
        { title: "协议", body: "A2A 1.0 和 0.3，基于 HTTPS 的 JSON-RPC 2.0。提问可以只发文字；部署和移除用结构化的 JSON 请求。每条回复都有一段文字和一份结构化数据，请求和回复各有一份 JSON Schema。一条回复可能要几分钟，可以用流式接收，也可以用 GetTask 轮询。不支持推送通知。" },
        { title: "登录", body: <>免费账户，须有已验证的邮箱。令牌可以通过邮箱验证码、设备授权（使用者打开链接授权）或 OAuth 2.0（授权码加 PKCE）取得，步骤见 <AuthDocs lang={lang} />。</> },
        { title: "语言", body: "回复可选中文或英文。" },
        { title: "截图", body: "消息可以附截图（PNG、JPEG、WebP、GIF），最多 4 张，每张不超过 5 MB。" },
        { title: "数据", body: "对话保留 24 小时（自最后一次活动起），之后账户下只留时间、结果、所用配方和软硬件版本型号。请不要发送机密或个人信息。详见隐私政策。" },
      ]
    : [
        { title: "Name", body: "The Agent Card and the API docs call it AMD GPU Support Agent. It is the same service." },
        { title: "Protocol", body: "A2A 1.0 and 0.3, JSON-RPC 2.0 over HTTPS. A question can go as plain text; deployments and removals use structured JSON requests. Every reply has a text part and structured data, and requests and replies each have a JSON Schema. A reply can take several minutes: stream it, or poll with GetTask. No push notifications." },
        { title: "Sign-in", body: <>A free account with a verified email address. Get a token with an email code, device authorization (the person opens a link and approves) or OAuth 2.0 (authorization code with PKCE); the steps are under <AuthDocs lang={lang} />.</> },
        { title: "Languages", body: "Replies in English or Chinese." },
        { title: "Screenshots", body: "A message can carry screenshots (PNG, JPEG, WebP, GIF): up to 4, each 5 MB or smaller." },
        { title: "Data", body: "Conversations are kept for 24 hours after the last activity. After that the account keeps only the time, the outcome, the recipe used and hardware and software versions. Please do not send confidential or personal information. See the privacy policy." },
      ];
}

function Examples({ lang }: { lang: Lang }) {
  return (
    <figure className="rounded-xl border border-ink-700 bg-ink-900 p-5 shadow-sm">
      <figcaption className="text-xs text-zinc-500">
        {t(lang, "What your agent can send", "你的 agent 可以这样问")}
      </figcaption>
      <ul className="mt-3 divide-y divide-ink-700 text-sm leading-6">
        {asks(lang).map((a) => (
          <li key={a.text} className="py-3 first:pt-1 last:pb-0">
            <p className="text-zinc-100">
              <span className="mr-2 rounded bg-ink-800 px-1.5 py-0.5 font-mono text-xs text-zinc-300">{a.action}</span>
              {a.text}
            </p>
            <p className="mt-1 text-zinc-500">→ {a.reply}</p>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Way({ title, who, children }: { title: string; who: string; children: ReactNode }) {
  return (
    <div className="border-t border-ink-700 pt-4">
      <dt>
        <span className="font-semibold text-zinc-50">{title}</span>
        <span className="mt-0.5 block text-sm text-zinc-500">{who}</span>
      </dt>
      <dd className="mt-2 text-sm leading-6 text-zinc-400">{children}</dd>
    </div>
  );
}

function Cards({ items }: { items: Item[] }) {
  return (
    <dl className="mt-6 grid gap-x-12 md:grid-cols-2">
      {items.map((f) => (
        <div key={f.title} className="border-b border-ink-700 py-5">
          <dt className="font-semibold text-zinc-50">{f.title}</dt>
          <dd className="mt-1 text-sm leading-6 text-zinc-400">{f.body}</dd>
        </div>
      ))}
    </dl>
  );
}

function Rows({ items }: { items: Item[] }) {
  return (
    <dl className="mt-6 max-w-3xl">
      {items.map((n) => (
        <div key={n.title} className="grid gap-x-8 gap-y-1 border-b border-ink-700 py-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <dt className="text-sm font-semibold text-zinc-50">{n.title}</dt>
          <dd className="text-sm leading-6 text-zinc-400">{n.body}</dd>
        </div>
      ))}
    </dl>
  );
}

export function A2AView({ lang }: { lang: Lang }) {
  const zh = lang === "zh";
  const link = "text-radeon-600 hover:underline";
  const h2 = "text-xl font-semibold tracking-tight text-zinc-50";
  const section = "mt-16 border-t border-ink-700 pt-10";
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6">
      <section className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">Radeon Arena A2A</h1>
          <p className="mt-5 text-xl leading-8 text-zinc-100">
            {t(
              lang,
              "An all-round assistant for AMD devices, made for your agent to call.",
              "AMD 设备的全能助手，给你的 agent 用。",
            )}
          </p>
          <p className="mt-4 text-lg leading-8 text-zinc-400">
            {t(
              lang,
              "Setting up drivers and ROCm, deploying models, tracking down errors, checking a configuration, tuning speed: for AI on Radeon and Instinct GPUs and Ryzen AI, your agent can ask. It sends the machine's hardware and software details and gets back answers, fixes and plans written for that machine. Your agent can use any model provider; every call needs a Radeon Arena sign-in.",
              "在 Radeon、Instinct 显卡和 Ryzen AI 上做 AI，装环境、部署模型、排查报错、检查配置、调性能，你的 agent 都可以来问。它带上本机的软硬件信息，拿回针对这台机器的回答、修法和方案。agent 用哪家的大模型都行，调用前要登录 Radeon Arena。",
            )}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            {/* Account pages are served by the API service, so a plain link. */}
            <a href="/me" className="btn-primary inline-flex min-h-[44px] items-center px-5 text-base">
              {t(lang, "Sign up or sign in", "注册 / 登录")}
            </a>
            <Link href={lp(lang, API.docs)} className="btn-ghost inline-flex min-h-[44px] items-center px-5 text-base">
              {t(lang, "API docs", "API 文档")}
            </Link>
            <a href={API.agentCard} className="btn-ghost inline-flex min-h-[44px] items-center px-5 text-base">
              Agent Card
            </a>
            <span className="text-sm text-zinc-500">
              {t(lang, "Free. Sign in with GitHub or an email code.", "免费。用 GitHub 或邮箱验证码登录。")}
            </span>
          </div>
        </div>
        <Examples lang={lang} />
      </section>

      <section aria-labelledby="a2a-what" className="mt-20 border-t border-ink-700 pt-10">
        <h2 id="a2a-what" className={h2}>{t(lang, "What it does", "它能做什么")}</h2>
        <Cards items={features(lang)} />
      </section>

      <section aria-labelledby="a2a-scope" className={section}>
        <h2 id="a2a-scope" className={h2}>{t(lang, "What it covers", "覆盖范围")}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
          {t(
            lang,
            "AI and GPU computing on AMD hardware, from the first driver install to tuning. Requests outside that are refused.",
            "在 AMD 硬件上做 AI 和 GPU 计算，从装驱动到调性能。超出这个范围的请求会被拒绝。",
          )}
        </p>
        <Rows items={coverage(lang)} />
      </section>

      <section aria-labelledby="a2a-why" className={section}>
        <h2 id="a2a-why" className={h2}>{t(lang, "Why ask it", "为什么问它")}</h2>
        <Cards items={reasons(lang)} />
      </section>

      <section aria-labelledby="a2a-start" className={section}>
        <h2 id="a2a-start" className={h2}>{t(lang, "Get started", "开始使用")}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
          {t(
            lang,
            "The quickest way is to send this to your agent, with your own question in step 4. The agent has to be able to open web pages and run commands.",
            "最省事的办法是把这段话发给你的 agent，第 4 步换成你的问题。agent 要能访问网页、运行命令。",
          )}
        </p>
        <div className="relative mt-4 max-w-3xl rounded-lg border border-ink-700 bg-ink-850">
          <CopyCode text={prompt(lang)} label={t(lang, "Copy the message for your agent", "复制发给 agent 的话")} />
          <pre className="whitespace-pre-wrap break-words p-4 pr-20 font-sans text-sm leading-7 text-zinc-200">{prompt(lang)}</pre>
        </div>
        <p className="mt-10 text-sm text-zinc-400">{t(lang, "Or connect it yourself:", "也可以自己接：")}</p>
        <ol className="mt-4 grid gap-8 md:grid-cols-3">
          {steps(lang).map((s, i) => (
            <li key={s.title}>
              <span className="text-sm font-semibold text-radeon-600">{i + 1}</span>
              <h3 className="mt-1 font-semibold text-zinc-50">{s.title}</h3>
              <p className="mt-1 text-sm leading-6 text-zinc-400">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="a2a-connect" className={section}>
        <h2 id="a2a-connect" className={h2}>{t(lang, "Three ways to connect", "三种接法")}</h2>
        <dl className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-3">
          <Way title="Agent Card" who={t(lang, "For agents that speak A2A", "支持 A2A 协议的 agent")}>
            {t(
              lang,
              "Give it this address. It lists the endpoint, the skills and the sign-in steps, with a sample request for each skill. A question can go as plain text, so an agent that knows A2A needs nothing else.",
              "把这个地址交给它。里面有接口地址、技能和登录步骤，每个技能附一个请求示例。提问可以只发文字，支持 A2A 的 agent 不用再看别的。",
            )}
            <a href={API.agentCard} className={`mt-2 block break-all font-mono text-xs ${link}`}>{API.agentCard}</a>
          </Way>
          <Way
            title={t(lang, "JSON-RPC endpoint", "JSON-RPC 接口")}
            who={t(lang, "For any other agent, or your own program", "其他 agent，或你自己的程序")}
          >
            {zh ? "纯文字和动作两种发法、字段、回复类型和错误码见 " : "Plain text and actions, fields, reply types and errors are in the "}
            <Link href={lp(lang, API.docs)} className={link}>{t(lang, "API docs", "API 文档")}</Link>
            {zh ? "，请求和回复各有一份 JSON Schema。" : "; requests and replies each have a JSON Schema."}
            <span className="mt-2 block break-all font-mono text-xs text-zinc-300">POST {API.endpoint}</span>
          </Way>
          <Way
            title={t(lang, "rlh command line", "rlh 命令行")}
            who={t(lang, "For agents that can run shell commands", "能在终端里运行命令的 agent")}
          >
            {zh ? "装好 " : "rlh comes with "}
            <Link href={lp(lang, "/local-helper")} className={link}>{t(lang, "Radeon Deploy Helper", "Radeon 部署助手")}</Link>
            {zh ? " 就有 rlh。登录、提问、要方案各一条命令：" : ". One command each to sign in, ask a question and get a plan:"}
            <span className="mt-2 block whitespace-pre-wrap break-words font-mono text-xs leading-5 text-zinc-300">
              {zh
                ? 'rlh login\nrlh --json arena ask "<问题>"\nrlh --json arena start "<需求>"'
                : 'rlh login\nrlh --json arena ask "<question>"\nrlh --json arena start "<what you want>"'}
            </span>
          </Way>
        </dl>
      </section>

      <section aria-labelledby="a2a-or-helper" className={section}>
        <h2 id="a2a-or-helper" className={h2}>{t(lang, "A2A or Radeon Deploy Helper", "A2A 还是部署助手")}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
          {t(
            lang,
            "Radeon Deploy Helper is a desktop app built on the same Radeon Arena A2A: it deploys, switches and removes local LLMs through a chat. The difference is what sits in front.",
            "Radeon 部署助手是建在同一个 Radeon Arena A2A 上的桌面应用，用对话完成本地大模型的部署、更换和移除。区别在前面接的是什么。",
          )}
        </p>
        <div className="mt-6">
          <table className="w-full text-left text-sm">
            <thead className="text-zinc-500">
              <tr className="border-b border-ink-700">
                <th className="w-24 py-2 pr-4 font-medium sm:w-40"><span className="sr-only">{t(lang, "Aspect", "对比项")}</span></th>
                <th className="py-2 pr-4 font-medium">Radeon Arena A2A</th>
                <th className="py-2 font-medium">
                  <Link href={lp(lang, "/local-helper")} className={link}>{t(lang, "Radeon Deploy Helper", "Radeon 部署助手")}</Link>
                </th>
              </tr>
            </thead>
            <tbody>
              {compare(lang).map((r) => (
                <tr key={r.label} className="border-b border-ink-700 align-top">
                  <th scope="row" className="py-3 pr-4 font-semibold text-zinc-50">{r.label}</th>
                  <td className="py-3 pr-4 leading-6 text-zinc-300">{r.a2a}</td>
                  <td className="py-3 leading-6 text-zinc-300">{r.helper}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="a2a-fw" className={section}>
        <h2 id="a2a-fw" className={h2}>{t(lang, "Frameworks for deployment plans", "部署方案支持的框架")}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">
          {zh
            ? "A2A 会推荐这些框架并为它们写方案，同一份列表可以从 "
            : "Radeon Arena A2A recommends these and writes plans for them; the same list is served at "}
          <a href={API.frameworks} className={`font-mono text-[0.85em] ${link}`}>GET /a2a/frameworks</a>
          {zh
            ? " 读取，不用登录。说别的工具也可以，方案里会写明哪些未经测试。"
            : " without a sign-in. You can still name another tool; the plan then says what is untested."}
        </p>
        <FrameworkTable lang={lang} />
      </section>

      <section aria-labelledby="a2a-notes" className={section}>
        <h2 id="a2a-notes" className={h2}>{t(lang, "Notes", "接入说明")}</h2>
        <Rows items={notes(lang)} />
        <p className="mt-6 text-sm text-zinc-500">
          <Link href={lp(lang, API.docs)} className={link}>{t(lang, "API docs", "API 文档")}</Link>
          {" · "}
          <a href={API.agentCard} className={link}>Agent Card</a>
          {" · "}
          <a href={API.requestSchema} className={link}>{t(lang, "Request schema", "请求 Schema")}</a>
          {" · "}
          <a href={API.replySchema} className={link}>{t(lang, "Reply schema", "回复 Schema")}</a>
          {" · "}
          <Link href={lp(lang, "/terms")} className={link}>{t(lang, "Terms", "服务条款")}</Link>
          {" · "}
          <Link href={lp(lang, "/privacy")} className={link}>{t(lang, "Privacy policy", "隐私政策")}</Link>
          {t(lang, ". No agent of your own? Use ", "。没有自己的 agent？用 ")}
          <Link href={lp(lang, "/local-helper")} className={link}>{t(lang, "Radeon Deploy Helper", "Radeon 部署助手")}</Link>
          {t(lang, ".", "。")}
        </p>
      </section>
    </div>
  );
}

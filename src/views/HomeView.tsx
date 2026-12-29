import Link from "next/link";
import type { ReactNode } from "react";
import { BetaBadge } from "@/components/BetaBadge";
import { HomeNewModels } from "@/components/HomeNewModels";
import { PROJECTS, API } from "@/lib/site";
import { allPosts } from "@/lib/blog";
import { fmtDate } from "@/lib/format";
import { lp, t, type Lang } from "@/lib/i18n";

type Way = { ask: string; name: string; href: string; body: ReactNode; go: string; beta?: boolean };

// What the site offers, in the order of the header navigation, each introduced by what the visitor wants to do.
function ways(lang: Lang): Way[] {
  return lang === "zh"
    ? [
        {
          ask: "哪个模型在我的显卡上跑得快？",
          name: "榜单",
          href: lp(lang, "/strix/leaderboard"),
          body: "Strix Halo、Radeon AI PRO R9700、Radeon PRO W7900 和 Radeon RX 7900 XTX（社区贡献）上的实测推理速度，目前收录的是大语言模型。按品牌、模型、推理框架筛选，筛选结果写在网址里，复制就能分享。",
          go: "打开榜单",
        },
        {
          ask: "我想自己照着部署。",
          name: "部署配方",
          href: lp(lang, "/strix/recipes"),
          body: "榜单上每条结果都有对应的配方：固定版本的引擎镜像、模型文件和启动参数。照同一份配方跑，就能复现那个数字。",
          go: "浏览部署配方",
        },
        {
          ask: "我有个 ROCm 问题想问。",
          name: "ROCm 助手",
          href: lp(lang, "/handbook"),
          body: "在网页上直接问：安装和驱动、PyTorch 等框架、本地大模型、HIP 编程、性能和选卡。它先查 AMD ROCm 官方社区支持 FAQ 和 AMD 官方文档，再据此回答，并列出出处。",
          go: "问 ROCm 助手",
          beta: true,
        },
        {
          ask: "我不想自己折腾环境。",
          name: "Radeon 部署助手",
          href: lp(lang, "/local-helper"),
          body: "Windows 和 Linux 上的桌面程序。说出想跑什么，它推荐框架和模型，经你确认后在本机一步步装好，最后给你一个本机 OpenAI 兼容地址。",
          go: "了解部署助手",
          beta: true,
        },
        {
          ask: "让我的 agent 自己去问。",
          name: "Radeon Arena A2A",
          href: lp(lang, API.a2a),
          body: "装环境、部署模型、排查报错、检查配置、调性能，你的 agent 带上本机的软硬件信息来问，拿回针对这台机器的回答、修法和方案。回答附出处，依据本站实测、AMD 官方资料和各项目文档、第三方跑分和社区报告。免费，用 GitHub 或邮箱验证码登录。",
          go: "了解 Radeon Arena A2A",
        },
      ]
    : [
        {
          ask: "Which model runs fast on my GPU?",
          name: "Leaderboard",
          href: lp(lang, "/strix/leaderboard"),
          body: "Measured inference speed on Strix Halo, Radeon AI PRO R9700, Radeon PRO W7900 and Radeon RX 7900 XTX (community-contributed); the board holds large language models today. Filter by brand, model and framework; the filter is kept in the address, so a view can be shared by copying it.",
          go: "Open the leaderboard",
        },
        {
          ask: "I want to set it up myself.",
          name: "Recipes",
          href: lp(lang, "/strix/recipes"),
          body: "Every result on the board has its recipe: the pinned engine image, the model file and the launch parameters. Run the same recipe to reproduce the number.",
          go: "Browse recipes",
        },
        {
          ask: "I have a ROCm question.",
          name: "ROCm Assistant",
          href: lp(lang, "/handbook"),
          body: "Ask in the browser: installation and drivers, PyTorch and other frameworks, local LLMs, HIP programming, performance and choosing a card. It looks up the AMD ROCm community support FAQ and AMD documentation first, answers from what it finds and lists its sources.",
          go: "Ask ROCm Assistant",
          beta: true,
        },
        {
          ask: "I would rather not set it up by hand.",
          name: "Radeon Deploy Helper",
          href: lp(lang, "/local-helper"),
          body: "A desktop app for Windows and Linux. Say what you want to run; it recommends a framework and a model, runs each step on your PC once you confirm, and gives you a local OpenAI-compatible endpoint.",
          go: "About Radeon Deploy Helper",
          beta: true,
        },
        {
          ask: "My agent should ask for itself.",
          name: "Radeon Arena A2A",
          href: lp(lang, API.a2a),
          body: "Drivers and ROCm, deploying models, tracking down errors, checking a configuration, tuning speed: your agent sends the machine's hardware and software details and gets back answers, fixes and plans written for that machine. Answers cite their sources: this site's measurements, official AMD and project documentation, third-party benchmarks and community reports. Free; sign in with GitHub or an email code.",
          go: "About Radeon Arena A2A",
        },
      ];
}

export function HomeView({ lang }: { lang: Lang }) {
  const h2 = "text-2xl font-semibold tracking-tight text-zinc-50";
  const link = "font-medium text-radeon-600 hover:underline";
  const posts = allPosts(lang).slice(0, 3);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 lg:pt-20">
      {/* Hero: what the site is for, next to live numbers from the board */}
      <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight text-zinc-50 sm:text-6xl">
            {t(lang, "Run AI locally on AMD Radeon", "在 AMD Radeon 上跑本地 AI")}
          </h1>
          <p className="mt-6 text-xl leading-8 text-zinc-300">
            {t(
              lang,
              "Radeon Arena's own measurements, official AMD documentation and what the communities have found, in one place. Check the leaderboard, follow a recipe, ask ROCm Assistant, let the helper set a model up for you, or have your agent ask.",
              "Radeon Arena 的实测数据、AMD 官方资料和各社区的经验，汇在一处。查榜单，照配方部署，有问题问 ROCm 助手，让部署助手替你把模型装好，或者让你的 agent 直接来问。",
            )}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href={lp(lang, "/strix/leaderboard")} className="btn-primary min-h-[44px] px-5 text-base">
              {t(lang, "Open the leaderboard", "打开榜单")}
            </Link>
            <Link href={lp(lang, "/handbook")} prefetch={false} className="btn-ghost min-h-[44px] px-5 text-base">
              {t(lang, "Ask ROCm Assistant", "问 ROCm 助手")}
            </Link>
            <Link href={lp(lang, "/local-helper")} className="btn-ghost min-h-[44px] px-5 text-base">
              {t(lang, "About Radeon Deploy Helper", "了解部署助手")}
            </Link>
          </div>
        </div>
        <HomeNewModels />
      </section>

      {/* What the site offers, by what the visitor wants to do */}
      <section aria-labelledby="home-start" className="mt-24">
        <h2 id="home-start" className={h2}>
          {t(lang, "Where to start", "从哪里开始")}
        </h2>
        <div className="mt-6 border-t border-ink-700">
          {ways(lang).map((w) => (
            <div key={w.name} className="grid gap-x-10 gap-y-2 border-b border-ink-700 py-7 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
              <p className="text-xl font-semibold leading-7 tracking-tight text-zinc-50">{w.ask}</p>
              <div className="max-w-2xl">
                <h3 className="text-base font-semibold text-zinc-50">
                  {w.name}
                  {w.beta && (
                    <>
                      {" "}
                      <BetaBadge className="ml-1" />
                    </>
                  )}
                </h3>
                <p className="mt-1.5 text-base leading-7 text-zinc-400">{w.body}</p>
                <Link href={w.href} className={`${link} mt-3 inline-block`}>
                  {w.go}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Where the information on the site comes from */}
      <section aria-labelledby="home-how" className="mt-24">
        <h2 id="home-how" className={h2}>
          {t(lang, "Where the information comes from", "信息从哪里来")}
        </h2>
        <div className="mt-6 grid gap-x-10 gap-y-8 border-t border-ink-700 pt-7 md:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold text-zinc-50">{t(lang, "Radeon Arena measurements", "Radeon Arena 实测")}</h3>
            <p className="mt-1.5 text-sm leading-6 text-zinc-400">
              {t(
                lang,
                "The numbers for Strix Halo, Radeon AI PRO R9700 and Radeon PRO W7900 were measured by Radeon Arena on real hardware, nearly all with AMD ROCm and a few with Vulkan. Engine images and recipes come from radeonrun with pinned versions, so a result can be reproduced.",
                "Strix Halo、Radeon AI PRO R9700 和 Radeon PRO W7900 上的数字是 Radeon Arena 在真实硬件上实测的，绝大多数用 AMD ROCm，少数几条用 Vulkan。引擎镜像和配方来自 radeonrun 并固定版本，可以照着复现。",
              )}
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-50">{t(lang, "Official AMD material", "AMD 官方资料")}</h3>
            <p className="mt-1.5 text-sm leading-6 text-zinc-400">
              {t(
                lang,
                "The knowledge base behind Radeon Arena A2A takes in official AMD documentation and the documentation of each project every day. ROCm Assistant answers from the AMD ROCm community support FAQ and the documentation in it.",
                "Radeon Arena A2A 的知识库每天收录 AMD 官方资料和各项目的文档。ROCm 助手依据其中的 AMD ROCm 官方社区支持 FAQ 和文档回答。",
              )}
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-50">{t(lang, "Communities", "各个社区")}</h3>
            <p className="mt-1.5 text-sm leading-6 text-zinc-400">
              {t(
                lang,
                "The Radeon RX 7900 XTX results on the leaderboard were measured with radeonrun and contributed by the community. Third-party benchmarks and community reports are in the knowledge base too. Newly released models are scanned daily, and for what the knowledge base does not hold, Radeon Arena A2A searches GitHub, Hugging Face and recent community threads.",
                "榜单上 Radeon RX 7900 XTX 的结果由社区用 radeonrun 测出并提交。第三方跑分和社区报告也在知识库里。每天扫描新发布的模型；知识库里没有的，Radeon Arena A2A 去查 GitHub、Hugging Face 和社区近期的讨论。",
              )}
            </p>
          </div>
        </div>
        <p className="mt-8 text-sm leading-6 text-zinc-500">
          {t(lang, "Built on", "基于")}{" "}
          {Object.values(PROJECTS).map((p, i) => (
            <span key={p.name}>
              {i > 0 && t(lang, ", ", "、")}
              <a href={p.url} className={link}>
                {p.name}
              </a>
            </span>
          ))}
          {t(lang, ".", "。")}
        </p>
      </section>

      {/* Latest posts from the site's own blog */}
      <section aria-labelledby="home-blog" className="mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="home-blog" className={h2}>
            {t(lang, "From the blog", "博客新文")}
          </h2>
          <Link href={lp(lang, "/blog")} className={link}>
            {t(lang, "All posts", "全部文章")}
          </Link>
        </div>
        <ul className="mt-6 grid gap-x-10 gap-y-8 border-t border-ink-700 pt-7 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.slug}>
              <p className="text-sm text-zinc-500">{fmtDate(p.date, lang)}</p>
              <h3 className="mt-1.5 text-lg font-semibold leading-7 tracking-tight text-zinc-50">
                <Link href={lp(lang, `/blog/${p.slug}`)} className="hover:text-radeon-600">
                  {p.title}
                </Link>
              </h3>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-400">{p.excerpt}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

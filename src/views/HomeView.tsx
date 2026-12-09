import Link from "next/link";
import type { ReactNode } from "react";
import { HomeNewModels } from "@/components/HomeNewModels";
import { PROJECTS, API } from "@/lib/site";
import { allPosts } from "@/lib/blog";
import { fmtDate } from "@/lib/format";
import { lp, t, type Lang } from "@/lib/i18n";

type Way = { ask: string; name: string; href: string; body: ReactNode; go: string };

// The four things the site offers, each introduced by what the visitor wants to do.
function ways(lang: Lang): Way[] {
  return lang === "zh"
    ? [
        {
          ask: "哪个模型在我的显卡上跑得快？",
          name: "榜单",
          href: lp(lang, "/strix/leaderboard"),
          body: "Strix Halo、Radeon AI PRO R9700、Radeon PRO W7900 上的实测推理速度。按品牌、模型、推理框架筛选，筛选结果写在网址里，复制就能分享。",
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
          ask: "我不想自己折腾环境。",
          name: "Radeon 部署助手",
          href: lp(lang, "/local-helper"),
          body: "Windows 和 Linux 上的桌面程序，目前是预览版。说出想跑什么，它推荐框架和模型，经你确认后在本机一步步装好，最后给你一个本机 OpenAI 兼容地址。",
          go: "了解部署助手",
        },
        {
          ask: "让我的 agent 自己去问。",
          name: "Radeon Arena A2A",
          href: lp(lang, API.a2a),
          body: "装环境、部署模型、排查报错、检查配置、调性能，你的 agent 带上本机的软硬件信息来问，拿回针对这台机器的回答、修法和方案。免费，用 GitHub 或邮箱验证码登录。",
          go: "了解 Radeon Arena A2A",
        },
      ]
    : [
        {
          ask: "Which model runs fast on my GPU?",
          name: "Leaderboard",
          href: lp(lang, "/strix/leaderboard"),
          body: "Measured inference speed on Strix Halo, Radeon AI PRO R9700 and Radeon PRO W7900. Filter by brand, model and framework; the filter is kept in the address, so a view can be shared by copying it.",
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
          ask: "I would rather not set it up by hand.",
          name: "Radeon Deploy Helper",
          href: lp(lang, "/local-helper"),
          body: "A desktop app for Windows and Linux, in preview. Say what you want to run; it recommends a framework and a model, runs each step on your PC once you confirm, and gives you a local OpenAI-compatible endpoint.",
          go: "About Radeon Deploy Helper",
        },
        {
          ask: "My agent should ask for itself.",
          name: "Radeon Arena A2A",
          href: lp(lang, API.a2a),
          body: "Drivers and ROCm, deploying models, tracking down errors, checking a configuration, tuning speed: your agent sends the machine's hardware and software details and gets back answers, fixes and plans written for that machine. Free; sign in with GitHub or an email code.",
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
            {t(lang, "Run local LLMs on AMD Radeon", "在 AMD Radeon 上跑本地大模型")}
          </h1>
          <p className="mt-6 text-xl leading-8 text-zinc-300">
            {t(
              lang,
              "Measured speeds for the models we test, the recipe behind each number, a desktop app that installs a model for you, and an assistant your agent can call.",
              "我们测过的模型的实测速度，每个数字背后的部署配方，替你把模型装好的桌面程序，还有给你的 agent 调用的助手。",
            )}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href={lp(lang, "/strix/leaderboard")} className="btn-primary min-h-[44px] px-5 text-base">
              {t(lang, "Open the leaderboard", "打开榜单")}
            </Link>
            <Link href={lp(lang, "/local-helper")} className="btn-ghost min-h-[44px] px-5 text-base">
              {t(lang, "About Radeon Deploy Helper", "了解部署助手")}
            </Link>
          </div>
        </div>
        <HomeNewModels />
      </section>

      {/* The four things on the site, by what the visitor wants to do */}
      <section aria-labelledby="home-start" className="mt-24">
        <h2 id="home-start" className={h2}>
          {t(lang, "Where to start", "从哪里开始")}
        </h2>
        <div className="mt-6 border-t border-ink-700">
          {ways(lang).map((w) => (
            <div key={w.name} className="grid gap-x-10 gap-y-2 border-b border-ink-700 py-7 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
              <p className="text-xl font-semibold leading-7 tracking-tight text-zinc-50">{w.ask}</p>
              <div className="max-w-2xl">
                <h3 className="text-base font-semibold text-zinc-50">{w.name}</h3>
                <p className="mt-1.5 text-base leading-7 text-zinc-400">{w.body}</p>
                <Link href={w.href} className={`${link} mt-3 inline-block`}>
                  {w.go}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How the numbers are produced */}
      <section aria-labelledby="home-how" className="mt-24 grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div>
          <h2 id="home-how" className={h2}>
            {t(lang, "Where the numbers come from", "数字是怎么来的")}
          </h2>
          <p className="mt-3 text-base leading-7 text-zinc-400">
            {t(
              lang,
              "Every number on the leaderboard was measured on real Radeon hardware with AMD ROCm, using pinned engine images and recipes from radeonrun. The site only collects and shows the results.",
              "榜单上的每个数字都是在真实的 Radeon 硬件上用 AMD ROCm 实测的，引擎镜像和配方来自 radeonrun 并固定版本。网站本身只收集和展示结果。",
            )}
          </p>
        </div>
        <dl className="grid content-start gap-x-8 gap-y-5 sm:grid-cols-2">
          {Object.values(PROJECTS).map((p) => (
            <div key={p.name}>
              <dt>
                <a href={p.url} className={link}>
                  {p.name}
                </a>
              </dt>
              <dd className="mt-1 text-sm leading-6 text-zinc-400">{t(lang, p.blurb, p.blurbZh)}</dd>
            </div>
          ))}
        </dl>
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

import type { Metadata } from "next";
import Link from "next/link";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "服务条款 - Radeon Arena",
  description: "Radeon Arena 服务条款。",
  alternates: alternates("zh", "/terms"),
};

export default function TermsPageZh() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link href="/zh/" className="text-sm text-radeon-400 hover:text-radeon-300">← 返回首页</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-zinc-50">服务条款</h1>
      <p className="mt-3 text-sm text-zinc-500">最后更新：2026-11-29。</p>

      <div className="card mt-8 space-y-6 p-7 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">运营方与适用范围</h2>
          <p className="mt-2 text-zinc-400">
            Radeon Arena 由 RadeonArena 运营，包括本网站、跑分数据、支持助手（A2A／MCP）、模型接口和本地客户端 Radeon Local Helper。支持助手的大模型服务由合作方 AMD RadeonCloud 提供。
          </p>
          <p className="mt-2 text-zinc-400">
            使用任一服务即表示接受本条款和隐私政策；不接受请勿使用。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">本地客户端</h2>
          <p className="mt-2 text-zinc-400">
            Radeon Local Helper 按方案在你的电脑上下载软件和模型、执行命令、修改配置，必要时以管理员身份运行。执行前列出全部步骤和风险，你授权一次后自动执行到底。请先阅读步骤并备份重要数据；风险标记仅供参考。你对授权执行的操作负责。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">AI 生成内容</h2>
          <p className="mt-2 text-zinc-400">
            回答、方案、风险标记和修复建议由大模型生成，可能有误或不适用，请以引用来源和自己的判断为准，不代表 AMD 官方意见。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">第三方内容</h2>
          <p className="mt-2 text-zinc-400">
            方案下载的模型和软件受其各自许可约束，由你自行遵守；下载可能经过第三方镜像。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">使用经验</h2>
          <p className="mt-2 text-zinc-400">
            使用支持助手即同意我们把对话打码后整理成案例（软硬件版本型号、搭建方法、问题与解决办法），用于改进回答。案例不含用户信息。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">使用规范</h2>
          <p className="mt-2 text-zinc-400">
            支持助手和模型接口需登录使用。不得分享或转售凭据和额度、绕过限额、攻击他人或处理违法内容。我们可对违规账户限流、暂停或停用。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">跑分数据与贡献</h2>
          <p className="mt-2 text-zinc-400">
            跑分来自公开的 radeonrun 仓库，供技术对比和复现，结果随硬件、驱动、版本和运行条件变化，不构成担保、认证或购买建议。
          </p>
          <p className="mt-2 text-zinc-400">
            通过 Pull Request 提交内容，即表示你有权贡献并同意本项目公开展示和再分发；维护者可拒绝、删除或加注。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">开源</h2>
          <p className="mt-2 text-zinc-400">
            数据、配方和工具在 GitHub 开源，按各仓库许可使用。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">免责声明</h2>
          <p className="mt-2 text-zinc-400">
            所有服务按现状提供，不作任何保证。在法律允许的最大范围内，RadeonArena 不对使用本服务或执行方案、命令、下载内容造成的任何损失负责，包括数据丢失、系统损坏和无法开机。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">变更</h2>
          <p className="mt-2 text-zinc-400">
            我们可随时修改服务和本条款，以页首日期为准；继续使用即表示接受。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">联系</h2>
          <p className="mt-2 text-zinc-400">
            admin@radeon-arena.com
          </p>
        </section>
      </div>
    </section>
  );
}

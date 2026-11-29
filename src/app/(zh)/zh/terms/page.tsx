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
            Radeon Arena 由 RadeonArena 运营，包括本网站、AMD Radeon 硬件上的大模型推理跑分、支持助手（A2A 与 MCP 接口）、模型接口，以及本地客户端 Radeon Local Helper。Radeon Arena 是独立项目，支持助手使用的大模型服务由合作方 AMD RadeonCloud 提供。
          </p>
          <p className="mt-2 text-zinc-400">
            使用以上任何一项服务，即表示你接受本条款和隐私政策。不接受的，请不要使用。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">本地客户端会在你的电脑上执行操作</h2>
          <p className="mt-2 text-zinc-400">
            Radeon Local Helper 的用途就是在你的电脑上搭建本地大模型。按照支持助手给出的方案，它会在你的电脑上下载软件和模型、执行命令、安装或修改程序和配置，必要时以管理员身份运行，还可能设置开机自启、开放本机端口。
          </p>
          <p className="mt-2 text-zinc-400">
            执行前，客户端会列出全部步骤和每一步的风险。你授权一次后，它会按顺序无人值守地执行完，中途不再询问。请在授权前看清每一步，并先备份重要数据。风险标记由支持助手的模型逐条判断，只供参考：没有标风险，不代表没有风险。
          </p>
          <p className="mt-2 text-zinc-400">
            你对自己的电脑、数据和授权执行的操作负责。你也可以不授权，只看方案，自己动手执行。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">方案和回答由人工智能生成</h2>
          <p className="mt-2 text-zinc-400">
            支持助手的回答、部署方案、风险标记和排障建议都由大模型生成，可能不准确、已经过时，或者不适合你的环境。回答会注明信源，请以信源和你自己的判断为准。这些内容不代表 AMD 的官方意见或支持承诺。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">第三方软件、模型与下载</h2>
          <p className="mt-2 text-zinc-400">
            方案中下载的模型、推理引擎、驱动和其他软件，都由各自的作者发布，受各自的许可协议约束（例如模型的使用条款、开源许可），由你自行遵守。为了加快速度，下载可能经过第三方镜像。我们不对第三方内容的可用性、安全性或许可负责。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">使用经验</h2>
          <p className="mt-2 text-zinc-400">
            使用支持助手，即表示你同意我们把对话整理成案例：先打码，再提炼出软硬件版本型号、搭建方法、遇到的问题和解决办法，用来改进以后的回答。案例里不含任何用户信息，对话本身不保存。详见隐私政策。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">账户与接口使用规范</h2>
          <p className="mt-2 text-zinc-400">
            使用支持助手和模型接口需要登录。请不要分享或转售你的凭据和接口额度，不要绕过限额或自动化刷量，不要借本服务攻击他人或处理违法内容，也不要提交恶意内容、编造的数据或侵犯他人权利的材料。
          </p>
          <p className="mt-2 text-zinc-400">
            为了保证服务可用，我们会设置并调整用量限制。对违反本条款的账户或请求，我们可以拒绝、限流、暂停或停用。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">跑分数据与贡献</h2>
          <p className="mt-2 text-zinc-400">
            跑分结果来自 radeonrun 仓库中公开的配方和结果文件，用于技术对比和复现，不对任何产品、驱动、模型或服务作担保或认证。跑分数字会随硬件、固件、驱动、模型版本、容器镜像、引擎版本和运行条件而变化，请勿当作你环境中的性能保证。博客文章和实测只反映当时的环境和版本，不构成购买建议。
          </p>
          <p className="mt-2 text-zinc-400">
            贡献通过 GitHub Pull Request 提交。提交配方、结果文件、文档或元数据，即表示你声明自己有权贡献这些内容，并同意本项目将其作为公开跑分数据集和网站的一部分展示、复制、转换和再分发。对不符合可复现与透明要求的内容，维护者可以拒绝、删除或加注说明。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">开源</h2>
          <p className="mt-2 text-zinc-400">
            本站的跑分数据、配方和相关工具以开源方式发布在 GitHub 上，代码和数据按各仓库中的许可使用。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">免责声明与责任限制</h2>
          <p className="mt-2 text-zinc-400">
            本站、跑分数据、支持助手、模型接口和本地客户端均按现状提供，不对准确性、可用性、适销性、特定用途适用性或不侵权作任何保证。
          </p>
          <p className="mt-2 text-zinc-400">
            在法律允许的最大范围内，对于因使用或无法使用本服务，或者执行方案、命令、下载的软件和模型而造成的任何损失，包括数据丢失、系统或驱动损坏、无法开机、停机、硬件问题和间接损失，RadeonArena 不承担责任。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">变更</h2>
          <p className="mt-2 text-zinc-400">
            我们可以随时修改、暂停或下线页面、数据、接口和功能，也会更新本条款，以页面顶部的日期为准。更新后继续使用，即表示你接受更新后的条款。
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

import type { Metadata } from "next";
import Link from "next/link";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Radeon 部署助手使用条款 - Radeon Arena",
  description: "Radeon 部署助手使用条款。",
  alternates: alternates("zh", "/local-helper/terms"),
};

export default function LocalHelperTermsPageZh() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link href="/zh/" className="text-sm text-radeon-400 hover:text-radeon-300">← 返回首页</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-zinc-50">Radeon 部署助手使用条款</h1>
      <p className="mt-3 text-sm text-zinc-500">最后更新：2026-12-01。</p>

      <div className="card mt-8 space-y-6 p-7 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">适用范围</h2>
          <p className="mt-2 text-zinc-400">
            Radeon 部署助手（以下简称“本软件”）由 RadeonArena 开发，免费、开源。安装或使用即表示接受本条款；不接受请勿安装，或卸载本软件。本软件调用的 Radeon Arena 在线服务适用<Link href="/zh/terms/" className="text-radeon-400 hover:underline">服务条款</Link>和<Link href="/zh/privacy/" className="text-radeon-400 hover:underline">隐私政策</Link>。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">本软件会做什么</h2>
          <p className="mt-2 text-zinc-400">
            本软件用于在你的电脑上搭建和运行本地大模型。它会按方案下载软件和模型、执行命令、安装、修改或删除程序、文件和配置，必要时以管理员身份运行，还可能设置开机自启、在本机开放端口。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">执行前授权</h2>
          <p className="mt-2 text-zinc-400">
            执行前，本软件列出全部步骤和每一步的风险。你授权一次后，它按顺序执行；遇到失败会停下，给出修复办法并询问你。请先阅读步骤并备份重要数据。风险标记仅供参考，未标风险不等于没有风险。你也可以不授权，只看方案后自行操作。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">第三方软件与模型</h2>
          <p className="mt-2 text-zinc-400">
            下载的模型、推理引擎和驱动受其各自许可约束，由你自行遵守。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">数据与隐私</h2>
          <p className="mt-2 text-zinc-400">
            完整对话、执行记录、评价、设置和已下载的模型、引擎存在你的电脑上（Windows 为 %LOCALAPPDATA%\RadeonLocalHelper，Linux 为 ~/.local/share/RadeonLocalHelper）；登录凭据存在用户目录下的 .config/radeon-arena。卸载时可选择是否删除。
          </p>
          <p className="mt-2 text-zinc-400">
            发给 Radeon Arena 的有：你的需求和状态文件（本机软硬件版本型号、内存和磁盘空间、已部署的服务及各自装了哪些东西，当前用的框架和模型、做到哪一步、各步结果和报错，你在设置里写的备注，以及这段对话的过程日志）；请求移除时，还有本机的部署记录（方案和执行过的命令、装了哪些东西及路径、服务进程的程序路径和启动命令，不含 API Key）。默认的助手模型也通过 Radeon Arena 模型接口调用；如果你在设置里配置了自己的模型服务，助手对话发往该服务，适用其政策，方案仍向 Radeon Arena 请求。
          </p>
          <p className="mt-2 text-zinc-400">
            本软件没有使用统计或遥测；本地服务只监听 127.0.0.1。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">开源</h2>
          <p className="mt-2 text-zinc-400">
            本软件以 MIT 许可证开源，源代码在 GitHub：<Link href="https://github.com/radeon-arena/radeon-local-helper" className="text-radeon-400 hover:underline">radeon-arena/radeon-local-helper</Link>。你可以审阅本软件会执行的全部操作。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">免责声明</h2>
          <p className="mt-2 text-zinc-400">
            本软件免费、开源，按现状提供，不作任何明示或默示的保证，包括适销性、特定用途适用性、不侵权，以及方案、命令和下载内容的正确性、安全性和可用性。
          </p>
          <p className="mt-2 text-zinc-400">
            使用本软件即表示你知晓：它会修改你的系统；大模型生成的方案和风险判断可能出错；第三方软件和模型可能有缺陷或安全问题。是否使用、授权哪些操作由你自行判断，风险和责任由你自行承担。
          </p>
          <p className="mt-2 text-zinc-400">
            在法律允许的最大范围内，RadeonArena 和本软件的贡献者不对任何直接、间接、附带或后果性损失负责，包括数据丢失、系统或驱动损坏、无法开机、硬件损坏和停机，即使事先已被告知可能发生。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">变更与联系</h2>
          <p className="mt-2 text-zinc-400">
            新版本可能更新本条款，安装新版本即表示接受。联系：admin@radeon-arena.com
          </p>
        </section>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "隐私政策 - Radeon Arena",
  description: "Radeon Arena 如何处理账户、会话、支持助手任务和站点数据。",
  alternates: alternates("zh", "/privacy"),
};

export default function PrivacyPageZh() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link href="/zh/" className="text-sm text-radeon-400 hover:text-radeon-300">← 返回首页</Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-zinc-50">隐私政策</h1>
      <p className="mt-3 text-sm text-zinc-500">最后更新：2026-11-29。</p>

      <div className="card mt-8 space-y-6 p-7 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">账户与登录</h2>
          <p className="mt-2 text-zinc-400">
            浏览本站不需要登录，使用支持助手和模型接口需要登录。启用 GitHub 登录时，使用 Radeon Arena 自己的 OAuth 应用，带 state 和 PKCE。GitHub 访问令牌只用来读取你的身份以及公开邮箱或已验证的主邮箱，读取后即丢弃。每个账户都必须有已验证的邮箱；GitHub 没有提供时，我们会请你填写邮箱并用验证码确认。我们不收集手机号。邮箱验证码只能用一次，10 分钟后失效。我们保存显示名、登录方的稳定标识、已验证邮箱、头像地址、角色、账户状态和登录时间。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">会话、设备与部署记录</h2>
          <p className="mt-2 text-zinc-400">
            网页会话令牌和设备令牌都是随机值，只保存其哈希。网页会话使用 Secure、HttpOnly、SameSite=Lax 的 Cookie。设备记录包括安装标识、名称、创建和最近使用时间以及吊销状态。为防止滥用，IP 地址只保留 IPv4 /24 或 IPv6 /48 前缀。
          </p>
          <p className="mt-2 text-zinc-400">
            每次部署、问答或排障，账户下只留一条记录：时间、结果状态、所用配方，以及机器的软硬件版本型号（显卡、内存、操作系统、ROCm、Docker 等）。在账户页可以查看这些记录、导出账户数据、吊销设备和删除账户；删除账户会同时删除这些记录和设备凭据。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">对话不保存</h2>
          <p className="mt-2 text-zinc-400">
            对话记录保存在你自己电脑上的本地客户端里。服务器不保存对话：进行中的对话为了能多轮往来，会临时留在服务器上（保存前已对常见的 API 令牌、Authorization 头、key 和 password 赋值、IP 地址和用户目录中的用户名打码）。无论是否结束，都在最后一次活动 24 小时后删除，在此之前会整理成案例。之后再接着聊，客户端只需描述对话进行到哪了（例如当前方案和执行到哪一步），不会上传历史。GitHub 访问令牌、OAuth 授权码、网页会话令牌、设备令牌、Cookie 和 API Key 都不会写入对话。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">支持助手与模型处理</h2>
          <p className="mt-2 text-zinc-400">
            问题、机器配置、方案和诊断会发送给合作方 AMD RadeonCloud 提供的大模型服务。为了作答，大模型会查询 Radeon Arena 服务器上的知识库和经验库（查到的内容会交给大模型），也可能向 DuckDuckGo 和 GitHub 发送搜索词并抓取公开网页。生成方案后，大模型还会逐条检查要执行的命令并标出风险。请不要附带凭据或无关的个人信息。
          </p>
          <p className="mt-2 text-zinc-400">
            整理案例时，会再打码一次（另外去掉邮箱、网卡地址、内网主机名、各类账户和设备编号），由上面的大模型整理成案例：软硬件版本型号、搭建方法、遇到的问题和解决办法、结果和速度。案例里不含任何用户信息，用来改进以后的回答，只由支持助手读取，不对外开放。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">模型接口</h2>
          <p className="mt-2 text-zinc-400">
            登录用户可以通过 Radeon Arena 的模型接口调用大模型，请求会转发给合作方 AMD RadeonCloud 提供的大模型服务。我们只按账户和日期记录调用次数和用量，不保存请求和回复内容。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">静态托管与第三方请求</h2>
          <p className="mt-2 text-zinc-400">
            本站是静态网站，经 Cloudflare 和 nginx 源站提供。浏览器从本站的 /data/bundle.json 读取跑分数据，该文件由公开的 radeonrun 仓库生成。GitHub、Hugging Face、ROCm 等外部链接和社区资源适用其各自的政策。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">GitHub 贡献</h2>
          <p className="mt-2 text-zinc-400">
            提交配方或跑分结果通过 GitHub 的 Pull Request 和 Issue 进行。GitHub 账户信息、提交元数据、评论和评审记录由 GitHub 处理，并按 GitHub 的平台规则和政策公开。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">统计</h2>
          <p className="mt-2 text-zinc-400">
            本站使用自有的统计脚本，不使用第三方统计服务。脚本会把页面浏览、点击（链接文字和地址）、来源页、时区、浏览器语言、窗口尺寸、浏览器是否报告为自动化程序、停留时长和滚动深度发送到本站的 /event 接口，并用保存在浏览器本地存储里的随机访客 ID 和会话 ID 关联。另有一个 ra_lang Cookie 记录你上次用的是中文还是英文，账户页据此显示相同的语言。托管和 DNS 服务商可能保留常规运行日志，例如安全、稳定性和防滥用所需的请求元数据。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">保留期限与变更</h2>
          <p className="mt-2 text-zinc-400">
            网页会话 30 天无活动即过期，设备凭据 90 天未使用即失效。运行和审计记录只在安全与支持需要的范围内保留。收集方式发生重大变化时，我们会提前或同时更新本说明。联系：admin@radeon-arena.com。
          </p>
        </section>
      </div>
    </section>
  );
}

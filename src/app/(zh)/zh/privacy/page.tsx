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
      <p className="mt-3 text-sm text-zinc-500">最后更新：2026-12-30。</p>

      <div className="card mt-8 space-y-6 p-7 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">账户</h2>
          <p className="mt-2 text-zinc-400">
            浏览本站无需登录；支持助手、ROCm 助手和模型接口需登录。可用 GitHub 或邮箱验证码登录，GitHub 令牌读取身份和邮箱后即丢弃。我们保存显示名、登录方标识、已验证邮箱、头像地址、角色、账户状态和登录时间，不收集手机号。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">会话、设备与部署记录</h2>
          <p className="mt-2 text-zinc-400">
            网页会话令牌和设备令牌只存哈希，网页会话使用 Secure、HttpOnly Cookie。每次部署、问答或排障，账户下只留时间、结果、所用配方和软硬件版本型号。在账户页可导出数据、撤销设备、删除账户（同时删除这些记录）。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">对话</h2>
          <p className="mt-2 text-zinc-400">
            完整对话保存在你电脑上的客户端里。服务器只临时保存进行中的对话，最后一次活动 24 小时后删除；之后继续时客户端只发送对话当前状态，不上传历史。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">大模型与经验库</h2>
          <p className="mt-2 text-zinc-400">
            问题、状态文件、方案和报错，以及请求移除时客户端发来的本机部署记录（执行过的命令、装了哪些东西及路径、服务进程的程序路径和启动命令），会发给合作方 AMD RadeonCloud 的大模型服务。大模型会查询本站知识库和经验库，也可能联网搜索和抓取公开网页。对话删除前会整理成案例（软硬件版本型号、搭建方法、问题与解决办法），不含用户信息，只供支持助手使用。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">模型接口</h2>
          <p className="mt-2 text-zinc-400">
            模型接口的请求转发给合作方 AMD RadeonCloud 的大模型服务。只按账户记录每日调用次数和用量，不保存请求和回复。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">ROCm 助手</h2>
          <p className="mt-2 text-zinc-400">
            向 ROCm 助手提的问题，连同同一段对话里前面的几轮，转发给合作方 AMD RadeonCloud 的大模型服务。每次提问只记录账户、时间、问题长度、用到了知识库里的哪些记录、token 数和回答用时，不保存问题和回答。对话列表保存在你浏览器的本地存储里，可以在那里删除。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">托管与第三方</h2>
          <p className="mt-2 text-zinc-400">
            本站经 Cloudflare 和 nginx 提供，跑分数据读自 /data/bundle.json。GitHub、Hugging Face 等外部站点适用各自政策；在 GitHub 上的贡献由 GitHub 处理和公开。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">统计</h2>
          <p className="mt-2 text-zinc-400">
            本站用自有脚本统计，不用第三方服务：记录页面浏览、点击、来源页、时区、浏览器语言、窗口尺寸、是否自动化程序、停留时长和滚动深度，用浏览器本地的随机 ID 关联；ra_lang Cookie 记住界面语言。托管和 DNS 服务商可能保留常规运行日志。
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-zinc-100">保留期限与变更</h2>
          <p className="mt-2 text-zinc-400">
            网页会话 30 天无活动过期，设备授权和 OAuth 登录的凭据 90 天未用失效；所有登录设备都可在账户页撤销。收集方式有重大变化时更新本页。联系：admin@radeon-arena.com。
          </p>
        </section>
      </div>
    </section>
  );
}

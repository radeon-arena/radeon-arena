import type { Metadata } from "next";
import Link from "next/link";
import { API } from "@/lib/site";
import { alternates } from "@/lib/i18n";
import { C, Code, CodeLink, DEVICE_ZH, Endpoint, ERROR, FOLLOW_UP_ZH, H3, PLAIN_ZH, POLL, PROFILE, REGISTER_ZH, SDK_ZH, Section, Table, TASK, TASK_PLAIN, VALIDATE_ZH } from "@/views/docsParts";

export const metadata: Metadata = {
  title: "API 文档 - Radeon Arena",
  description: "通过 A2A JSON-RPC 调用 AMD GPU 支持助手：鉴权、纯文字和动作、JSON Schema、回复类型、错误码和限额。",
  alternates: alternates("zh", "/docs"),
};

const TOC = [
  ["overview", "概览"],
  ["quickstart", "快速上手"],
  ["authentication", "鉴权"],
  ["requests", "请求"],
  ["plain-text", "纯文字"],
  ["actions", "动作"],
  ["responses", "回复"],
  ["data-types", "数据类型"],
  ["schemas", "JSON Schema"],
  ["errors", "错误"],
  ["limits", "限额"],
  ["data-handling", "数据处理"],
  ["agent-card", "Agent Card"],
  ["versioning", "版本"],
] as const;

const ASK_ZH = `# TOKEN 是第 1 步拿到的 access_token
MSG_ID=$(python3 -c 'import uuid; print(uuid.uuid4())')
curl -s https://radeon-arena.com/a2a \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'A2A-Version: 1.0' \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc": "2.0", "id": 1, "method": "SendMessage", "params": {
        "message": {"messageId": "'"$MSG_ID"'", "role": "ROLE_USER",
          "parts": [{"text": "在 Ubuntu 上怎么确认 PyTorch 能识别我的 Radeon 显卡？"}]},
        "configuration": {"returnImmediately": true, "historyLength": 0}}}'
# => result.task，含任务 id、contextId 和状态`;

const EXAMPLES_ZH = `{"action": "ask", "question": "哪个 ROCm 版本支持 gfx1151？",
 "state": {...}, "language": "zh"}

{"action": "troubleshoot", "error_text": "RuntimeError: No HIP GPUs are available",
 "context": "WSL2，PyTorch 用的是 ROCm 版", "state": {...}, "language": "zh"}

{"action": "start", "need": "跑个 30B 左右的模型，提供 OpenAI 兼容接口",
 "state": {..., "situation": {"kind": "deploy", "framework": ["Lemonade", "llama.cpp"], ...}},
 "language": "zh"}

{"action": "report_issue", "step_id": "s2",
 "error_text": "docker: permission denied while trying to connect to the docker daemon socket",
 "state": {..., "situation": {"kind": "deploy", "plan": {...}, "current_step": "s2"}}}

{"action": "report_result", "success": true, "note": "接口已能正常回复",
 "state": {..., "situation": {...}}}

{"action": "remove", "need": "把 Qwen3-8B 模型删了，llama.cpp 留着",
 "deployments": [{"service": "arena-8080", "label": "llama.cpp", "base_url": "http://127.0.0.1:8080/v1",
                  "record": {"plan": {...}, "footprint": [...], "executed": [...], "process": {...}}}],
 "state": {...}, "language": "zh"}`;

const EP_LABELS: [string, string, string] = ["请求体", "返回", "错误"];

export default function ApiDocsPageZh() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
        <aside className="hidden lg:block">
          <nav aria-label="本页目录" className="sticky top-20 text-sm">
            <p className="mb-2 font-semibold text-zinc-100">本页目录</p>
            <ul className="space-y-1.5">
              {TOC.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-zinc-400 hover:text-radeon-400">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="min-w-0 max-w-3xl space-y-10">
          <header id="overview" className="scroll-mt-20">
            <p className="text-sm font-medium text-radeon-500">Radeon Arena API</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-zinc-50">API 文档</h1>
            <p className="mt-4 text-lg leading-8 text-zinc-400">
              通过 Radeon Arena API，你的应用或 AI 智能体可以调用 AMD GPU 支持助手。它回答在 AMD 显卡、Ryzen AI 和
              ROCm 上做 AI 的问题，诊断报错，编写本地大模型部署方案。回答引用 AMD 官方 ROCm
              社区支持 FAQ 和 AMD 公开文档，知识库每天收录新的官方资料。
            </p>
            <nav aria-label="本页目录" className="mt-6 lg:hidden">
              <p className="text-sm font-semibold text-zinc-100">本页目录</p>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {TOC.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="text-zinc-400 hover:text-radeon-400">{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
            <Table
              rows={[
                ["协议", "A2A 1.0 和 0.3，基于 HTTPS 的 JSON-RPC 2.0"],
                ["接口地址", <C key="e">POST {API.endpoint}</C>],
                ["Agent Card", <CodeLink key="a" href={API.agentCard}>GET /.well-known/agent-card.json</CodeLink>],
                ["输入", "提问可以只发文字，也可以发一个带 action 的 data 部件；可附截图（图片文件部件）"],
                ["输出", "每条回复都有一个 text 部件和一个带 schema 的 data 部件"],
                ["JSON Schema", <span key="s"><CodeLink href={API.requestSchema}>request.v1.json</CodeLink>{" "}<CodeLink href={API.replySchema}>reply.v1.json</CodeLink></span>],
                ["支持的框架", <span key="f"><CodeLink href={API.frameworks}>GET /a2a/frameworks</CodeLink>（无需登录）：AMD Lemonade、llama.cpp、Ollama、LM Studio、vLLM、SGLang、Strata、Radiance</span>],
                ["鉴权", "免费账户的 Bearer 令牌"],
                ["限频", "每个账户每分钟 30 条消息，同时处理 5 条"],
                ["回复语言", <span key="l">任意请求里设 <C>language</C>：<C>en</C> 或 <C>zh</C></span>],
                ["流式", <span key="p"><C>SendStreamingMessage</C> 和 <C>SubscribeToTask</C>，也可以用 <C>GetTask</C> 轮询</span>],
                ["推送通知", "不支持"],
              ]}
            />
          </header>

          <Section id="quickstart" title="快速上手">
            <p><strong className="text-zinc-100">1. 拿到令牌。</strong>使用者在浏览器里登录并授权一次；也可以用<a href="#email-code" className="text-radeon-500 hover:text-radeon-600">邮箱验证码</a>。</p>
            <Code lang="bash">{DEVICE_ZH}</Code>
            <p><strong className="text-zinc-100">2. 提问。</strong>直接发文字。</p>
            <Code lang="bash">{ASK_ZH}</Code>
            <p>
              <strong className="text-zinc-100">3. 轮询回复。</strong>每 5 秒调用一次 <C>GetTask</C>，直到状态不再是{" "}
              <C>TASK_STATE_SUBMITTED</C> 或 <C>TASK_STATE_WORKING</C>，可能要等几分钟。回答在 <C>result.artifacts</C> 和{" "}
              <C>result.status.message</C> 里。
            </p>
            <Code lang="bash">{POLL}</Code>
            <p>
              用官方的 A2A Python SDK，第 2、3 步是一次调用。它的客户端默认走流式，事件从同一个连接陆续到达，连接一直开到回答出来：
            </p>
            <Code lang="python">{SDK_ZH}</Code>
          </Section>

          <Section id="authentication" title="鉴权">
            <p>
              每次请求 <C>/a2a</C> 都要带 <C>Authorization: Bearer &lt;token&gt;</C>。令牌免费，有三种取法：邮箱验证码、设备授权（OAuth
              2.0 设备授权，RFC 8628）和 OAuth 2.0 授权码流程。后两种是标准流程，接口地址也写在{" "}
              <C>/.well-known/oauth-authorization-server</C> 和 Agent Card 里。
            </p>
            <p>
              你的应用或智能体不用登录 GitHub，也不经手使用者的密码：使用者把邮箱里收到的验证码告诉你，或者在浏览器里登录并授权一次。账户在使用者第一次验证邮箱或登录时自动建立。
            </p>
            <H3 id="email-code">邮箱验证码</H3>
            <Endpoint
              labels={EP_LABELS}
              route="POST /a2a/register"
              body={<span><C>install_id</C>（你生成的 UUID）、<C>email</C></span>}
              returns={<span><C>200</C> <C>{"{\"status\": \"code_sent\", \"install_id\": \"...\", \"expires_in\": 600, \"next\": {...}}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>install_id must be a UUID</C> 或 <C>invalid_email</C></span>,
                <span key="2"><C>409</C> <C>install_id already registered</C></span>,
                <span key="3"><C>429</C> <C>rate_limited</C></span>,
                <span key="4"><C>503</C> <C>registration_unavailable</C> 或 <C>mail_unavailable</C></span>,
              ]}
            />
            <Endpoint
              labels={EP_LABELS}
              route="POST /a2a/register/verify"
              body={<span><C>install_id</C>、<C>email</C>、<C>code</C></span>}
              returns={<span><C>200</C> <C>{"{\"install_id\": \"...\", \"token\": \"...\", \"token_type\": \"Bearer\"}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>expired_code</C> 或 <C>incorrect_code</C>（以及上面的请求体错误）</span>,
                <span key="2"><C>403</C> <C>account_blocked</C></span>,
                <span key="3"><C>409</C> <C>install_id already registered</C></span>,
                <span key="4"><C>429</C> <C>rate_limited</C></span>,
                <span key="5"><C>503</C> <C>registration_unavailable</C></span>,
              ]}
            />
            <p>验证码是 6 位数字，10 分钟内有效，输错 5 次作废。可以请使用者把验证码告诉你，也可以改用设备授权。</p>
            <Code lang="bash">{REGISTER_ZH}</Code>
            <H3>设备授权</H3>
            <p>
              OAuth 2.0 设备授权（RFC 8628），适合收不到跳转的客户端（命令行、终端里的智能体）：使用者在任何一台设备的浏览器里打开{" "}
              <C>verification_uri</C>，登录 Radeon Arena，核对或输入 <C>user_code</C>，然后授权或拒绝。不用注册、没有密钥，
              <C>client_id</C> 自己取一个名字，会显示在“授权设备”页上。没登录时先到登录页（GitHub 或邮箱验证码），登录后回到这一页；下面
              OAuth 的“授权应用”页也一样。每个账户都必须有已验证的邮箱：GitHub 登录时读取公开邮箱或已验证的主邮箱；GitHub
              上没有时，使用者先填写邮箱并用验证码确认，再授权。
            </p>
            <Endpoint
              labels={EP_LABELS}
              route="POST /oauth/device_authorization"
              body={<span>表单或 JSON：<C>client_id</C>、<C>scope=a2a</C>（可选）</span>}
              returns={<span><C>200</C> <C>{"{\"device_code\", \"user_code\", \"verification_uri\", \"verification_uri_complete\", \"expires_in\": 600, \"interval\": 5}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>invalid_request</C>（没有 <C>client_id</C>，或它不是 1 到 100 个不含空格的可打印字符）或 <C>invalid_scope</C></span>,
                <span key="2"><C>429</C> <C>slow_down</C>：同一 IP 请求过多</span>,
              ]}
            />
            <Endpoint
              labels={EP_LABELS}
              route="POST /oauth/token"
              body={<span>表单或 JSON：<C>grant_type=urn:ietf:params:oauth:grant-type:device_code</C>、<C>device_code</C>、<C>client_id</C></span>}
              returns={<span><C>200</C> <C>{"{\"access_token\", \"token_type\": \"Bearer\", \"scope\": \"a2a\", \"expires_in\"}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>authorization_pending</C>：使用者还没授权，继续轮询</span>,
                <span key="2"><C>400</C> <C>slow_down</C>：轮询快于 <C>interval</C>，此后把轮询间隔加长 5 秒</span>,
                <span key="3"><C>400</C> <C>access_denied</C>：使用者拒绝了</span>,
                <span key="4"><C>400</C> <C>expired_token</C>：<C>device_code</C> 已过期（10 分钟）或已用过</span>,
                <span key="5"><C>400</C> <C>invalid_grant</C>：<C>device_code</C> 不存在，或 <C>client_id</C> 与发起时不同</span>,
                <span key="6"><C>400</C> <C>invalid_request</C>：缺少 <C>device_code</C> 或 <C>client_id</C></span>,
                <span key="7"><C>429</C> <C>slow_down</C>：同一 IP 提交了过多不存在的 <C>device_code</C></span>,
              ]}
            />
            <p>
              命令见<a href="#quickstart" className="text-radeon-500 hover:text-radeon-600">快速上手</a>。
              <C>verification_uri_complete</C> 带着 <C>user_code</C>，适合做成链接或二维码。早先的 <C>POST /api/device/start</C> 和{" "}
              <C>POST /api/device/token</C> 已在 0.2.101 下线，返回 <C>410</C>；用它们拿到的令牌照常可用。
            </p>
            <H3>OAuth 2.0</H3>
            <p>
              适合要替使用者登录的第三方智能体或应用：标准授权码流程，必须用 PKCE（<C>S256</C>）。不用注册、没有密钥，
              <C>client_id</C> 自己取一个名字，会显示在“授权应用”页上；<C>redirect_uri</C> 必须是 https，或本机回环地址上的
              http（<C>127.0.0.1</C>、<C>localhost</C>、<C>[::1]</C>，端口任意）。授权范围只有 <C>a2a</C>。服务器信息在
              <C>/.well-known/oauth-authorization-server</C>。
            </p>
            <Endpoint
              labels={EP_LABELS}
              route="GET /oauth/authorize"
              body={<span><C>response_type=code</C>、<C>client_id</C>、<C>redirect_uri</C>、<C>code_challenge</C>、<C>code_challenge_method=S256</C>、<C>state</C>（可选）、<C>scope=a2a</C>（可选）</span>}
              returns={<span>使用者登录并授权后跳回 <C>redirect_uri?code=...&amp;state=...</C>；拒绝时带 <C>error=access_denied</C></span>}
              errors={[
                <span key="1">参数有误时跳回 <C>redirect_uri</C> 并带 <C>error=invalid_request</C>、<C>unsupported_response_type</C> 或 <C>invalid_scope</C>；<C>client_id</C> 或 <C>redirect_uri</C> 不合规时只显示错误页，不跳转</span>,
              ]}
            />
            <Endpoint
              labels={EP_LABELS}
              route="POST /oauth/token"
              body={<span>表单或 JSON：<C>grant_type=authorization_code</C>、<C>code</C>、<C>redirect_uri</C>、<C>client_id</C>、<C>code_verifier</C></span>}
              returns={<span><C>200</C> <C>{"{\"access_token\", \"token_type\": \"Bearer\", \"scope\": \"a2a\", \"expires_in\"}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>invalid_grant</C>：授权码未知、过期（10 分钟）、已用过，或与授权请求不符</span>,
                <span key="2"><C>400</C> <C>unsupported_grant_type</C> 或 <C>invalid_request</C></span>,
                <span key="3"><C>429</C> <C>slow_down</C></span>,
              ]}
            />
            <H3>令牌有效期</H3>
            <p>
              设备授权和 OAuth 得到的令牌 90 天不用就失效；邮箱验证得到的令牌不会按时间失效。三种方式得到的令牌都可以在
              <a href="/me" className="text-radeon-500 hover:text-radeon-600">账户</a>页撤销。
            </p>
          </Section>

          <Section id="requests" title="请求">
            <Table
              head={["请求头", "值"]}
              rows={[
                [<C key="1">Authorization</C>, <C key="2">Bearer &lt;token&gt;</C>],
                [<C key="1">Content-Type</C>, <C key="2">application/json</C>],
                [<C key="1">A2A-Version</C>, <span key="2"><C>1.0</C>，配本页的方法名</span>],
              ]}
            />
            <p>
              请求体最大 32 MB。请从服务器或本地进程调用：<C>/a2a</C> 不返回 CORS 头，其他域名的网页无法直接调用。
            </p>
            <H3>SendMessage</H3>
            <Table
              head={["参数", "类型", "说明"]}
              rows={[
                [<C key="1">message.messageId</C>, "string", "每条消息唯一。同一条消息还在处理时又发来一遍，返回它开的那个任务，不会处理两次。"],
                [<C key="1">message.role</C>, "string", <C key="3">ROLE_USER</C>],
                [<C key="1">message.parts</C>, "array", <span key="3">一个 <C>text</C> 部件（见<a href="#plain-text" className="text-radeon-500 hover:text-radeon-600">纯文字</a>），或一个带 <C>action</C> 的 <C>data</C> 部件（见<a href="#actions" className="text-radeon-500 hover:text-radeon-600">动作</a>）。</span>],
                [<span key="1"><C>message.taskId</C>、<C>message.contextId</C></span>, "string", <span key="3">两个都填：继续一个 <C>TASK_STATE_INPUT_REQUIRED</C> 的任务。只填 <C>contextId</C>：接着这段对话说，另开一个任务。</span>],
                [<C key="1">configuration.returnImmediately</C>, "boolean", <span key="3">立即返回任务，再用 <C>GetTask</C> 轮询。不设时最多等 90 秒。</span>],
                [<C key="1">configuration.historyLength</C>, "integer", <span key="3">返回的任务里 <C>history</C> 带最近几条消息，<C>0</C> 为不带；不填时带回整段对话。</span>],
              ]}
            />
            <p>返回 <C>result.task</C>。</p>
            <H3>GetTask</H3>
            <Table
              head={["参数", "类型", "说明"]}
              rows={[
                [<C key="1">id</C>, "string", "任务 id"],
                [<C key="1">historyLength</C>, "integer", <span key="3">同 <C>SendMessage</C>。轮询时填 <C>0</C>；<C>status.message</C> 里的回复不受影响。</span>],
              ]}
            />
            <p>返回的 <C>result</C> 就是任务本身。轮询不计入消息限频。</p>
            <H3 id="waiting">等回复</H3>
            <p>一条回复可能要几分钟。等它有三种办法：</p>
            <Table
              head={["办法", "怎么做"]}
              rows={[
                ["轮询", <span key="2"><C>SendMessage</C> 带 <C>returnImmediately: true</C>，然后每 5 秒调用一次 <C>GetTask</C>，直到状态不再是 <C>TASK_STATE_SUBMITTED</C> 或 <C>TASK_STATE_WORKING</C>。第一次返回的只表示任务已接收，被拒绝的结果也要用 <C>GetTask</C> 才看得到。</span>],
                ["流式", <span key="2"><C>SendStreamingMessage</C>，参数同 <C>SendMessage</C>。返回的是 SSE 事件：任务、状态更新，文字任务还有 artifact。连接一直开到回复出来，中间每 3 秒有一个心跳。<C>SubscribeToTask</C> 带 <C>id</C> 可以接着收一个还在处理的任务。</span>],
                ["等待", <span key="2"><C>SendMessage</C> 不带 <C>returnImmediately</C> 时最多等 90 秒。到时回复还没好，返回的任务是 <C>TASK_STATE_WORKING</C>，接着用 <C>GetTask</C> 或 <C>SubscribeToTask</C>。</span>],
              ]}
            />
            <H3>其他方法</H3>
            <p>
              <C>ListTasks</C> 返回本账户的任务，带 <C>contextId</C> 时只返回这一个会话的。<C>CancelTask</C> 带 <C>id</C>{" "}
              结束一个任务（<C>TASK_STATE_CANCELED</C>）。任务只有创建它的账户的令牌能读，其他账户得到 <C>Task not found</C>（<C>-32001</C>）。
              向已完成、失败、被拒绝或已取消的任务发消息，返回 <C>-32004</C>。
            </p>
            <p>
              本页的方法名是 A2A 1.0 的名字，必须带 <C>A2A-Version: 1.0</C> 请求头（不带返回 <C>-32009</C>）。0.3 的方法名（<C>message/send</C>、<C>message/stream</C>、<C>tasks/get</C>、<C>tasks/cancel</C>、<C>tasks/resubscribe</C>）在同一个地址上也能用，请求和返回都是 0.3 的格式；发的时候不带这个请求头，或写 <C>A2A-Version: 0.3</C>。
            </p>
          </Section>

          <Section id="plain-text" title="纯文字">
            <p>
              最简单的请求是一条只有 text 部件的消息：问一个在 AMD 硬件上做 AI 的问题，或者贴一段报错让它解释。不需要 data 部件，也不用看 Schema，任何 A2A 客户端都能发。
            </p>
            <Table
              head={["要做什么", "怎么发"]}
              rows={[
                ["提问", <span key="2">一个 text 部件，不带 <C>taskId</C> 和 <C>contextId</C></span>],
                ["针对某台机器提问", <span key="2">text 部件之外再加一个 data 部件，里面放 <C>state</C>（<a href="#state" className="text-radeon-500 hover:text-radeon-600">状态文件</a>）</span>],
                ["接着这段对话说", <span key="2">一个 text 部件，带原来的 <C>contextId</C>，不带 <C>taskId</C></span>],
                ["回答 Agent 的反问", <span key="2">一个 text 部件，带那个 <C>TASK_STATE_INPUT_REQUIRED</C> 任务的 <C>taskId</C> 和 <C>contextId</C></span>],
              ]}
            />
            <p>针对某台机器的提问，以及同一段对话里的下一问：</p>
            <Code lang="json">{PLAIN_ZH}</Code>
            <p>
              回答一出来，任务就结束：状态是 <C>TASK_STATE_COMPLETED</C>，回答同时在 <C>artifacts</C> 和 <C>status.message</C> 里，都是一个 text 部件加一个 <C>radeonrun.answer/v1</C> 的 data 部件。结束的任务不再收消息，所以对话的下一条消息只带 <C>contextId</C>，会另开一个任务。Agent 需要先问清楚时，任务是 <C>TASK_STATE_INPUT_REQUIRED</C>，回复是 <C>radeonrun.need_info/v1</C>，你的回答发到这个任务里。
            </p>
            <p>
              文字旁边的 data 部件只读 <C>state</C> 和 <C>language</C>，别的字段不读。纯文字得到的总是一段文字回答。要部署或移除方案，或者要一步步列出、标了风险的修复步骤，请发<a href="#actions" className="text-radeon-500 hover:text-radeon-600">动作</a>。
            </p>
          </Section>

          <Section id="actions" title="动作">
            <p>
              带 <C>action</C> 的 data 部件得到结构化的回复。<C>ask</C>、<C>troubleshoot</C>、<C>start</C>、<C>remove</C>{" "}
              开一个新任务，整段对话都在这个任务里：每次回复后任务是 <C>TASK_STATE_INPUT_REQUIRED</C>，在里面继续追问，<C>report_result</C>{" "}
              才结束它。第一条消息既没有文字也没有 <C>action</C> 时，任务被拒绝，错误码是 <C>action_required</C>。请求的
              Schema 是 <a href={API.requestSchema} className="text-radeon-500 hover:text-radeon-600">request.v1.json</a>。
            </p>
            <p>
              截图（设置窗口、报错、版本信息）可以作为文件部件放在同一条消息里：
              <C>{'{"raw": "<base64>", "mediaType": "image/png", "filename": "settings.png"}'}</C>。支持 PNG、JPEG、WebP、GIF，
              最多 4 张、每张不超过 5 MB。Agent 读出图中内容，当作该动作文字字段（<C>question</C>、<C>need</C>、<C>text</C>、
              <C>choice</C>、<C>error_text</C> 或 <C>note</C>）的一部分处理；其他文件忽略，图片读完不保存。
            </p>
            <Table
              head={["action", "任务", "字段", "回复"]}
              rows={[
                [<C key="1">ask</C>, "新任务", <span key="3"><C>question</C>（必填，最多 4,000 字符）、<C>state</C></span>, <span key="4"><C>radeonrun.answer/v1</C> 或 <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">troubleshoot</C>, "新任务", <span key="3"><C>error_text</C>（必填，取最后 4,096 个字符）、<C>context</C>（最多 2,000）、<C>state</C></span>, <span key="4"><C>radeonrun.fix/v1</C> 或 <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">start</C>, "新任务", <span key="3"><C>state</C>（必填）、<C>need</C>（必填：要运行的模型或任务，最多 2,000）；分步部署时加 <C>guided: true</C>，<C>need</C> 可省；要先选模型再选框架时再加 <C>{'guided_first: "model"'}</C></span>, <span key="4"><C>radeonrun.plan/v1</C> 或 <C>radeonrun.need_info/v1</C>；分步部署时为推荐框架（先选模型时为推荐模型）的 <C>radeonrun.options/v1</C></span>],
                [<C key="1">remove</C>, "新任务", <span key="3"><C>need</C>（必填：用户的原话，最多 2,000）、<C>deployments</C>（必填：客户端记下的本机部署，每项 <C>service</C>、<C>label</C>、<C>base_url</C>、<C>model</C>、<C>record</C>：方案和每步命令、<C>footprint</C>、实际执行过的步骤和修复、服务进程；不含 API Key）、<C>state</C>（必填）</span>, <span key="4">Agent 判断要移除什么，不清楚时返回 <C>radeonrun.need_info/v1</C> 询问；否则返回 <C>purpose</C> 为 <C>remove</C> 的 <C>radeonrun.plan/v1</C>。之后同部署任务</span>],
                [<C key="1">answer</C>, "同一任务", <span key="3"><C>text</C>（必填，最多 4,000）、<C>state</C>（含 <C>situation</C>；部署和移除任务里必填）</span>, "同类型的下一条回复"],
                [<C key="1">choose</C>, "同一任务", <span key="3"><C>stage</C>（必填：<C>framework</C> 或 <C>model</C>）、<C>choice</C>（必填，自由文本，最多 2,000：可以是推荐里的，也可以是推荐以外的任何选择、偏好或提问）、<C>state</C>（必填，含 <C>situation</C>）</span>, <span key="4"><C>framework</C> 之后：推荐模型的 <C>radeonrun.options/v1</C>（用户提问时会再次给出框架推荐）；<C>model</C> 之后：<C>radeonrun.plan/v1</C></span>],
                [<C key="1">report_issue</C>, "同一任务", <span key="3"><C>error_text</C>（必填）、<C>step_id</C>（方案步骤，如 <C>s2</C>）、<C>state</C>（必填）</span>, <span key="4"><C>radeonrun.fix/v1</C> 或 <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">report_result</C>, "同一任务", <span key="3"><C>success</C>（必填，布尔值：使用者的问题有没有解决）、<C>note</C>（最多 1,000）、<C>state</C>（含 <C>situation</C>；部署和移除任务里必填）</span>, <span key="4"><C>radeonrun.result/v1</C>，任务随即结束。</span>],
              ]}
            />
            <p>没标必填的字段都是可选的。在已有任务里，只带 text 部件的消息按追问处理。</p>
            <H3 id="language">回复语言</H3>
            <p>
              任何动作都可以带 <C>language</C>：<C>en</C> 为英文，<C>zh</C> 为简体中文。它决定回复的语言，包括引用标签和已知问题修复步骤。设置后在同一任务里一直有效，直到再次指定。不指定时，按你提问所用的语言回复。可以带地区后缀，如 <C>zh-CN</C>；其他取值返回
              <C>invalid_language</C>。字段名、Schema 名、枚举值和错误码在所有语言下都相同。
            </p>
            <H3>示例</H3>
            <Code lang="json">{EXAMPLES_ZH}</Code>
            <p>在同一任务里追问：</p>
            <Code lang="json">{FOLLOW_UP_ZH}</Code>
            <H3 id="state">状态文件 state</H3>
            <Code lang="json">{PROFILE}</Code>
            <p>
              <C>state</C> 写这台机器的情况和对话进行到哪一步。部署和移除任务必须带；提问和排障可以不带，但回复就不针对这台机器，对话被删除后也接不上。
            </p>
            <p>
              带状态文件时，上面的字段都必须有，只有 <C>gtt_gb</C>、<C>pci_slot</C>、<C>hip_index</C>、<C>user_groups</C>、<C>label</C> 和 <C>footprint</C> 可以省；不知道或还不适用的填 <C>null</C> 或空列表，示例里的 <C>...</C> 表示省略的其余字段。Schema 里没有的字段可以带，但不会被读取；其他值得说明的情况写进 <C>notes</C>（最多用 4,000 字符）。
            </p>
            <p>
              <C>gfx</C> 是 GPU 架构代号，如 <C>gfx1151</C> 或 <C>gfx1201</C>；<C>gpus</C> 最多列 16 块 GPU。容量单位是 GiB。<C>mcp_client</C> 和 <C>version</C> 填你的应用或 agent 的名字和版本，不用 MCP 也填在这里；<C>transport</C> 和 <C>executor</C> 可以留 <C>null</C>。在 WSL 里，系统、内存和磁盘填 Linux 这一侧的，<C>driver_version</C> 填 Windows 驱动，<C>kfd_access</C> 填 <C>null</C>，Windows 版本写进 <C>notes</C>。软硬件部分每次请求重新检测。对话删除后，账户下只留软硬件版本型号，备注和已运行的服务不留。
            </p>
          </Section>

          <Section id="responses" title="回复">
            <p>
              同一个状态的含义，看任务是怎么开的：用文字开的，还是用动作开的。第一条消息没有 <C>action</C> 的任务属于前一种。
            </p>
            <Table
              head={["状态", "含义"]}
              rows={[
                [<span key="1"><C>TASK_STATE_SUBMITTED</C>、<C>TASK_STATE_WORKING</C></span>, "还在处理，继续轮询，或者保持流式连接。"],
                [<C key="1">TASK_STATE_INPUT_REQUIRED</C>, <span key="2"><strong className="text-zinc-100">文字开的：</strong>Agent 反问了一个问题，在同一任务里回答。<br /><strong className="text-zinc-100">动作开的：</strong>回复已就绪，可以在同一任务里继续追问。</span>],
                [<C key="1">TASK_STATE_COMPLETED</C>, <span key="2"><strong className="text-zinc-100">文字开的：</strong>回答已就绪。要接着问，带同一个 <C>contextId</C> 再发。<br /><strong className="text-zinc-100">动作开的：</strong>已结束（<C>report_result</C>）。</span>],
                [<C key="1">TASK_STATE_FAILED</C>, <span key="2"><strong className="text-zinc-100">文字开的：</strong>没能给出回答，原因是大模型暂时不可用或服务出错。稍后带同一个 <C>contextId</C> 重发。<br /><strong className="text-zinc-100">动作开的：</strong>只在服务出错时出现。</span>],
                [<C key="1">TASK_STATE_REJECTED</C>, "被拒绝或请求无效，请新开任务。"],
                [<C key="1">TASK_STATE_CANCELED</C>, <span key="2">已用 <C>CancelTask</C> 结束。</span>],
              ]}
            />
            <p>
              回复在 <C>task.status.message.parts</C> 里：一个 text 部件是便于阅读的摘要，一个 data 部件的 <C>schema</C> 字段标明类型。程序请读取 data 部件。下面的示例是一次英文提问（<C>ask</C> 动作）的回复。
            </p>
            <Code lang="json">{TASK}</Code>
            <p>
              文字开的任务里，这两个部件同时也是任务的 artifact，名为 <C>answer</C>：
            </p>
            <Code lang="json">{TASK_PLAIN}</Code>
            <p>错误回复的结构相同：</p>
            <Code lang="json">{ERROR}</Code>
          </Section>

          <Section id="data-types" title="数据类型">
            <Table
              head={["schema", "字段"]}
              rows={[
                [<C key="1">radeonrun.answer/v1</C>, <span key="2"><C>answer</C>（Markdown）、<C>confidence</C>（<C>high</C>、<C>medium</C>、<C>low</C> 或 null）、<C>citations</C> [<C>uri</C>, <C>citation</C>, <C>title</C>]、<C>sources</C> [<C>url</C>, <C>note</C>]</span>],
                [<C key="1">radeonrun.fix/v1</C>, <span key="2"><C>diagnosis</C>、<C>fixes</C> [<C>id</C>, <C>label</C>, <C>steps</C>, <C>new_plan</C>]、<C>verified</C>（已知问题时为 true）、<C>issue_id</C>、<C>confidence</C>、<C>sources</C>、<C>step_id</C>；同一方案步骤失败三次后另有 <C>escalate</C> [<C>message</C>, <C>url</C>, <C>draft</C>]</span>],
                [<C key="1">radeonrun.plan/v1</C>, <span key="2"><C>title</C>、<C>summary</C>、<C>engine</C>、<C>model</C>、<C>quantization</C>、<C>method</C>、<C>steps</C> [<C>id</C>, <C>title</C>, <C>run</C>, <C>expect</C>, <C>needs_admin</C>, <C>risk</C>]、<C>endpoint</C> [<C>base_url</C>, <C>model</C>, <C>api_key</C>]、<C>footprint</C> [<C>kind</C>, <C>target</C>, <C>note</C>]（方案在本机创建或改动的东西，供客户端记录，以后更换或移除时用）、<C>notes</C>、<C>based_on</C>（Radeon Arena 配方 id）、<C>sources</C>；移除方案另有 <C>{'purpose: "remove"'}</C> 和 <C>removes</C> [<C>service</C>, <C>kind</C>, <C>target</C>]，<C>endpoint</C> 为空</span>],
                [<C key="1">radeonrun.need_info/v1</C>, <span key="2"><C>questions</C>、<C>step_id</C>。在同一任务里用 <C>answer</C> 回答。带 <C>step_id</C> 时（对方案某一步失败的反问），回答会继续这一步的诊断。</span>],
                [<C key="1">radeonrun.options/v1</C>, <span key="2">分步部署的一步：<C>stage</C>、<C>question</C>、<C>options</C>（名称、说明、是否推荐、理由）、对上一次回答的 <C>analysis</C>、理解到的框架 <C>accepted</C>、<C>sources</C>。选项只是建议：用 <C>choose</C> 回答，可以说任何框架或模型。</span>],
                [<C key="1">radeonrun.result/v1</C>, <C key="2">recorded</C>],
                [<C key="1">radeonrun.error/v1</C>, <span key="2"><C>error</C>；限额类错误另有 <C>retry_after</C>、<C>limit</C> 和 <C>next_action</C></span>],
                [<C key="1">radeonrun.refused/v1</C>, <span key="2"><C>reason</C>（<C>off_topic</C>）、<C>message</C></span>],
              ]}
            />
            <p>步骤有 <C>title</C>，适用时还有 <C>run</C>（命令）、<C>expect</C>（成功标志）、<C>needs_admin</C> 和 <C>risk</C>。<C>risk</C> 为 <C>{"{"}level, reasons{"}"}</C>，由 A2A 模型结合本机配置逐条判断：<C>high</C> 可能丢数据、无法开机、暴露端口或写满系统盘；<C>medium</C> 改动系统设置或需要管理员，可恢复。客户端应在使用者一次性授权前展示风险。</p>
            <p>状态文件 <C>state</C> 以最新一份为准，内容有 <C>hardware</C>（CPU、GPU 型号与驱动、内存总量和可用量、磁盘总量和剩余）、<C>software</C>（系统、ROCm、Docker、Python 等版本）、<C>deployments</C>（本机已部署的服务；带 <C>footprint</C> 时，Agent 会在更换模型或框架时问复用还是重装、旧服务怎么处理）、<C>situation</C>（当前情况：框架、模型、做到哪一步、各步结果、最近的报错和修复；对话删除后就靠它接着聊。框架、模型和量化可以留空，也可以是用户的选择、偏好，或列出几个让 A2A 比较）、<C>notes</C>（用户写的备注和其他值得说明的情况）和 <C>log</C>（对话过程日志：每次请求、执行的步骤、回退、分叉、停止，各记做了什么和结果，正在进行的那条结果为空；回退点之后的内容作废；用最后 100 条）。字段见请求 Schema。A2A 保留对话 24 小时（自最后一次活动起），之后带上 <C>state</C>，用同一 <C>contextId</C>、不带 <C>taskId</C> 发送即可接着聊。状态文件格式不对返回 <C>invalid_state</C>。</p>
          </Section>

          <Section id="schemas" title="JSON Schema">
            <p>两份 Schema 都用 JSON Schema draft 2020-12，由 API 服务自己提供，所以总是与正在运行的版本一致。</p>
            <Table
              head={["Schema", "描述的内容"]}
              rows={[
                [<CodeLink key="1" href={API.requestSchema}>request.v1.json</CodeLink>, "你发送的 data 部件，每个动作一个定义，含 state 对象和 language"],
                [<CodeLink key="1" href={API.replySchema}>reply.v1.json</CodeLink>, <span key="2">每条回复的 data 部件。顶层匹配任意回复类型，各类型在 <C>$defs</C> 下。</span>],
              ]}
            />
            <Code lang="python">{VALIDATE_ZH}</Code>
          </Section>

          <Section id="errors" title="错误">
            <H3>HTTP</H3>
            <Table
              head={["状态码", "何时出现"]}
              rows={[
                [<C key="1">401</C>, <span key="2">缺少令牌或令牌无效。响应体：<C>{"{\"jsonrpc\": \"2.0\", \"id\": null, \"error\": {\"code\": -32001, \"message\": \"unauthorized\"}}"}</C></span>],
                [<C key="1">413</C>, "请求体超过 32 MB"],
                [<C key="1">429</C>, <span key="2">同一 IP 每分钟超过 60 个 POST 请求，带 <C>Retry-After: 60</C>。</span>],
              ]}
            />
            <H3>任务内错误</H3>
            <p>以下错误放在 <C>radeonrun.error/v1</C> 的 data 部件里返回。</p>
            <Table
              head={["error", "含义"]}
              rows={[
                [<C key="1">authentication_required</C>, "令牌没有关联到已验证的账户"],
                [<C key="1">rate_limited</C>, <span key="2">每分钟超过 30 条消息，或已有 5 条在处理，<C>retry_after</C> 秒后重试。</span>],
                [<C key="1">server_busy</C>, <span key="2">助手繁忙，<C>retry_after</C> 秒后重试。</span>],
                [<C key="1">invalid_question</C>, <span key="2"><C>ask</C> 没有带问题</span>],
                [<C key="1">invalid_removal</C>, <span key="2"><C>remove</C> 没有带用户原话或部署记录</span>],
                [<C key="1">removal_too_large</C>, <span key="2"><C>remove</C> 带的本机部署记录超过 120,000 个字符</span>],
                [<C key="1">invalid_error_text</C>, <span key="2"><C>troubleshoot</C> 或 <C>report_issue</C> 没有带报错内容</span>],
                [<C key="1">invalid_language</C>, <span key="2"><C>language</C> 不是 <C>en</C> 或 <C>zh</C></span>],
                [<C key="1">invalid_profile</C>, <span key="2"><C>start</C> 或 <C>remove</C> 没有带 <C>state</C>，或 <C>state</C> 里超过 16 块 GPU</span>],
                [<C key="1">action_required</C>, <span key="2">任务的第一条消息既没有文字也没有 <C>action</C>；<C>next_action</C> 写明怎样开始任务</span>],
                [<C key="1">unknown_action</C>, <span key="2"><C>action</C> 不在上面的列表里</span>],
                [<C key="1">session_already_started</C>, <span key="2">向已开始的任务发送了新任务类动作；请用 <C>answer</C> 继续</span>],
                [<C key="1">session_not_found</C>, "任务不存在，或属于其他安装实例"],
                [<C key="1">invalid_state</C>, <span key="2">状态文件格式不对，或请求带的是 <C>profile</C>、<C>current_state</C> 而不是 <C>state</C>；<C>reason</C> 说明哪里不对</span>],
                [<span key="1"><C>plan_unavailable</C>、<C>answer_unavailable</C>、<C>options_unavailable</C></span>, "没能生成方案、回答或推荐，请稍后重试。"],
                [<C key="1">diagnosis_unavailable</C>, "大模型有回复，但没能给出可用的诊断，请稍后重试。"],
                [<C key="1">model_unavailable</C>, "大模型暂时不可用（没有任何回复），请稍后重试。各个环节都可能返回。"],
                [<span key="1"><C>not_guided</C>、<C>invalid_stage</C>、<C>invalid_choice</C></span>, <span key="2">对不是用 <C>guided</C> 开始的任务发了 <C>choose</C>，或者 stage 不是 framework、model，或者没有填 choice</span>],
              ]}
            />
            <p>
              文字开的任务遇到以 <C>_unavailable</C> 结尾的错误时，以 <C>TASK_STATE_FAILED</C> 结束；动作开的任务仍是{" "}
              <C>TASK_STATE_INPUT_REQUIRED</C>，把同一条消息再发一次即可。
            </p>
            <p>与在 AMD 硬件上做 AI 无关的请求，返回 <C>radeonrun.refused/v1</C>，原因为 <C>off_topic</C>。</p>
          </Section>

          <Section id="limits" title="限额">
            <ul className="list-disc space-y-1 pl-5">
              <li>每个账户每分钟 30 条消息。追问计入，<C>GetTask</C> 轮询不计入。</li>
              <li>每个账户同时最多处理 5 条消息，再发返回 <C>rate_limited</C>。</li>
              <li>不限会话数、每日次数和轮数。</li>
              <li><C>SendMessage</C> 等回复最多等 90 秒（见<a href="#waiting" className="text-radeon-500 hover:text-radeon-600">等回复</a>）。</li>
              <li>每个 IP 对 <C>/a2a</C> 每分钟最多 60 个 POST 请求，突发上限 30。<C>GetTask</C> 也是 POST，请每 5 秒轮询一次。</li>
              <li>请求体最大 32 MB。</li>
              <li>每个 IP 每小时（IPv6 按 /64 算一个地址）：<C>POST /oauth/device_authorization</C> 20 次（只计参数合规的请求）；<C>POST /oauth/token</C> 20 次，只计授权码兑换和不存在的 <C>device_code</C>（轮询有效的 <C>device_code</C> 只受 <C>interval</C> 限制）；<C>POST /a2a/register</C> 和 <C>POST /a2a/register/verify</C> 各 10 次。两个 OAuth 接口返回 <C>429</C> 时带 <C>Retry-After</C>。</li>
              <li>每个邮箱地址每小时 5 个验证码。</li>
            </ul>
          </Section>

          <Section id="data-handling" title="数据处理">
            <p>
              对话保留 24 小时（自最后一次活动起），期间整理成不含用户信息的经验案例；账户下只留时间、结果、所用配方和软硬件版本型号。请不要发送机密或个人信息。你可以在
              <a href="/me" className="text-radeon-500 hover:text-radeon-600">账户</a>页导出或删除自己的数据。详见
              <Link href="/zh/privacy" className="text-radeon-500 hover:text-radeon-600">隐私政策</Link>和
              <Link href="/zh/data-policy" className="text-radeon-500 hover:text-radeon-600">数据政策</Link>。
            </p>
          </Section>

          <Section id="agent-card" title="Agent Card">
            <p>
              <CodeLink href={API.agentCard}>GET /.well-known/agent-card.json</CodeLink>{" "}
              以机器可读的形式描述接口地址、技能、注册步骤和 Schema 链接，每个技能附一个请求示例。支持 A2A 的 Agent 可以从它开始接入。
              名片里列了 A2A 1.0 和 0.3 两个接口，两份 Schema 另以扩展的形式声明（<C>/a2a/extensions/actions/v1</C>），不需要激活。
              名片带签名（JWS，<C>ES256</C>），公钥在 <C>GET /a2a/jwks.json</C>。
            </p>
          </Section>

          <Section id="versioning" title="版本">
            <p>
              当前 API 版本以 Agent Card 为准。数据类型的版本写在 schema 名里，如 <C>radeonrun.answer/v1</C>；Schema
              文件的版本写在文件名里。下表没有列出的版本只改了服务端，没有改接口。
            </p>
            <p>
              本页描述的是 v1：A2A 接口和它的两份 Schema、登录接口。从 0.2.101 起，v1 内只增不减：可以新增可选的请求字段、回复字段、回复类型、错误码和动作，可以把必填的请求字段改为选填，也可以让原来被拒绝的请求得到处理；
              本页写明的内容不删除，含义不变。所以请忽略不认识的字段，遇到不认识的错误码或回复类型按这次请求失败处理。做不到只增不减的改动会换新的
              Schema 文件和数据类型名（<C>v2</C>），并写进下表；此后 v1 至少再保留 6 个月。不在此列的有：文字部件和错误提示的措辞、限额。
            </p>
            <Table
              head={["版本", "变化"]}
              rows={[
                [<C key="1">1.0.0</C>, <span key="2">v1 的第一个 1.x 版本。新任务可以只发文字：第一条消息只有 text 部件时按提问处理（此前返回 <C>action_required</C>），带同一个 <C>contextId</C>、不带 <C>taskId</C> 再发就是接着这段对话说。这样开的任务，答完是 <C>TASK_STATE_COMPLETED</C>，回答同时是它的 artifact；没能给出回答时是 <C>TASK_STATE_FAILED</C>。动作开的任务不变。新增：<C>SendStreamingMessage</C> 和 <C>SubscribeToTask</C>；同一地址上可以用 A2A 0.3 的方法名；Agent Card 里以扩展的形式声明两份 Schema。<C>SendMessage</C> 不带 <C>returnImmediately</C> 时最多等 90 秒，到时任务还在处理就先返回。同一条消息还在处理时又发来，返回它开的那个任务。<C>ask</C>、<C>troubleshoot</C> 和它们的追问（<C>answer</C>、<C>report_result</C>）里 <C>state</C> 改为选填，服务端此前就接受不带的请求；部署和移除任务仍必须带。写明 <C>SendMessage</C>、<C>GetTask</C> 本来就支持的 <C>historyLength</C>。状态文件里的 <C>gtt_gb</C>、<C>pci_slot</C>、<C>hip_index</C>、<C>user_groups</C>，以及 <C>deployments</C> 的 <C>label</C>、<C>footprint</C>，此前只接收、没有用上，从这一版起生效；<C>kfd_access</C>、<C>unified_memory</C> 填 <C>null</C> 按“不知道”处理，不再当作 <C>false</C>。</span>],
                [<C key="1">0.2.101</C>, <span key="2">接口按 v1 定稿，此后只增不减（见上）。下线：<C>POST /api/device/start</C> 和 <C>POST /api/device/token</C>（返回 <C>410</C>，请用设备授权）、请求字段 <C>profile</C> 和 <C>current_state</C>（不带 <C>state</C> 时返回 <C>invalid_state</C>）、文档里没有的动作 <C>revise</C>。新任务必须带 <C>action</C>：第一条消息没有 <C>action</C> 时返回新错误码 <C>action_required</C>，此前按 <C>start</C> 处理。</span>],
                [<C key="1">0.2.98</C>, <span key="2">对方案某一步失败后的反问（带 <C>step_id</C> 的 <C>radeonrun.need_info/v1</C>）用 <C>answer</C> 回答时，继续这一步的诊断，不再改写方案；诊断会参考之前给过的修复。<C>escalate</C> 按对方案步骤给出修复的次数计，反问不计。<C>report_result</C> 总会记录结果并结束任务，与服务无关的 <C>note</C> 不保留。新任务里的未知 <C>action</C> 为 <C>TASK_STATE_REJECTED</C>。回复 Schema：<C>radeonrun.error/v1</C> 补上 <C>reason</C>；<C>radeonrun.fix/v1</C> 去掉从未返回过的 <C>also_matched</C>。</span>],
                [<C key="1">0.2.97</C>, <span key="2">参数不合规的 <C>POST /oauth/device_authorization</C> 和 <C>POST /oauth/token</C> 请求不再计入按 IP 的限额。</span>],
                [<C key="1">0.2.96</C>, <span key="2">设备授权：一个请求以第一次授权或拒绝为准；<C>429</C> 带 <C>Retry-After</C>；换令牌时缺 <C>grant_type</C> 返回 <C>invalid_request</C>；按 IP 的限额把 IPv6 的 /64 算作一个地址。登录页、“授权设备”页和“授权应用”页不能被嵌进别的页面。</span>],
                [<C key="1">0.2.94</C>, <span key="2">设备授权改为标准的 OAuth 2.0 设备授权（RFC 8628）：新增 <C>POST /oauth/device_authorization</C>，<C>POST /oauth/token</C> 接受 <C>device_code</C>；服务器信息和 Agent Card 里都已声明。原有的 <C>/api/device/start</C>、<C>/api/device/token</C> 不变。没登录的使用者打开“授权设备”页或“授权应用”页时先到登录页（GitHub 或邮箱验证码），登录后回到原页面。</span>],
                [<C key="1">0.2.88</C>, <span key="2">支持的框架加 Radiance。新错误码 <C>removal_too_large</C>。</span>],
                [<C key="1">0.2.87</C>, "消息可以附截图（图片文件部件，最多 4 张、每张不超过 5 MB）。请求体上限由 64 KB 提到 32 MB。"],
                [<C key="1">0.2.80</C>, <span key="2">分步部署可以先选模型再选框架：<C>start</C> 加 <C>{'guided_first: "model"'}</C>。</span>],
                [<C key="1">0.2.74</C>, <span key="2">支持的框架加 Strata。新增 <C>GET /a2a/frameworks</C>，返回支持的框架列表，无需登录。</span>],
                [<C key="1">0.2.73</C>, <span key="2">请求 Schema 补上状态文件已在用的字段：GPU 的 <C>gtt_gb</C>、<C>pci_slot</C>、<C>hip_index</C>，<C>software.user_groups</C>，<C>deployments</C> 的 <C>label</C> 和 <C>footprint</C>。</span>],
                [<C key="1">0.2.72</C>, <span key="2">新动作 <C>remove</C>：用户原话加本机部署记录，Agent 判断要移除什么、不清楚就问，返回移除方案（<C>{'purpose: "remove"'}</C>、<C>removes</C>）。部署方案带 <C>footprint</C>；状态文件 <C>deployments</C> 可带 <C>label</C> 和 <C>footprint</C>，更换模型或框架时 Agent 问复用还是重装、旧服务怎么处理。新错误码 <C>invalid_removal</C>。</span>],
                [<C key="1">0.2.70</C>, <span key="2">Agent 只推荐、不替用户决定：用户没选框架时推荐最合适的并请用户确认；几种运行方式差别明显时列出各自要做的事；要安装而用户没说位置时给出默认目录请用户确认。这些都通过 <C>radeonrun.need_info/v1</C> 询问。</span>],
                [<C key="1">0.2.68</C>, <span key="2">状态文件的 GPU 新增 <C>pci_slot</C> 和 <C>hip_index</C>（HIP 编号按 KFD 顺序），用户指定的卡按 <C>pci_slot</C> 对应。</span>],
                [<C key="1">0.2.66</C>, <span key="2">状态文件新增 <C>software.user_groups</C> 和 GPU 的 <C>gtt_gb</C>（Linux）：已在组里不再加组，模型放得下就不改内核参数、不重启。</span>],
                [<C key="1">0.2.63</C>, "新增 OAuth 2.0 授权码流程（必须用 PKCE），第三方应用可以让使用者授权后直接拿到令牌。"],
                [<C key="1">0.2.60</C>, <span key="2">状态文件新增 <C>log</C>（对话过程日志，每条记做了什么和结果，含回退、分叉、停止）。</span>],
                [<C key="1">0.2.58</C>, <span key="2"><C>state</C> 的字段一个不能少（可以多，未知为 <C>null</C>）；<C>situation</C> 的 <C>framework</C>、<C>model</C>、<C>quantization</C> 可为字符串或列表。</span>],
                [<C key="1">0.2.56</C>, <span key="2">请求改为每次都带状态文件 <C>state</C>（软硬件版本型号、内存、磁盘、已运行的服务、当前情况和备注），取代 <C>profile</C> 和 <C>current_state</C>；新增错误码 <C>invalid_state</C>。</span>],
                [<C key="1">0.2.49</C>, <span key="2">新增请求字段 <C>current_state</C>，用于继续 A2A 已删除的对话。</span>],
                [<C key="1">0.2.43</C>, <span key="2"><C>risk</C> 改由 A2A 模型逐条判断，固定规则只作兜底。</span>],
                [<C key="1">0.2.42</C>, <span key="2">方案和修复的步骤加 <C>risk</C>；文字回复开头列出有风险的步骤。</span>],
                [<C key="1">0.2.41</C>, <span key="2">删除 <C>search_knowledge</C> 和 <C>radeonrun.knowledge/v1</C>，知识库不对外开放。</span>],
                [<C key="1">0.2.38</C>, <span key="2">大模型无回复时返回 <C>model_unavailable</C>；诊断不可用时返回 <C>diagnosis_unavailable</C>。</span>],
                [<C key="1">0.2.37</C>, <span key="2"><C>radeonrun.answer/v1</C> 去掉 <C>fallback</C>，答不出时返回错误。</span>],
                [<C key="1">0.2.12</C>, "分步部署那一步改为只带实测摘要、不带完整启动参数；回复不是合法 JSON 时让模型改写一次。"],
                [<C key="1">0.2.11</C>, <span key="2">分步部署：<C>start</C> 加 <C>guided: true</C>，先后用 <C>radeonrun.options/v1</C> 推荐框架和模型，新动作 <C>choose</C>。选择是自由文本，从不限于推荐项。</span>],
                [<C key="1">0.2.10</C>, "账户页和登录邮件按网站语言显示中文。"],
                [<C key="1">0.2.9</C>, "更正已知问题 KI-0014：这个报错表示镜像或程序没有为本卡架构编译，或镜像的 ROCm 与主机驱动不配套。"],
                [<C key="1">0.2.8</C>, "每个账户都必须有已验证的邮箱。GitHub 登录读取公开邮箱或已验证的主邮箱；没有时，使用者先用验证码确认邮箱，才能授权设备。不收集手机号。"],
                [<C key="1">0.2.4</C>, "知识库还收录 AMD 公开文档（ROCm 文档与博客、ROCm CLI、AMD Skills、AMD AI Playbooks 等），每天更新。这些条目的引用链接到原始页面。"],
                [<C key="1">0.2.2</C>, <span key="2">部署方案以跑通接口为目标，不再引用实测 tok/s，也不再包含跑分或调优步骤。</span>],
                [<C key="1">0.2.1</C>, <span key="2">方案引用的跑分数据每 15 分钟从已发布的榜单刷新。<C>based_on</C> 里的配方 id 跨设备唯一：与 Strix Halo 结果同名的其他设备结果加设备后缀，如 <C>qwen3-14b-bf16-llamacpp-w7900</C>。</span>],
                [<C key="1">0.2.0</C>, <span key="2">新增 <C>language</C> 选项；错误码改为固定标识；提供 JSON Schema；Agent Card 附请求示例。</span>],
                [<C key="1">0.1.0</C>, "部署方案、问答、排障和知识检索。"],
              ]}
            />
            <p className="text-sm text-zinc-500">
              另见：<a href={API.skillsRepo} className="text-radeon-500 hover:text-radeon-600">radeon-arena/skills</a> 和{" "}
              <a href={API.mcpRepo} className="text-radeon-500 hover:text-radeon-600">radeon-arena/mcp</a> 是在本机配置和诊断 AMD 显卡的工具，不调用这个 API。
            </p>
          </Section>
        </article>
      </div>
    </div>
  );
}

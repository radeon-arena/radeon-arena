import type { Metadata } from "next";
import Link from "next/link";
import { API } from "@/lib/site";
import { alternates } from "@/lib/i18n";
import { C, Code, CodeLink, DEVICE_ZH, Endpoint, ERROR, FOLLOW_UP_ZH, H3, POLL, PROFILE, REGISTER_ZH, Section, Table, TASK, VALIDATE_ZH } from "@/views/docsParts";

export const metadata: Metadata = {
  title: "API 文档 - Radeon Arena",
  description: "通过 A2A JSON-RPC 调用 AMD GPU 支持助手：鉴权、动作、JSON Schema、回复类型、错误码和限额。",
  alternates: alternates("zh", "/docs"),
};

const TOC = [
  ["overview", "概览"],
  ["quickstart", "快速上手"],
  ["authentication", "鉴权"],
  ["requests", "请求"],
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

const ASK_ZH = `# TOKEN 是第 1 步拿到的令牌
MSG_ID=$(python3 -c 'import uuid; print(uuid.uuid4())')
curl -s https://radeon-arena.com/a2a \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'A2A-Version: 1.0' \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc": "2.0", "id": 1, "method": "SendMessage", "params": {
        "message": {"messageId": "'"$MSG_ID"'", "role": "ROLE_USER",
          "parts": [{"data": {"action": "ask", "language": "zh",
            "question": "在 Ubuntu 上怎么确认 PyTorch 能识别我的 Radeon 显卡？"}}]},
        "configuration": {"returnImmediately": true}}}'
# => result.task，含任务 id、contextId 和状态`;

const EXAMPLES_ZH = `{"action": "ask", "question": "哪个 ROCm 版本支持 gfx1151？", "language": "zh"}

{"action": "troubleshoot", "error_text": "RuntimeError: No HIP GPUs are available",
 "context": "WSL2，PyTorch 用的是 ROCm 版", "language": "zh"}

{"action": "start", "need": "用 llama.cpp 跑 Qwen3-8B，提供 OpenAI 兼容接口",
 "profile": {"hardware": {"gpus": [{"gfx": "gfx1151"}]}, "software": {"os": "ubuntu 24.04"}},
 "language": "zh"}

{"action": "report_issue", "step_id": "s2",
 "error_text": "docker: permission denied while trying to connect to the docker daemon socket"}

{"action": "report_result", "success": true, "note": "接口已能正常回复"}`;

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
              ROCm 上做 AI 的问题，诊断报错，编写本地大模型部署方案；你也可以直接检索它的支持知识库。回答引用 AMD 官方 ROCm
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
                ["协议", "A2A 1.0，基于 HTTPS 的 JSON-RPC 2.0"],
                ["接口地址", <C key="e">POST {API.endpoint}</C>],
                ["Agent Card", <CodeLink key="a" href={API.agentCard}>GET /.well-known/agent-card.json</CodeLink>],
                ["输入输出", "结构化 JSON：发送一个带 action 的 data 部件，收到一个带 schema 的 data 部件"],
                ["JSON Schema", <span key="s"><CodeLink href={API.requestSchema}>request.v1.json</CodeLink>{" "}<CodeLink href={API.replySchema}>reply.v1.json</CodeLink></span>],
                ["鉴权", "免费账户的 Bearer 令牌"],
                ["限频", "每个账户每分钟 30 条消息"],
                ["回复语言", <span key="l">任意请求里设 <C>language</C>：<C>en</C> 或 <C>zh</C></span>],
                ["流式输出、推送通知", <span key="p">不支持，用 <C>GetTask</C> 轮询。</span>],
              ]}
            />
          </header>

          <Section id="quickstart" title="快速上手">
            <p><strong className="text-zinc-100">1. 拿到令牌。</strong>生成一个 UUID 作为 <C>install_id</C>，再验证邮箱。</p>
            <Code lang="bash">{REGISTER_ZH}</Code>
            <p><strong className="text-zinc-100">2. 提问。</strong></p>
            <Code lang="bash">{ASK_ZH}</Code>
            <p>
              <strong className="text-zinc-100">3. 轮询回复。</strong>每 2 到 3 秒调用一次 <C>GetTask</C>，直到状态不再是{" "}
              <C>TASK_STATE_SUBMITTED</C> 或 <C>TASK_STATE_WORKING</C>。回复在 <C>result.status.message</C> 里。
            </p>
            <Code lang="bash">{POLL}</Code>
          </Section>

          <Section id="authentication" title="鉴权">
            <p>
              每次请求 <C>/a2a</C> 都要带 <C>Authorization: Bearer &lt;token&gt;</C>。令牌免费，每个安装实例单独一个：生成一个
              UUID 作为 <C>install_id</C>，然后验证邮箱，或者在浏览器里批准这个安装实例。
            </p>
            <H3>邮箱验证码</H3>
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
            <H3>设备授权</H3>
            <p>
              适合使用者能打开链接的场合：对方用 GitHub 或邮箱验证码登录，然后批准这个安装实例。每个账户都必须有已验证的邮箱：GitHub
              登录时读取公开邮箱或已验证的主邮箱；GitHub 上没有时，使用者先填写邮箱并用验证码确认，再批准。
            </p>
            <Endpoint
              labels={EP_LABELS}
              route="POST /api/device/start"
              body={<span><C>install_id</C>（你生成的 UUID）、<C>label</C>（可选，最多 80 个字符）</span>}
              returns={<span><C>200</C> <C>{"{\"device_code\", \"user_code\", \"verification_uri\", \"expires_in\": 600, \"interval\": 3}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>install_id must be a UUID</C></span>,
                <span key="2"><C>409</C> <C>install_id already registered</C></span>,
                <span key="3"><C>429</C> <C>rate_limited</C></span>,
              ]}
            />
            <Endpoint
              labels={EP_LABELS}
              route="POST /api/device/token"
              body={<C>device_code</C>}
              returns={<span><C>200</C> <C>{"{\"token\", \"token_type\": \"Bearer\", \"install_id\", \"expires_in\"}"}</C></span>}
              errors={[
                <span key="1"><C>428</C> <C>authorization_pending</C>：还没批准，继续轮询</span>,
                <span key="2"><C>400</C> <C>expired_token</C>：设备码已过期或已用过</span>,
              ]}
            />
            <Code lang="bash">{DEVICE_ZH}</Code>
            <H3>令牌有效期</H3>
            <p>
              设备授权得到的令牌 90 天不用就失效；邮箱验证得到的令牌不会按时间失效。设备令牌可以在
              <a href="/me" className="text-radeon-500 hover:text-radeon-600">账户</a>页吊销。
            </p>
          </Section>

          <Section id="requests" title="请求">
            <Table
              head={["请求头", "值"]}
              rows={[
                [<C key="1">Authorization</C>, <C key="2">Bearer &lt;token&gt;</C>],
                [<C key="1">Content-Type</C>, <C key="2">application/json</C>],
                [<C key="1">A2A-Version</C>, <C key="2">1.0</C>],
              ]}
            />
            <p>
              请求体最大 64 KB。请从服务器或本地进程调用：<C>/a2a</C> 不返回 CORS 头，其他域名的网页无法直接调用。
            </p>
            <H3>SendMessage</H3>
            <Table
              head={["参数", "类型", "说明"]}
              rows={[
                [<C key="1">message.messageId</C>, "string", "每条消息唯一"],
                [<C key="1">message.role</C>, "string", <C key="3">ROLE_USER</C>],
                [<C key="1">message.parts</C>, "array", <span key="3">一个带 <C>action</C> 的 <C>data</C> 部件（见<a href="#actions" className="text-radeon-500 hover:text-radeon-600">动作</a>），可再加一个 <C>text</C> 部件。</span>],
                [<span key="1"><C>message.taskId</C>、<C>message.contextId</C></span>, "string", "两个都填，表示继续已有任务"],
                [<C key="1">configuration.returnImmediately</C>, "boolean", <span key="3">建议设为 true：立即返回任务，再用 <C>GetTask</C> 轮询。</span>],
              ]}
            />
            <p>返回 <C>result.task</C>。</p>
            <H3>GetTask</H3>
            <Table head={["参数", "类型", "说明"]} rows={[[<C key="1">id</C>, "string", "任务 id"]]} />
            <p>返回的 <C>result</C> 就是任务本身。轮询不计入消息限频。</p>
          </Section>

          <Section id="actions" title="动作">
            <p>
              把动作和字段放进 data 部件。请务必设置 <C>action</C>：新任务里没有 <C>action</C> 时按 <C>start</C> 处理。请求的
              Schema 是 <a href={API.requestSchema} className="text-radeon-500 hover:text-radeon-600">request.v1.json</a>。
            </p>
            <Table
              head={["action", "任务", "字段", "回复"]}
              rows={[
                [<C key="1">ask</C>, "新任务", <span key="3"><C>question</C>（必填，最多 4,000 字符）、<C>profile</C></span>, <span key="4"><C>radeonrun.answer/v1</C> 或 <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">troubleshoot</C>, "新任务", <span key="3"><C>error_text</C>（必填，取最后 4,096 个字符）、<C>context</C>（最多 2,000）、<C>profile</C></span>, <span key="4"><C>radeonrun.fix/v1</C> 或 <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">start</C>, "新任务", <span key="3"><C>profile</C>（必填）、<C>need</C>（必填：要运行的模型或任务，最多 2,000）；分步部署时加 <C>guided: true</C>，<C>need</C> 可省</span>, <span key="4"><C>radeonrun.plan/v1</C> 或 <C>radeonrun.need_info/v1</C>；分步部署时为推荐框架的 <C>radeonrun.options/v1</C></span>],
                [<C key="1">answer</C>, "同一任务", <span key="3"><C>text</C>（必填，最多 4,000）</span>, "同类型的下一条回复"],
                [<C key="1">choose</C>, "同一任务", <span key="3"><C>stage</C>（必填：<C>framework</C> 或 <C>model</C>）、<C>choice</C>（必填，自由文本，最多 2,000：可以是推荐里的，也可以是推荐以外的任何选择、偏好或提问）</span>, <span key="4"><C>framework</C> 之后：推荐模型的 <C>radeonrun.options/v1</C>（用户提问时会再次给出框架推荐）；<C>model</C> 之后：<C>radeonrun.plan/v1</C></span>],
                [<C key="1">report_issue</C>, "同一任务", <span key="3"><C>error_text</C>（必填）、<C>step_id</C>（方案步骤，如 <C>s2</C>）、<C>profile</C></span>, <span key="4"><C>radeonrun.fix/v1</C> 或 <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">report_result</C>, "同一任务", <span key="3"><C>success</C>（必填，布尔值）、<C>note</C>（最多 1,000）</span>, <span key="4"><C>radeonrun.result/v1</C>，任务随即结束。</span>],
              ]}
            />
            <p>没标必填的字段都是可选的。在已有任务里，只带 text 部件的消息按追问处理。</p>
            <H3 id="language">回复语言</H3>
            <p>
              任何动作都可以带 <C>language</C>：<C>en</C> 为英文，<C>zh</C> 为简体中文。它决定回复的语言，包括引用标签和已知问题修复步骤。设置后在同一任务里一直有效，直到再次指定。不指定时，按你提问所用的语言回复。其他取值返回
              <C>invalid_language</C>。字段名、Schema 名、枚举值和错误码在所有语言下都相同。
            </p>
            <H3>示例</H3>
            <Code lang="json">{EXAMPLES_ZH}</Code>
            <p>在同一任务里追问：</p>
            <Code lang="json">{FOLLOW_UP_ZH}</Code>
            <H3 id="profile">profile 对象</H3>
            <Code lang="json">{PROFILE}</Code>
            <p>
              <C>gfx</C> 是 GPU 架构代号，如 <C>gfx1151</C> 或 <C>gfx1201</C>；<C>gpus</C> 最多列 16 块 GPU。profile 的字段都是可选的，给得越全，助手追问越少。
            </p>
          </Section>

          <Section id="responses" title="回复">
            <Table
              head={["状态", "含义"]}
              rows={[
                [<span key="1"><C>TASK_STATE_SUBMITTED</C>、<C>TASK_STATE_WORKING</C></span>, "还在处理，继续轮询。"],
                [<C key="1">TASK_STATE_INPUT_REQUIRED</C>, "回复已就绪，可以在同一任务里继续追问。"],
                [<C key="1">TASK_STATE_COMPLETED</C>, <span key="2">已结束（<C>report_result</C>）。</span>],
                [<C key="1">TASK_STATE_REJECTED</C>, "被拒绝或请求无效，请新开任务。"],
              ]}
            />
            <p>
              回复在 <C>task.status.message.parts</C> 里：一个 text 部件是便于阅读的摘要，一个 data 部件的 <C>schema</C> 字段标明类型。程序请读取 data 部件。下面的示例是一次英文提问的回复。
            </p>
            <Code lang="json">{TASK}</Code>
            <p>错误回复的结构相同：</p>
            <Code lang="json">{ERROR}</Code>
          </Section>

          <Section id="data-types" title="数据类型">
            <Table
              head={["schema", "字段"]}
              rows={[
                [<C key="1">radeonrun.answer/v1</C>, <span key="2"><C>answer</C>（Markdown）、<C>confidence</C>（<C>high</C>、<C>medium</C>、<C>low</C> 或 null）、<C>citations</C> [<C>uri</C>, <C>citation</C>, <C>title</C>]、<C>sources</C> [<C>url</C>, <C>note</C>]</span>],
                [<C key="1">radeonrun.fix/v1</C>, <span key="2"><C>diagnosis</C>、<C>fixes</C> [<C>id</C>, <C>label</C>, <C>steps</C>, <C>new_plan</C>]、<C>verified</C>（已知问题时为 true）、<C>issue_id</C>、<C>confidence</C>、<C>sources</C>、<C>also_matched</C>、<C>step_id</C>；同一方案步骤失败三次后另有 <C>escalate</C> [<C>message</C>, <C>url</C>, <C>draft</C>]</span>],
                [<C key="1">radeonrun.plan/v1</C>, <span key="2"><C>title</C>、<C>summary</C>、<C>engine</C>、<C>model</C>、<C>quantization</C>、<C>method</C>、<C>steps</C> [<C>id</C>, <C>title</C>, <C>run</C>, <C>expect</C>, <C>needs_admin</C>, <C>risk</C>]、<C>endpoint</C> [<C>base_url</C>, <C>model</C>, <C>api_key</C>]、<C>notes</C>、<C>based_on</C>（Radeon Arena 配方 id）、<C>sources</C></span>],
                [<C key="1">radeonrun.need_info/v1</C>, <span key="2"><C>questions</C>、<C>step_id</C>。在同一任务里用 <C>answer</C> 回答。</span>],
                [<C key="1">radeonrun.options/v1</C>, <span key="2">分步部署的一步：<C>stage</C>、<C>question</C>、<C>options</C>（名称、说明、是否推荐、理由）、对上一次回答的 <C>analysis</C>、理解到的框架 <C>accepted</C>、<C>sources</C>。选项只是建议：用 <C>choose</C> 回答，可以说任何框架或模型。</span>],
                [<C key="1">radeonrun.result/v1</C>, <C key="2">recorded</C>],
                [<C key="1">radeonrun.error/v1</C>, <span key="2"><C>error</C>；限额类错误另有 <C>retry_after</C>、<C>limit</C> 和 <C>next_action</C></span>],
                [<C key="1">radeonrun.refused/v1</C>, <span key="2"><C>reason</C>（<C>off_topic</C>）、<C>message</C></span>],
              ]}
            />
            <p>步骤都有 <C>title</C>，适用时还有 <C>run</C>（要执行的命令）、<C>expect</C>（成功时应看到什么）、<C>needs_admin</C> 和 <C>risk</C>。<C>risk</C> 是 <C>{"{"}level, reasons{"}"}</C>，由 A2A 模型结合本机配置和前后步骤逐条分析得出：看命令实际动到什么（本方案刚建的文件夹，还是用户已有数据、系统目录、驱动、启动项、磁盘），能否撤销，变量或路径为空时会怎样，是否需要管理员、改系统设置、对外暴露端口、执行网络下载的代码、下载量是否超过剩余空间。<C>high</C> 表示可能丢数据、无法开机或没有显示、让机器暴露给他人、写满系统盘；<C>medium</C> 表示会改动部署目录以外的系统设置或需要管理员，但属预期且可撤销。<C>reasons</C> 写明具体影响对象。固定的命令规则只作为提示交给模型核对，模型给不出完整结果时才用它兜底。客户端应在用户授权整个方案之前就展示这些风险，执行时不中途停下。</p>
            <p>A2A 只保留对话 24 小时（从最后一次活动算起），完整对话由客户端自己保存。要接着一段 A2A 已经删掉的对话，客户端在下一个请求里沿用同一个 <C>contextId</C>、不带 <C>taskId</C>，并附上 <C>current_state</C>，用 JSON 描述对话进行到哪了：<C>kind</C>（deploy／ask／troubleshoot）、<C>need</C>、分步选择的 <C>stage</C> 和 <C>choices</C>、最近收到的 <C>plan</C>、各步进度 <C>steps</C>、<C>failed_step</C> 和 <C>error_text</C>、最近的 <C>last_fix</C>、问答的 <C>question</C> 和 <C>answer</C>。A2A 按它在新任务里接着回答，不需要上传历史。不带它会得到 <C>session_not_found</C>。</p>
          </Section>

          <Section id="schemas" title="JSON Schema">
            <p>两份 Schema 都用 JSON Schema draft 2020-12，由 API 服务自己提供，所以总是与正在运行的版本一致。</p>
            <Table
              head={["Schema", "描述的内容"]}
              rows={[
                [<CodeLink key="1" href={API.requestSchema}>request.v1.json</CodeLink>, "你发送的 data 部件，每个动作一个定义，含 profile 对象和 language"],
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
                [<C key="1">413</C>, "请求体超过 64 KB"],
                [<C key="1">429</C>, <span key="2">同一 IP 每分钟超过 60 个 POST 请求，带 <C>Retry-After: 60</C>。</span>],
              ]}
            />
            <H3>任务内错误</H3>
            <p>以下错误放在 <C>radeonrun.error/v1</C> 的 data 部件里返回。</p>
            <Table
              head={["error", "含义"]}
              rows={[
                [<C key="1">authentication_required</C>, "令牌没有关联到已验证的账户"],
                [<C key="1">rate_limited</C>, <span key="2">每分钟超过 30 条消息，<C>retry_after</C> 秒后重试。</span>],
                [<C key="1">server_busy</C>, <span key="2">助手繁忙，<C>retry_after</C> 秒后重试。</span>],
                [<C key="1">invalid_question</C>, <span key="2"><C>ask</C> 没有带问题</span>],
                [<C key="1">invalid_error_text</C>, <span key="2"><C>troubleshoot</C> 或 <C>report_issue</C> 没有带报错内容</span>],
                [<C key="1">invalid_language</C>, <span key="2"><C>language</C> 不是 <C>en</C> 或 <C>zh</C></span>],
                [<C key="1">invalid_profile</C>, <span key="2"><C>profile</C> 不是对象，或超过 16 块 GPU</span>],
                [<C key="1">unknown_action</C>, <span key="2"><C>action</C> 不在上面的列表里</span>],
                [<C key="1">session_already_started</C>, <span key="2">向已开始的任务发送了新任务类动作；请用 <C>answer</C> 继续</span>],
                [<C key="1">session_not_found</C>, "任务不存在，或属于其他安装实例"],
                [<span key="1"><C>plan_unavailable</C>、<C>answer_unavailable</C>、<C>options_unavailable</C></span>, "没能生成方案、回答或推荐，请稍后重试。"],
                [<C key="1">diagnosis_unavailable</C>, "大模型有回复，但没能给出可用的诊断，请稍后重试。"],
                [<C key="1">model_unavailable</C>, "大模型暂时不可用（没有任何回复），请稍后重试。各个环节都可能返回。"],
                [<span key="1"><C>not_guided</C>、<C>invalid_stage</C>、<C>invalid_choice</C></span>, <span key="2">对不是用 <C>guided</C> 开始的任务发了 <C>choose</C>，或者 stage 不是 framework、model，或者没有填 choice</span>],
              ]}
            />
            <p>与在 AMD 硬件上做 AI 无关的请求，返回 <C>radeonrun.refused/v1</C>，原因为 <C>off_topic</C>。</p>
          </Section>

          <Section id="limits" title="限额">
            <ul className="list-disc space-y-1 pl-5">
              <li>每个账户每分钟 30 条消息。追问计入，<C>GetTask</C> 轮询不计入。</li>
              <li>不限会话数、每日次数和轮数。</li>
              <li>每个 IP 对 <C>/a2a</C> 每分钟最多 60 个 POST 请求，突发上限 30。<C>GetTask</C> 也是 POST，请每 2 到 3 秒轮询一次。</li>
              <li>请求体最大 64 KB。</li>
            </ul>
          </Section>

          <Section id="data-handling" title="数据处理">
            <p>
              助手会把每个任务的问题、追问、回复和上报结果保存在你的账户下。保存前，会把问题、报错和追问里常见的 API 令牌、Authorization
              头、key 和 password 赋值、IPv4 地址以及 <C>/home</C> 下的用户名打码。请不要发送其他机密或个人信息。你可以在
              <a href="/me" className="text-radeon-500 hover:text-radeon-600">账户</a>页导出或删除自己的数据。详见
              <Link href="/zh/privacy" className="text-radeon-500 hover:text-radeon-600">隐私政策</Link>和
              <Link href="/zh/data-policy" className="text-radeon-500 hover:text-radeon-600">数据政策</Link>。
            </p>
          </Section>

          <Section id="agent-card" title="Agent Card">
            <p>
              <CodeLink href={API.agentCard}>GET /.well-known/agent-card.json</CodeLink>{" "}
              以机器可读的形式描述接口地址、技能、注册步骤和 Schema 链接，每个技能附一个请求示例。支持 A2A 的 Agent 可以从它开始接入。
            </p>
          </Section>

          <Section id="versioning" title="版本">
            <p>
              当前 API 版本以 Agent Card 为准。数据类型的版本写在 schema 名里，如 <C>radeonrun.answer/v1</C>；Schema
              文件的版本写在文件名里。下表没有列出的版本只改了服务端，没有改接口。
            </p>
            <Table
              head={["版本", "变化"]}
              rows={[
                [<C key="1">0.2.50</C>, <span key="2">Agent Card、MCP 工具说明和 radeon-mcp README 写明对话保留 24 小时和 <C>current_state</C>；MCP 的 <C>arena_status</C> 查询已过期的对话时，显示本机保存的对话描述。</span>],
                [<C key="1">0.2.49</C>, <span key="2">A2A 上的对话过期（最后一次活动 24 小时后删除）后，客户端用 <C>current_state</C> 描述对话进行到哪了，即可在新任务里接着聊，不上传历史。</span>],
                [<C key="1">0.2.43</C>, <span key="2"><C>risk</C> 改由 A2A 模型结合上下文逐条分析（例如删除本方案刚下载的安装包不算风险，下载量超过剩余空间算高风险），固定规则只作提示和兜底。</span>],
                [<C key="1">0.2.42</C>, <span key="2">方案和修复的每一步加 <C>risk</C>（<C>high</C>／<C>medium</C> 及原因），文字回复在方案开头列出有风险的步骤，便于用户一次性授权。</span>],
                [<C key="1">0.2.41</C>, <span key="2">删除知识库直接查询动作 <C>search_knowledge</C>（现返回 <C>unknown_action</C>）和回复类型 <C>radeonrun.knowledge/v1</C>：知识库不对外开放，回答、方案和修复里照常带出处。</span>],
                [<C key="1">0.2.38</C>, <span key="2">大模型完全没有回复时，各环节一律返回 <C>model_unavailable</C>；排障不再按已知问题的报错特征自动兜底，大模型有回复但诊断不可用时返回 <C>diagnosis_unavailable</C>。</span>],
                [<C key="1">0.2.37</C>, <span key="2">助手自己查知识库和网络后作答；<C>radeonrun.answer/v1</C> 去掉 <C>fallback</C>，写不出回答时返回错误，不再列知识条目。</span>],
                [<C key="1">0.2.12</C>, "分步部署那一步改为只带实测摘要、不带完整启动参数；回复不是合法 JSON 时让模型改写一次。"],
                [<C key="1">0.2.11</C>, <span key="2">分步部署：<C>start</C> 加 <C>guided: true</C>，先后用 <C>radeonrun.options/v1</C> 推荐框架和模型，新动作 <C>choose</C>。选择是自由文本，从不限于推荐项。</span>],
                [<C key="1">0.2.10</C>, "账户页和登录邮件按网站语言显示中文。"],
                [<C key="1">0.2.9</C>, "更正已知问题 KI-0014：这个报错表示镜像或程序没有为本卡架构编译，或镜像的 ROCm 与主机驱动不配套。"],
                [<C key="1">0.2.8</C>, "每个账户都必须有已验证的邮箱。GitHub 登录读取公开邮箱或已验证的主邮箱；没有时，使用者先用验证码确认邮箱，才能批准设备。不收集手机号。"],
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

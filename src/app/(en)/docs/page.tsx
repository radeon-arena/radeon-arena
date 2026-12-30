import type { Metadata } from "next";
import Link from "next/link";
import { API } from "@/lib/site";
import { alternates } from "@/lib/i18n";
import { ASK, C, Code, CodeLink, DEVICE, Endpoint, ERROR, EXAMPLES, FOLLOW_UP, H3, PLAIN, POLL, PROFILE, REGISTER, SDK, Section, Table, TASK, TASK_PLAIN, VALIDATE } from "@/views/docsParts";

export const metadata: Metadata = {
  title: "API Docs - Radeon Arena",
  description:
    "Call the AMD GPU Support Agent over A2A JSON-RPC: authentication, plain text and actions, JSON Schemas, reply types, errors and limits.",
  alternates: alternates("en", "/docs"),
};

const TOC = [
  ["overview", "Overview"],
  ["quickstart", "Quickstart"],
  ["authentication", "Authentication"],
  ["requests", "Requests"],
  ["plain-text", "Plain text"],
  ["actions", "Actions"],
  ["responses", "Responses"],
  ["data-types", "Data types"],
  ["schemas", "JSON Schemas"],
  ["errors", "Errors"],
  ["limits", "Limits"],
  ["data-handling", "Data handling"],
  ["agent-card", "Agent Card"],
  ["versioning", "Versioning"],
] as const;

export default function ApiDocsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-20 text-sm">
            <p className="mb-2 font-semibold text-zinc-100">On this page</p>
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
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-zinc-50">API Docs</h1>
            <p className="mt-4 text-lg leading-8 text-zinc-400">
              Use the Radeon Arena API to reach the AMD GPU Support Agent from your application or AI agent. It
              answers questions about AI on AMD GPUs, Ryzen AI and ROCm, diagnoses errors, writes local LLM
              deployment plans. Answers cite the official AMD ROCm
              community support FAQ and AMD&apos;s public documentation, which the knowledge base picks up daily.
            </p>
            <nav aria-label="On this page" className="mt-6 lg:hidden">
              <p className="text-sm font-semibold text-zinc-100">On this page</p>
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
                ["Protocol", "A2A 1.0 and 0.3, JSON-RPC 2.0 over HTTPS"],
                ["Endpoint", <C key="e">POST {API.endpoint}</C>],
                ["Agent Card", <CodeLink key="a" href={API.agentCard}>GET /.well-known/agent-card.json</CodeLink>],
                ["Input", "Plain text for a question, or a data part with an action; screenshots may be attached as image file parts"],
                ["Output", "A text part and a data part with a schema, in every reply"],
                ["JSON Schemas", <span key="s"><CodeLink href={API.requestSchema}>request.v1.json</CodeLink>{" "}<CodeLink href={API.replySchema}>reply.v1.json</CodeLink></span>],
                ["Supported frameworks", <span key="f"><CodeLink href={API.frameworks}>GET /a2a/frameworks</CodeLink> (no sign-in): AMD Lemonade, llama.cpp, Ollama, LM Studio, vLLM, SGLang, Strata, Radiance</span>],
                ["Authentication", "Bearer token from a free account"],
                ["Rate limit", "30 messages per minute per account, 5 in progress at a time"],
                ["Reply language", <span key="l"><C>language</C>: <C>en</C> or <C>zh</C>, set in any request</span>],
                ["Streaming", <span key="p"><C>SendStreamingMessage</C> and <C>SubscribeToTask</C>, or poll with <C>GetTask</C></span>],
                ["Push notifications", "Not supported"],
              ]}
            />
          </header>

          <Section id="quickstart" title="Quickstart">
            <p><strong className="text-zinc-100">1. Get a token.</strong> The person signs in and approves once in a browser; an <a href="#email-code" className="text-radeon-500 hover:text-radeon-600">email code</a> works too.</p>
            <Code lang="bash">{DEVICE}</Code>
            <p><strong className="text-zinc-100">2. Ask a question</strong> in plain text.</p>
            <Code lang="bash">{ASK}</Code>
            <p>
              <strong className="text-zinc-100">3. Poll for the reply.</strong> Call <C>GetTask</C> every 5 seconds
              until the state is no longer <C>TASK_STATE_SUBMITTED</C> or <C>TASK_STATE_WORKING</C>; this can take several
              minutes. The answer is in <C>result.artifacts</C> and in <C>result.status.message</C>.
            </p>
            <Code lang="bash">{POLL}</Code>
            <p>
              With the official A2A SDK for Python, steps 2 and 3 are one call. Its client streams by default, so
              the events arrive on one connection that stays open until the answer:
            </p>
            <Code lang="python">{SDK}</Code>
          </Section>

          <Section id="authentication" title="Authentication">
            <p>
              Send <C>Authorization: Bearer &lt;token&gt;</C> with every request to <C>/a2a</C>. Tokens are free, and
              there are three ways to get one: an email code, device authorization (the OAuth 2.0 device grant, RFC
              8628) and the OAuth 2.0 authorization code flow. The last two are standard flows; their endpoints are
              also listed in <C>/.well-known/oauth-authorization-server</C> and in the Agent Card.
            </p>
            <p>
              Your application or agent does not sign in to GitHub and never handles the person&apos;s password: the person
              tells it the code sent to their email address, or signs in and approves once in a browser. The account is
              created the first time they verify an email address or sign in.
            </p>
            <H3 id="email-code">Email code</H3>
            <Endpoint
              route="POST /a2a/register"
              body={<span><C>install_id</C> (a UUID you generate), <C>email</C></span>}
              returns={<span><C>200</C> <C>{"{\"status\": \"code_sent\", \"install_id\": \"...\", \"expires_in\": 600, \"next\": {...}}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>install_id must be a UUID</C> or <C>invalid_email</C></span>,
                <span key="2"><C>409</C> <C>install_id already registered</C></span>,
                <span key="3"><C>429</C> <C>rate_limited</C></span>,
                <span key="4"><C>503</C> <C>registration_unavailable</C> or <C>mail_unavailable</C></span>,
              ]}
            />
            <Endpoint
              route="POST /a2a/register/verify"
              body={<span><C>install_id</C>, <C>email</C>, <C>code</C></span>}
              returns={<span><C>200</C> <C>{"{\"install_id\": \"...\", \"token\": \"...\", \"token_type\": \"Bearer\"}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>expired_code</C> or <C>incorrect_code</C> (or the body errors above)</span>,
                <span key="2"><C>403</C> <C>account_blocked</C></span>,
                <span key="3"><C>409</C> <C>install_id already registered</C></span>,
                <span key="4"><C>429</C> <C>rate_limited</C></span>,
                <span key="5"><C>503</C> <C>registration_unavailable</C></span>,
              ]}
            />
            <p>The code has 6 digits and expires after 10 minutes. Five wrong attempts invalidate it. Ask the person for the code, or use device authorization.</p>
            <Code lang="bash">{REGISTER}</Code>
            <H3>Device authorization</H3>
            <p>
              The OAuth 2.0 device authorization grant (RFC 8628), for clients that cannot receive a redirect (command
              lines, agents in a terminal). The person opens <C>verification_uri</C> in a browser on any device, signs
              in to Radeon Arena, checks or enters <C>user_code</C>, and approves or denies. No registration and no
              secret: pick any <C>client_id</C>, shown to the person on the approval page. A person who is not signed
              in gets the sign-in page first (GitHub or an email code) and returns to the approval page afterwards; the
              OAuth consent page below works the same way.
              Every account needs a verified email address: GitHub sign-in uses the account&apos;s public or verified
              primary email, and if GitHub has none, the person enters an email address and confirms it with a code
              before approving.
            </p>
            <Endpoint
              route="POST /oauth/device_authorization"
              body={<span>Form or JSON: <C>client_id</C>, <C>scope=a2a</C> (optional)</span>}
              returns={<span><C>200</C> <C>{"{\"device_code\", \"user_code\", \"verification_uri\", \"verification_uri_complete\", \"expires_in\": 600, \"interval\": 5}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>invalid_request</C> (<C>client_id</C> missing, or not 1 to 100 printable characters without spaces) or <C>invalid_scope</C></span>,
                <span key="2"><C>429</C> <C>slow_down</C>: too many requests from one IP address</span>,
              ]}
            />
            <Endpoint
              route="POST /oauth/token"
              body={<span>Form or JSON: <C>grant_type=urn:ietf:params:oauth:grant-type:device_code</C>, <C>device_code</C>, <C>client_id</C></span>}
              returns={<span><C>200</C> <C>{"{\"access_token\", \"token_type\": \"Bearer\", \"scope\": \"a2a\", \"expires_in\"}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>authorization_pending</C>: not approved yet, poll again</span>,
                <span key="2"><C>400</C> <C>slow_down</C>: polling faster than <C>interval</C>; wait 5 seconds longer from now on</span>,
                <span key="3"><C>400</C> <C>access_denied</C>: the person denied the request</span>,
                <span key="4"><C>400</C> <C>expired_token</C>: the device code expired (10 minutes) or was used</span>,
                <span key="5"><C>400</C> <C>invalid_grant</C>: unknown device code, or a different <C>client_id</C> than in the request</span>,
                <span key="6"><C>400</C> <C>invalid_request</C>: <C>device_code</C> or <C>client_id</C> missing</span>,
                <span key="7"><C>429</C> <C>slow_down</C>: too many unknown device codes from one IP address</span>,
              ]}
            />
            <p>
              The commands are in the <a href="#quickstart" className="text-radeon-500 hover:text-radeon-600">Quickstart</a>.{" "}
              <C>verification_uri_complete</C> carries the user code, for a link or a QR code. The earlier{" "}
              <C>POST /api/device/start</C> and <C>POST /api/device/token</C> were removed in 0.2.101 and return{" "}
              <C>410</C>; tokens they issued keep working.
            </p>
            <H3>OAuth 2.0</H3>
            <p>
              For third-party agents and apps that sign a person in: the standard authorization code flow, with PKCE
              (<C>S256</C>) required. No registration and no secret: pick any <C>client_id</C>, shown to the person on the
              consent page. <C>redirect_uri</C> must be https, or http on a loopback address (<C>127.0.0.1</C>,{" "}
              <C>localhost</C>, <C>[::1]</C>, any port). The only scope is <C>a2a</C>. Server metadata is at{" "}
              <C>/.well-known/oauth-authorization-server</C>.
            </p>
            <Endpoint
              route="GET /oauth/authorize"
              body={<span><C>response_type=code</C>, <C>client_id</C>, <C>redirect_uri</C>, <C>code_challenge</C>, <C>code_challenge_method=S256</C>, <C>state</C> (optional), <C>scope=a2a</C> (optional)</span>}
              returns={<span>After the person signs in and approves, a redirect to <C>redirect_uri?code=...&amp;state=...</C>; <C>error=access_denied</C> if they decline</span>}
              errors={[
                <span key="1">Bad parameters redirect back with <C>error=invalid_request</C>, <C>unsupported_response_type</C> or <C>invalid_scope</C>; an invalid <C>client_id</C> or <C>redirect_uri</C> only shows an error page and never redirects</span>,
              ]}
            />
            <Endpoint
              route="POST /oauth/token"
              body={<span>Form or JSON: <C>grant_type=authorization_code</C>, <C>code</C>, <C>redirect_uri</C>, <C>client_id</C>, <C>code_verifier</C></span>}
              returns={<span><C>200</C> <C>{"{\"access_token\", \"token_type\": \"Bearer\", \"scope\": \"a2a\", \"expires_in\"}"}</C></span>}
              errors={[
                <span key="1"><C>400</C> <C>invalid_grant</C>: the code is unknown, expired (10 minutes), already used, or does not match the authorization request</span>,
                <span key="2"><C>400</C> <C>unsupported_grant_type</C> or <C>invalid_request</C></span>,
                <span key="3"><C>429</C> <C>slow_down</C></span>,
              ]}
            />
            <H3>Token lifetime</H3>
            <p>
              Tokens from device authorization and OAuth expire after 90 days without use. Tokens from email verification do not
              expire on a schedule. You can revoke a token from any of the three on the <a href="/me" className="text-radeon-500 hover:text-radeon-600">Account</a> page.
            </p>
          </Section>

          <Section id="requests" title="Requests">
            <Table
              head={["Header", "Value"]}
              rows={[
                [<C key="1">Authorization</C>, <C key="2">Bearer &lt;token&gt;</C>],
                [<C key="1">Content-Type</C>, <C key="2">application/json</C>],
                [<C key="1">A2A-Version</C>, <span key="2"><C>1.0</C>, with the method names on this page</span>],
              ]}
            />
            <p>
              Request bodies are limited to 32 MB. Call the API from a server or a local process: <C>/a2a</C> does not
              send CORS headers, so browsers on other origins cannot call it.
            </p>
            <H3>SendMessage</H3>
            <Table
              head={["Param", "Type", "Notes"]}
              rows={[
                [<C key="1">message.messageId</C>, "string", "Unique per message. The same message sent again while it is being worked on returns its task; it does not run twice."],
                [<C key="1">message.role</C>, "string", <C key="3">ROLE_USER</C>],
                [<C key="1">message.parts</C>, "array", <span key="3">A <C>text</C> part (see <a href="#plain-text" className="text-radeon-500 hover:text-radeon-600">Plain text</a>), or one <C>data</C> part with an <C>action</C> (see <a href="#actions" className="text-radeon-500 hover:text-radeon-600">Actions</a>).</span>],
                [<span key="1"><C>message.taskId</C>, <C>message.contextId</C></span>, "string", <span key="3">Both, to continue a task that is <C>TASK_STATE_INPUT_REQUIRED</C>. <C>contextId</C> alone, to go on with a conversation in a new task.</span>],
                [<C key="1">configuration.returnImmediately</C>, "boolean", <span key="3">Returns the task at once; then poll <C>GetTask</C>. Without it the call waits up to 90 seconds.</span>],
                [<C key="1">configuration.historyLength</C>, "integer", <span key="3">How many of the latest messages the task’s <C>history</C> carries: <C>0</C> for none. Without it, the whole conversation is returned.</span>],
              ]}
            />
            <p>Returns <C>result.task</C>.</p>
            <H3>GetTask</H3>
            <Table
              head={["Param", "Type", "Notes"]}
              rows={[
                [<C key="1">id</C>, "string", "The task id"],
                [<C key="1">historyLength</C>, "integer", <span key="3">As in <C>SendMessage</C>. Use <C>0</C> when polling; the reply in <C>status.message</C> is returned either way.</span>],
              ]}
            />
            <p>Returns the task as <C>result</C>. Polling does not count toward the message limit.</p>
            <H3 id="waiting">Waiting for the reply</H3>
            <p>A reply can take several minutes. There are three ways to wait for it:</p>
            <Table
              head={["Way", "How"]}
              rows={[
                ["Poll", <span key="2"><C>SendMessage</C> with <C>returnImmediately: true</C>, then <C>GetTask</C> every 5 seconds until the state is no longer <C>TASK_STATE_SUBMITTED</C> or <C>TASK_STATE_WORKING</C>. The first response only shows that the task was accepted: a refusal, too, arrives with <C>GetTask</C>.</span>],
                ["Stream", <span key="2"><C>SendStreamingMessage</C>, with the params of <C>SendMessage</C>. The response is server-sent events: the task, its status updates and, in a plain-text task, the artifact. The connection stays open until the reply, with a keep-alive every 3 seconds. <C>SubscribeToTask</C> with <C>id</C> follows a task that is still working.</span>],
                ["Wait", <span key="2"><C>SendMessage</C> without <C>returnImmediately</C> waits up to 90 seconds. If the reply is not ready by then, the task comes back <C>TASK_STATE_WORKING</C>: go on with <C>GetTask</C> or <C>SubscribeToTask</C>.</span>],
              ]}
            />
            <H3>Other methods</H3>
            <p>
              <C>ListTasks</C> returns the tasks of your account; pass <C>contextId</C> for those of one conversation.{" "}
              <C>CancelTask</C> with <C>id</C> ends a task (<C>TASK_STATE_CANCELED</C>). A task can be read only with a
              token of the account that created it; for any other it is <C>Task not found</C> (<C>-32001</C>). A
              message to a task that is completed, failed, rejected or canceled returns <C>-32004</C>.
            </p>
            <p>
              The method names on this page are those of A2A 1.0, and they need the <C>A2A-Version: 1.0</C> header
              (<C>-32009</C> without it). The 0.3 names (<C>message/send</C>, <C>message/stream</C>, <C>tasks/get</C>,{" "}
              <C>tasks/cancel</C>, <C>tasks/resubscribe</C>) are served at the same address, with requests and results
              in the 0.3 shapes; send them without the header, or with <C>A2A-Version: 0.3</C>.
            </p>
          </Section>

          <Section id="plain-text" title="Plain text">
            <p>
              The simplest request is a message with one text part: a question about AI on AMD hardware, or an error
              message to explain. It needs no data part and no schema, so any A2A client can send it.
            </p>
            <Table
              head={["To", "Send"]}
              rows={[
                ["Ask a question", <span key="2">A text part, without <C>taskId</C> or <C>contextId</C></span>],
                ["Ask about one machine", <span key="2">The text part and a data part with <C>state</C>, the <a href="#state" className="text-radeon-500 hover:text-radeon-600">state file</a></span>],
                ["Go on with the conversation", <span key="2">A text part with the same <C>contextId</C> and no <C>taskId</C></span>],
                ["Answer a question from the agent", <span key="2">A text part with the <C>taskId</C> and <C>contextId</C> of the task that is <C>TASK_STATE_INPUT_REQUIRED</C></span>],
              ]}
            />
            <p>A question about one machine, then the next question of the same conversation:</p>
            <Code lang="json">{PLAIN}</Code>
            <p>
              The answer completes the task: it is <C>TASK_STATE_COMPLETED</C>, with the answer in <C>artifacts</C> and
              in <C>status.message</C>, each a text part followed by a <C>radeonrun.answer/v1</C> data part. A completed
              task takes no more messages, so the next message of the conversation carries the <C>contextId</C> alone
              and gets a task of its own. When the agent needs to know more first, the task is{" "}
              <C>TASK_STATE_INPUT_REQUIRED</C> with <C>radeonrun.need_info/v1</C>, and your reply goes to that task.
            </p>
            <p>
              Beside the text, a data part may carry <C>state</C> and <C>language</C>; nothing else in it is read. Plain
              text is always answered in prose. For a deployment or removal plan, or a fix as steps marked with their
              risks, send an <a href="#actions" className="text-radeon-500 hover:text-radeon-600">action</a>.
            </p>
          </Section>

          <Section id="actions" title="Actions">
            <p>
              A data part with an <C>action</C> asks for a structured reply. <C>ask</C>, <C>troubleshoot</C>,{" "}
              <C>start</C> and <C>remove</C> open a task, and that task is the whole conversation: it is{" "}
              <C>TASK_STATE_INPUT_REQUIRED</C> after each reply, you follow up in it, and <C>report_result</C> completes
              it. A first message with neither text nor an <C>action</C> is rejected with <C>action_required</C>. The request
              schema is <a href={API.requestSchema} className="text-radeon-500 hover:text-radeon-600">request.v1.json</a>.
            </p>
            <p>
              Screenshots (settings windows, error messages, version dialogs) can go in the same message as file parts:{" "}
              <C>{'{"raw": "<base64>", "mediaType": "image/png", "filename": "settings.png"}'}</C>. PNG, JPEG, WebP and GIF,
              up to 4 images of 5 MB each. The agent reads what they show and treats it as part of the action&apos;s text field
              (<C>question</C>, <C>need</C>, <C>text</C>, <C>choice</C>, <C>error_text</C> or <C>note</C>); other files are ignored
              and the images are not kept after reading.
            </p>
            <Table
              head={["action", "Task", "Fields", "Reply"]}
              rows={[
                [<C key="1">ask</C>, "New", <span key="3"><C>question</C> (required, up to 4,000 characters), <C>state</C></span>, <span key="4"><C>radeonrun.answer/v1</C> or <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">troubleshoot</C>, "New", <span key="3"><C>error_text</C> (required; the last 4,096 characters are used), <C>context</C> (up to 2,000), <C>state</C></span>, <span key="4"><C>radeonrun.fix/v1</C> or <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">start</C>, "New", <span key="3"><C>state</C> (required), <C>need</C> (required: the model or task to run, up to 2,000), or <C>guided: true</C> with <C>need</C> optional for a step-by-step deployment; add <C>{'guided_first: "model"'}</C> to choose the model before the framework</span>, <span key="4"><C>radeonrun.plan/v1</C> or <C>radeonrun.need_info/v1</C>; with <C>guided</C>, <C>radeonrun.options/v1</C> suggesting frameworks (models when the model comes first)</span>],
                [<C key="1">remove</C>, "New", <span key="3"><C>need</C> (required: the user’s words, up to 2,000), <C>deployments</C> (required: the client’s records of local deployments, each <C>service</C>, <C>label</C>, <C>base_url</C>, <C>model</C>, <C>record</C>: plan and step commands, <C>footprint</C>, the steps and fixes that ran, the server process; no API key), <C>state</C> (required)</span>, <span key="4">The agent works out what to remove and asks with <C>radeonrun.need_info/v1</C> when it is not clear; otherwise <C>radeonrun.plan/v1</C> with <C>purpose</C> <C>remove</C>. Then as in a deployment task</span>],
                [<C key="1">answer</C>, "Same task", <span key="3"><C>text</C> (required, up to 4,000), <C>state</C> (with <C>situation</C>; required in deployment and removal tasks)</span>, "The next reply of the same kind"],
                [<C key="1">choose</C>, "Same task", <span key="3"><C>stage</C> (required: <C>framework</C> or <C>model</C>), <C>choice</C> (required, free text up to 2,000: one of the suggested options, anything else the user wants, a preference or a question), <C>state</C> (required, with <C>situation</C>)</span>, <span key="4">After <C>framework</C>: <C>radeonrun.options/v1</C> suggesting models (or frameworks again if the user asked a question). After <C>model</C>: <C>radeonrun.plan/v1</C></span>],
                [<C key="1">report_issue</C>, "Same task", <span key="3"><C>error_text</C> (required), <C>step_id</C> (plan step such as <C>s2</C>), <C>state</C> (required)</span>, <span key="4"><C>radeonrun.fix/v1</C> or <C>radeonrun.need_info/v1</C></span>],
                [<C key="1">report_result</C>, "Same task", <span key="3"><C>success</C> (required, boolean: whether the user’s problem is solved), <C>note</C> (up to 1,000), <C>state</C> (with <C>situation</C>; required in deployment and removal tasks)</span>, <span key="4"><C>radeonrun.result/v1</C>. The task completes.</span>],
              ]}
            />
            <p>Fields not marked required are optional. In an existing task, a message with only a text part is treated as a follow-up.</p>
            <H3 id="language">Reply language</H3>
            <p>
              Any action can include <C>language</C>: <C>en</C> for English or <C>zh</C> for Simplified Chinese. It sets
              the language of the reply, including citation labels and the steps of known-issue fixes. The task keeps it
              until you send another value. Without it, the agent replies in the language of your request. Region suffixes
              such as <C>en-US</C> are accepted; other values return <C>invalid_language</C>. Field names, schema names, enum values and error codes are the same in
              every language.
            </p>
            <H3>Examples</H3>
            <Code lang="json">{EXAMPLES}</Code>
            <p>A follow-up in the same task:</p>
            <Code lang="json">{FOLLOW_UP}</Code>
            <H3 id="state">State file</H3>
            <Code lang="json">{PROFILE}</Code>
            <p>
              <C>state</C> describes the machine and where the conversation stands. Deployment and removal tasks require it.
              A question or an error can go without it, but then the reply is not specific to the machine, and the
              conversation cannot be continued once it is deleted.
            </p>
            <p>
              In a state file, every field shown above must be present except <C>gtt_gb</C>, <C>pci_slot</C>,{" "}
              <C>hip_index</C>, <C>user_groups</C>, <C>label</C> and <C>footprint</C>. Use <C>null</C> or an empty list
              for what is unknown or does not apply yet; <C>...</C> in the examples stands for the other fields. Fields
              the schema does not describe are accepted but not read: put anything else worth knowing in{" "}
              <C>notes</C> (up to 4,000 characters are used).
            </p>
            <p>
              <C>gfx</C> is the GPU target, such as <C>gfx1151</C> or <C>gfx1201</C>. Up to 16 GPUs. Sizes are in GiB.{" "}
              <C>mcp_client</C> and <C>version</C> name your app or agent; it need not use MCP. <C>transport</C> and{" "}
              <C>executor</C> may stay <C>null</C>. On WSL, give the operating system, memory and
              disk of the Linux side, the Windows driver as <C>driver_version</C>, <C>null</C> for <C>kfd_access</C>, and
              the Windows version in <C>notes</C>. The hardware and software part is detected afresh for each request.
              Once a conversation is deleted the account keeps only the hardware
              and software versions, not the notes or running services.
            </p>
          </Section>

          <Section id="responses" title="Responses">
            <p>
              What a state means depends on how the task was opened: in plain text, or with an action. A task is of
              the first kind when its first message has no <C>action</C>.
            </p>
            <Table
              head={["State", "Meaning"]}
              rows={[
                [<span key="1"><C>TASK_STATE_SUBMITTED</C>, <C>TASK_STATE_WORKING</C></span>, "Still running. Poll again, or keep the stream open."],
                [<C key="1">TASK_STATE_INPUT_REQUIRED</C>, <span key="2"><strong className="text-zinc-100">Plain text:</strong> the agent asked a question. Reply in the same task.<br /><strong className="text-zinc-100">With an action:</strong> a reply is ready. You can follow up in the same task.</span>],
                [<C key="1">TASK_STATE_COMPLETED</C>, <span key="2"><strong className="text-zinc-100">Plain text:</strong> the answer is ready. Go on with the same <C>contextId</C>.<br /><strong className="text-zinc-100">With an action:</strong> finished (<C>report_result</C>).</span>],
                [<C key="1">TASK_STATE_FAILED</C>, <span key="2"><strong className="text-zinc-100">Plain text:</strong> no answer could be produced, because the model is unavailable or the service had an error. Send the message again later, with the same <C>contextId</C>.<br /><strong className="text-zinc-100">With an action:</strong> only when the service had an error.</span>],
                [<C key="1">TASK_STATE_REJECTED</C>, "Refused or invalid. Start a new task."],
                [<C key="1">TASK_STATE_CANCELED</C>, <span key="2">Ended with <C>CancelTask</C>.</span>],
              ]}
            />
            <p>
              The reply is in <C>task.status.message.parts</C>: a text part with a readable summary and a data part whose{" "}
              <C>schema</C> field names its type. Read the data part in code. Below, the reply to an <C>ask</C> action:
            </p>
            <Code lang="json">{TASK}</Code>
            <p>
              In a plain-text task the same two parts are also the task&apos;s artifact, named <C>answer</C>:
            </p>
            <Code lang="json">{TASK_PLAIN}</Code>
            <p>An error reply has the same shape:</p>
            <Code lang="json">{ERROR}</Code>
          </Section>

          <Section id="data-types" title="Data types">
            <Table
              head={["schema", "Fields"]}
              rows={[
                [<C key="1">radeonrun.answer/v1</C>, <span key="2"><C>answer</C> (Markdown), <C>confidence</C> (<C>high</C>, <C>medium</C>, <C>low</C> or null), <C>citations</C> [<C>uri</C>, <C>citation</C>, <C>title</C>], <C>sources</C> [<C>url</C>, <C>note</C>]</span>],
                [<C key="1">radeonrun.fix/v1</C>, <span key="2"><C>diagnosis</C>, <C>fixes</C> [<C>id</C>, <C>label</C>, <C>steps</C>, <C>new_plan</C>], <C>verified</C> (true for a known issue), <C>issue_id</C>, <C>confidence</C>, <C>sources</C>, <C>step_id</C>, <C>escalate</C> [<C>message</C>, <C>url</C>, <C>draft</C>] after a plan step fails three times</span>],
                [<C key="1">radeonrun.plan/v1</C>, <span key="2"><C>title</C>, <C>summary</C>, <C>engine</C>, <C>model</C>, <C>quantization</C>, <C>method</C>, <C>steps</C> [<C>id</C>, <C>title</C>, <C>run</C>, <C>expect</C>, <C>needs_admin</C>, <C>risk</C>], <C>endpoint</C> [<C>base_url</C>, <C>model</C>, <C>api_key</C>], <C>footprint</C> [<C>kind</C>, <C>target</C>, <C>note</C>] (what the plan creates or changes on the machine, for the client to record and use when changing or removing it later), <C>notes</C>, <C>based_on</C> (Radeon Arena recipe ids), <C>sources</C>; a removal plan also has <C>{'purpose: "remove"'}</C> and <C>removes</C> [<C>service</C>, <C>kind</C>, <C>target</C>], with an empty <C>endpoint</C></span>],
                [<C key="1">radeonrun.need_info/v1</C>, <span key="2"><C>questions</C>, <C>step_id</C>. Answer in the same task with <C>answer</C>. With <C>step_id</C> (a question about a failed plan step) the answer continues the diagnosis of that step.</span>],
                [<C key="1">radeonrun.options/v1</C>, <span key="2">A guided deployment step: <C>stage</C>, <C>question</C>, <C>options</C> (name, description, recommended, reason), <C>analysis</C> of the previous answer, <C>accepted</C> (the framework understood from it), <C>sources</C>. The options are suggestions only: answer with <C>choose</C>, naming any framework or model.</span>],
                [<C key="1">radeonrun.result/v1</C>, <C key="2">recorded</C>],
                [<C key="1">radeonrun.error/v1</C>, <span key="2"><C>error</C>, plus <C>retry_after</C>, <C>limit</C> and <C>next_action</C> for limits</span>],
                [<C key="1">radeonrun.refused/v1</C>, <span key="2"><C>reason</C> (<C>off_topic</C>), <C>message</C></span>],
              ]}
            />
            <p>Steps have <C>title</C> and, where they apply, <C>run</C> (command), <C>expect</C> (sign of success), <C>needs_admin</C> and <C>risk</C>. <C>risk</C> is <C>{"{"}level, reasons{"}"}</C>, judged step by step by the A2A model with the machine profile: <C>high</C> can lose data, break booting, expose ports or fill the system disk; <C>medium</C> changes system settings or needs administrator rights, reversibly. Clients should show risks before the user authorizes the plan once.</p>
            <p>The state file <C>state</C>, of which the newest one counts, carries <C>hardware</C> (CPU, GPU models and drivers, total and free memory, total and free disk), <C>software</C> (OS, ROCm, Docker, Python and other versions), <C>deployments</C> (services already deployed on the machine; with <C>footprint</C>, the agent asks whether to reuse or reinstall and what to do with the old service when the user changes the model or framework), <C>situation</C> (where things stand: framework, model, current step, step results, the last error and fix; a deleted conversation is continued from it. Framework, model and quantization may be empty, the user&apos;s choice or preference, or a list for the agent to compare), <C>notes</C> (the user&apos;s own notes and anything else worth knowing) and <C>log</C> (what happened in the conversation: each request, step run, rollback, fork or stop, with what was done and how it ended, null for the one under way; after a rollback, fork or stop the later entries no longer apply; the last 100 entries are used). Fields are in the request schema. The agent keeps a conversation for 24 hours after its last activity; after that, send the request with <C>state</C>, the same <C>contextId</C> and no <C>taskId</C> to continue. A malformed state file returns <C>invalid_state</C>.</p>
          </Section>

          <Section id="schemas" title="JSON Schemas">
            <p>Both schemas use JSON Schema draft 2020-12 and are served by the API itself, so they match the running version.</p>
            <Table
              head={["Schema", "Describes"]}
              rows={[
                [<CodeLink key="1" href={API.requestSchema}>request.v1.json</CodeLink>, "The data part you send, one definition per action, with the state object and language"],
                [<CodeLink key="1" href={API.replySchema}>reply.v1.json</CodeLink>, <span key="2">The data part of every reply. The top level matches any reply type; each type is under <C>$defs</C>.</span>],
              ]}
            />
            <Code lang="python">{VALIDATE}</Code>
          </Section>

          <Section id="errors" title="Errors">
            <H3>HTTP</H3>
            <Table
              head={["Status", "When"]}
              rows={[
                [<C key="1">401</C>, <span key="2">Missing or invalid token. Body: <C>{"{\"jsonrpc\": \"2.0\", \"id\": null, \"error\": {\"code\": -32001, \"message\": \"unauthorized\"}}"}</C></span>],
                [<C key="1">413</C>, "Body over 32 MB"],
                [<C key="1">429</C>, <span key="2">Over 60 POST requests per minute from one IP address. <C>Retry-After: 60</C>.</span>],
              ]}
            />
            <H3>In the task</H3>
            <p>These come in a <C>radeonrun.error/v1</C> data part.</p>
            <Table
              head={["error", "Meaning"]}
              rows={[
                [<C key="1">authentication_required</C>, "The token is not linked to a verified account"],
                [<C key="1">rate_limited</C>, <span key="2">Over 30 messages per minute, or 5 already in progress. Retry after <C>retry_after</C> seconds.</span>],
                [<C key="1">server_busy</C>, <span key="2">The agent is busy. Retry after <C>retry_after</C> seconds.</span>],
                [<C key="1">invalid_question</C>, <span key="2"><C>ask</C> without a question</span>],
                [<C key="1">invalid_removal</C>, <span key="2"><C>remove</C> without the user’s words or the deployment records</span>],
                [<C key="1">removal_too_large</C>, <span key="2">The deployment records sent with <C>remove</C> are over 120,000 characters</span>],
                [<C key="1">invalid_error_text</C>, <span key="2"><C>troubleshoot</C> or <C>report_issue</C> without error text</span>],
                [<C key="1">invalid_language</C>, <span key="2"><C>language</C> is not <C>en</C> or <C>zh</C></span>],
                [<C key="1">invalid_profile</C>, <span key="2"><C>start</C> or <C>remove</C> without <C>state</C>, or <C>state</C> lists more than 16 GPUs</span>],
                [<C key="1">action_required</C>, <span key="2">The first message of a task has neither text nor an <C>action</C>; <C>next_action</C> says what opens a task</span>],
                [<C key="1">unknown_action</C>, <span key="2"><C>action</C> is not one of the actions above</span>],
                [<C key="1">session_already_started</C>, <span key="2">A new-task action was sent to a task that has started; continue with <C>answer</C></span>],
                [<C key="1">session_not_found</C>, "The task does not exist or belongs to another install"],
                [<C key="1">invalid_state</C>, <span key="2">The state file is malformed, or the request carries <C>profile</C> or <C>current_state</C> instead of <C>state</C>; <C>reason</C> says how</span>],
                [<span key="1"><C>plan_unavailable</C>, <C>answer_unavailable</C>, <C>options_unavailable</C></span>, "No plan, answer or suggestions could be produced. Retry later."],
                [<C key="1">diagnosis_unavailable</C>, "The model replied but gave no usable diagnosis. Retry later."],
                [<C key="1">model_unavailable</C>, "The model is unavailable right now (no reply at all). Retry later. Any step can return it."],
                [<span key="1"><C>not_guided</C>, <C>invalid_stage</C>, <C>invalid_choice</C></span>, <span key="2"><C>choose</C> sent to a task not started with <C>guided</C>, with a stage other than framework or model, or without a choice</span>],
              ]}
            />
            <p>
              In a plain-text task, the errors ending in <C>_unavailable</C> end the task as{" "}
              <C>TASK_STATE_FAILED</C>. A task opened with an action stays <C>TASK_STATE_INPUT_REQUIRED</C>, and the
              same message can be sent to it again.
            </p>
            <p>Requests unrelated to AI on AMD hardware return <C>radeonrun.refused/v1</C> with reason <C>off_topic</C>.</p>
          </Section>

          <Section id="limits" title="Limits">
            <ul className="list-disc space-y-1 pl-5">
              <li>30 messages per minute per account. Follow-ups count; <C>GetTask</C> polls do not.</li>
              <li>5 messages of one account in progress at a time. One more returns <C>rate_limited</C>.</li>
              <li>No session, daily or turn cap.</li>
              <li><C>SendMessage</C> waits at most 90 seconds for a reply (see <a href="#waiting" className="text-radeon-500 hover:text-radeon-600">Waiting for the reply</a>).</li>
              <li>60 POST requests per minute per IP address to <C>/a2a</C>, with bursts up to 30. <C>GetTask</C> is a POST, so poll every 5 seconds.</li>
              <li>Request bodies up to 32 MB.</li>
              <li>Per IP address per hour (an IPv6 /64 counts as one address): 20 well-formed requests to <C>POST /oauth/device_authorization</C>; 20 to <C>POST /oauth/token</C>, counting authorization code exchanges and unknown device codes (polling a known device code is paced only by <C>interval</C>); 10 each to <C>POST /a2a/register</C> and <C>POST /a2a/register/verify</C>. A <C>429</C> from the two OAuth endpoints carries <C>Retry-After</C>.</li>
              <li>5 email codes per hour per email address.</li>
            </ul>
          </Section>

          <Section id="data-handling" title="Data handling">
            <p>
              Conversations are kept for 24 hours after the last activity and turned into experience cases with no user
              information; your account keeps only the time, outcome, recipe used and hardware and software versions. Do not
              send secrets or personal data. You can export or delete your data on the{" "}
              <a href="/me" className="text-radeon-500 hover:text-radeon-600">Account</a> page. See{" "}
              <Link href="/privacy" className="text-radeon-500 hover:text-radeon-600">Privacy</Link> and{" "}
              <Link href="/data-policy" className="text-radeon-500 hover:text-radeon-600">Data Policy</Link>.
            </p>
          </Section>

          <Section id="agent-card" title="Agent Card">
            <p>
              <CodeLink href={API.agentCard}>GET /.well-known/agent-card.json</CodeLink>{" "}
              describes the endpoint, skills, sign-up steps and schema links in machine-readable form, with an example
              request for each skill. Agents that support A2A can start from it. It lists the endpoint for A2A 1.0
              and for 0.3, and declares the two schemas as an extension (<C>/a2a/extensions/actions/v1</C>), which
              needs no activation. The card is signed (JWS, <C>ES256</C>); the public keys are at{" "}
              <C>GET /a2a/jwks.json</C>.
            </p>
          </Section>

          <Section id="versioning" title="Versioning">
            <p>
              The Agent Card carries the current API version. Data types carry their version in the schema name, such as{" "}
              <C>radeonrun.answer/v1</C>, and the schema files carry it in the file name. Versions not listed below
              changed only the server, not the API.
            </p>
            <p>
              This page describes v1: the A2A endpoint with its two schemas and the sign-in endpoints.
              From 0.2.101 on, changes within v1 only add: optional request fields, reply fields, reply types, error
              codes and actions; a required request field may become optional, and a request that was refused may be
              accepted. What is described here is not removed and keeps its meaning. So ignore fields you
              do not know, and treat an error code or reply type you do not know as a request that failed. A change
              that cannot be made this way gets new schema files and data type names (<C>v2</C>) and an entry in the
              table below; v1 then stays available for at least 6 more months. Not covered: the wording of text parts and error messages, and the limits.
            </p>
            <Table
              head={["Version", "Changes"]}
              rows={[
                [<C key="1">1.0.0</C>, <span key="2">First 1.x release of v1. A task can be opened in plain text: a first message with only a text part is a question (before, it returned <C>action_required</C>), and the same <C>contextId</C> without a <C>taskId</C> goes on with the conversation. Such a task is <C>TASK_STATE_COMPLETED</C> once answered, with the answer as its artifact, and <C>TASK_STATE_FAILED</C> when no answer could be produced; tasks opened with an action are unchanged. New: <C>SendStreamingMessage</C> and <C>SubscribeToTask</C>; the A2A 0.3 method names at the same address; the two schemas declared as an extension in the Agent Card. <C>SendMessage</C> without <C>returnImmediately</C> now returns after 90 seconds at the latest, with the task still working. The same message sent again while it is being worked on returns its task. <C>state</C> is now optional in <C>ask</C> and <C>troubleshoot</C> and in their follow-ups (<C>answer</C>, <C>report_result</C>), as the server already allowed; deployment and removal tasks still require it. <C>historyLength</C>, which <C>SendMessage</C> and <C>GetTask</C> already accepted, is documented. The state-file fields <C>gtt_gb</C>, <C>pci_slot</C>, <C>hip_index</C> and <C>user_groups</C>, and <C>label</C> and <C>footprint</C> in <C>deployments</C>, were accepted but not used until now; they take effect with this version. <C>null</C> in <C>kfd_access</C> or <C>unified_memory</C> now means unknown, not <C>false</C>.</span>],
                [<C key="1">0.2.101</C>, <span key="2">The interface is fixed as v1; from here on, changes only add (see above). Removed: <C>POST /api/device/start</C> and <C>POST /api/device/token</C> (they return <C>410</C>; use device authorization), the request fields <C>profile</C> and <C>current_state</C> (without <C>state</C>, such a request returns <C>invalid_state</C>) and the undocumented action <C>revise</C>. A new task needs an <C>action</C>: a first message without one returns the new error code <C>action_required</C>; before, it was treated as <C>start</C>.</span>],
                [<C key="1">0.2.98</C>, <span key="2">An <C>answer</C> to a question about a failed plan step (<C>radeonrun.need_info/v1</C> with <C>step_id</C>) continues the diagnosis of that step instead of rewriting the plan, and the diagnosis takes the fix given before into account. <C>escalate</C> counts fixes given for a plan step, not questions. <C>report_result</C> always records the outcome and completes the task; an off-topic <C>note</C> is left out. An unknown <C>action</C> in a new task is <C>TASK_STATE_REJECTED</C>. Reply schema: <C>reason</C> added to <C>radeonrun.error/v1</C>; <C>also_matched</C>, never sent, removed from <C>radeonrun.fix/v1</C>.</span>],
                [<C key="1">0.2.97</C>, <span key="2">Malformed requests to <C>POST /oauth/device_authorization</C> and <C>POST /oauth/token</C> no longer count toward the per-address limits.</span>],
                [<C key="1">0.2.96</C>, <span key="2">Device authorization: the first decision on a request stands, <C>429</C> replies carry <C>Retry-After</C>, a token request without <C>grant_type</C> returns <C>invalid_request</C>, and per-address limits count an IPv6 /64 as one address. Sign-in and approval pages cannot be shown in a frame.</span>],
                [<C key="1">0.2.94</C>, <span key="2">Device authorization is now the standard OAuth 2.0 device grant (RFC 8628): new <C>POST /oauth/device_authorization</C>, and <C>POST /oauth/token</C> accepts device codes; both are declared in the server metadata and the Agent Card. <C>/api/device/start</C> and <C>/api/device/token</C> are unchanged. A person who is not signed in gets the sign-in page (GitHub or an email code) before an approval or consent page and returns to it afterwards.</span>],
                [<C key="1">0.2.88</C>, <span key="2">Radiance added to the supported frameworks. New error code <C>removal_too_large</C>.</span>],
                [<C key="1">0.2.87</C>, "A message can carry screenshots (image file parts, up to 4 of 5 MB each). The request body limit goes from 64 KB to 32 MB."],
                [<C key="1">0.2.80</C>, <span key="2">A step-by-step deployment can choose the model before the framework: <C>start</C> takes <C>{'guided_first: "model"'}</C>.</span>],
                [<C key="1">0.2.74</C>, <span key="2">Strata added to the supported frameworks. New <C>GET /a2a/frameworks</C> returns the supported frameworks, without a sign-in.</span>],
                [<C key="1">0.2.73</C>, <span key="2">The request schema now lists the state-file fields already in use: GPU <C>gtt_gb</C>, <C>pci_slot</C> and <C>hip_index</C>, <C>software.user_groups</C>, and <C>label</C> and <C>footprint</C> in <C>deployments</C>.</span>],
                [<C key="1">0.2.72</C>, <span key="2">New action <C>remove</C>: the user’s words plus the local deployment records; the agent works out what to remove, asks when it is not clear, and returns a removal plan (<C>{'purpose: "remove"'}</C>, <C>removes</C>). Deployment plans carry <C>footprint</C>; <C>deployments</C> in the state file may carry <C>label</C> and <C>footprint</C>, and the agent asks whether to reuse or reinstall and what to do with the old service when the user changes the model or framework. New error code <C>invalid_removal</C>.</span>],
                [<C key="1">0.2.70</C>, <span key="2">The agent recommends and does not decide for the user: without a chosen framework it recommends the best fit and asks the user to confirm; when the ways to run it differ clearly it lists what each needs; before installing it proposes default folders unless the user named them. It asks with <C>radeonrun.need_info/v1</C>.</span>],
                [<C key="1">0.2.68</C>, <span key="2">GPUs in the state file gain <C>pci_slot</C> and <C>hip_index</C> (HIP numbers follow KFD order); a card the user names is matched by <C>pci_slot</C>.</span>],
                [<C key="1">0.2.66</C>, <span key="2">New <C>software.user_groups</C> and GPU <C>gtt_gb</C> (Linux) in the state file: no group is added twice, and kernel parameters or a reboot only when a model does not fit.</span>],
                [<C key="1">0.2.63</C>, "New OAuth 2.0 authorization code flow (PKCE required): a third-party app can get a token once the person approves."],
                [<C key="1">0.2.60</C>, <span key="2">New <C>log</C> in the state file: what was done and how it ended, including rollback, fork and stopped.</span>],
                [<C key="1">0.2.58</C>, <span key="2"><C>state</C> must carry every field (more are allowed; unknown values are <C>null</C>); <C>framework</C>, <C>model</C> and <C>quantization</C> in <C>situation</C> may be a string or a list.</span>],
                [<C key="1">0.2.56</C>, <span key="2">Every request carries the state file <C>state</C> (hardware and software versions, memory, disk, running services, situation and notes), replacing <C>profile</C> and <C>current_state</C>; new error code <C>invalid_state</C>.</span>],
                [<C key="1">0.2.49</C>, <span key="2">New request field <C>current_state</C>, to continue a conversation the agent has deleted.</span>],
                [<C key="1">0.2.43</C>, <span key="2"><C>risk</C> is judged step by step by the A2A model; fixed rules are only the fallback.</span>],
                [<C key="1">0.2.42</C>, <span key="2">Plan and fix steps carry <C>risk</C>; the text reply lists risky steps first.</span>],
                [<C key="1">0.2.41</C>, <span key="2">Removed <C>search_knowledge</C> and <C>radeonrun.knowledge/v1</C>; the knowledge base is not open to clients.</span>],
                [<C key="1">0.2.38</C>, <span key="2"><C>model_unavailable</C> when the model gives no reply; <C>diagnosis_unavailable</C> when no diagnosis is possible.</span>],
                [<C key="1">0.2.37</C>, <span key="2"><C>radeonrun.answer/v1</C> drops <C>fallback</C>; an unanswerable question is an error.</span>],
                [<C key="1">0.2.12</C>, "The guided-deployment step sends measured results instead of full launch details, and a reply that is not valid JSON is rewritten once."],
                [<C key="1">0.2.11</C>, <span key="2">Guided deployment: <C>start</C> with <C>guided: true</C>, <C>radeonrun.options/v1</C> suggestions for frameworks and then models, and the <C>choose</C> action. The choice is free text and is never limited to the suggestions.</span>],
                [<C key="1">0.2.10</C>, "Account pages and sign-in emails in Chinese, following the site language."],
                [<C key="1">0.2.9</C>, "Known issue KI-0014 corrected: the error means the image or program has no code for the GPU architecture, or its ROCm does not match the host driver."],
                [<C key="1">0.2.8</C>, "Every account needs a verified email address. GitHub sign-in reads the public or verified primary email; without one, the person confirms an email address by code before approving a device. No phone number is collected."],
                [<C key="1">0.2.4</C>, "The knowledge base also takes in AMD's public documentation (ROCm docs and blogs, ROCm CLI, AMD Skills, AMD AI Playbooks and more), refreshed daily. Citations for these records link to the original page."],
                [<C key="1">0.2.2</C>, <span key="2">Deployment plans aim at a working endpoint. They no longer quote measured tok/s or include benchmark or tuning steps.</span>],
                [<C key="1">0.2.1</C>, <span key="2">Benchmark references refresh every 15 minutes from the published leaderboard. Recipe ids in <C>based_on</C> are unique across devices: a non-Strix result that shares a Strix name gets a device suffix, such as <C>qwen3-14b-bf16-llamacpp-w7900</C>.</span>],
                [<C key="1">0.2.0</C>, <span key="2">The <C>language</C> option; error codes are stable identifiers; JSON Schemas; example requests in the Agent Card.</span>],
                [<C key="1">0.1.0</C>, "Deployment plans, questions, troubleshooting and knowledge search."],
              ]}
            />
            <p className="text-sm text-zinc-500">
              Related: <a href={API.skillsRepo} className="text-radeon-500 hover:text-radeon-600">radeon-arena/skills</a> and{" "}
              <a href={API.mcpRepo} className="text-radeon-500 hover:text-radeon-600">radeon-arena/mcp</a> are local tools for AMD GPU
              setup and diagnostics. They do not call this API.
            </p>
          </Section>
        </article>
      </div>
    </div>
  );
}

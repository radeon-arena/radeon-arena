import type { ReactNode } from "react";
import { API } from "@/lib/site";

// Shared pieces of the English and Chinese API docs pages.

export function C({ children }: { children: ReactNode }) {
  return <code className="rounded bg-ink-800 px-1 py-0.5 font-mono text-[0.85em] text-zinc-200">{children}</code>;
}

export function CodeLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="rounded bg-ink-800 px-1 py-0.5 font-mono text-[0.85em] text-radeon-600 underline-offset-2 hover:underline">
      {children}
    </a>
  );
}

export function Endpoint({ route, body, returns, errors, labels = ["Body", "Returns", "Errors"] }: { route: string; body: ReactNode; returns: ReactNode; errors: ReactNode[]; labels?: [string, string, string] }) {
  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-ink-700">
      <div className="border-b border-ink-700 bg-ink-850 px-3 py-2 font-mono text-[13px] font-medium text-zinc-100">{route}</div>
      <dl className="grid gap-x-4 gap-y-2 px-3 py-3 text-sm sm:grid-cols-[5rem_minmax(0,1fr)]">
        <dt className="text-zinc-500">{labels[0]}</dt>
        <dd>{body}</dd>
        <dt className="text-zinc-500">{labels[1]}</dt>
        <dd>{returns}</dd>
        <dt className="text-zinc-500">{labels[2]}</dt>
        <dd>
          <ul className="space-y-1">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </dd>
      </dl>
    </div>
  );
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function Code({ lang, children }: { lang: string; children: string }) {
  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-ink-700 bg-ink-850">
      <div className="border-b border-ink-700 px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-zinc-500">
        {lang}
      </div>
      <pre className="thin-scroll overflow-x-auto p-4 font-mono text-[13px] leading-6 text-zinc-200">
        {/* Cloudflare hides email addresses from readers without JavaScript; email_off keeps samples literal. */}
        <code dangerouslySetInnerHTML={{ __html: `<!--email_off-->${escapeHtml(children)}<!--/email_off-->` }} />
      </pre>
    </div>
  );
}

export function Table({ head, rows }: { head?: string[]; rows: ReactNode[][] }) {
  return (
    <div className="thin-scroll mt-3 overflow-x-auto rounded-lg border border-ink-700">
      <table className="w-full text-left text-sm">
        {head && (
          <thead className="bg-ink-850 text-zinc-500">
            <tr>
              {head.map((h) => (
                <th key={h} className="px-3 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={`${head || i > 0 ? "border-t border-ink-700" : ""} align-top`}>
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 text-zinc-300">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-ink-700 pt-10">
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-100">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-zinc-300">{children}</div>
    </section>
  );
}

export function H3({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-20 pt-4 text-lg font-semibold text-zinc-100">
      {children}
    </h3>
  );
}

export const REGISTER = `INSTALL_ID=$(python3 -c 'import uuid; print(uuid.uuid4())')
curl -s https://radeon-arena.com/a2a/register \\
  -H 'Content-Type: application/json' \\
  -d "{\\"install_id\\":\\"$INSTALL_ID\\",\\"email\\":\\"you@example.com\\"}"

# After the code arrives:
curl -s https://radeon-arena.com/a2a/register/verify \\
  -H 'Content-Type: application/json' \\
  -d "{\\"install_id\\":\\"$INSTALL_ID\\",\\"email\\":\\"you@example.com\\",\\"code\\":\\"123456\\"}"
# => {"install_id": "...", "token": "...", "token_type": "Bearer"}`;

export const ASK = `# TOKEN is the access_token from step 1.
MSG_ID=$(python3 -c 'import uuid; print(uuid.uuid4())')
curl -s https://radeon-arena.com/a2a \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'A2A-Version: 1.0' \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc": "2.0", "id": 1, "method": "SendMessage", "params": {
        "message": {"messageId": "'"$MSG_ID"'", "role": "ROLE_USER",
          "parts": [{"text": "How do I check that PyTorch can see my Radeon GPU on Ubuntu?"}]},
        "configuration": {"returnImmediately": true, "historyLength": 0}}}'
# => result.task with its id, contextId and status`;

// The same question with the official SDK. Checked against the service with a2a-sdk 1.2.3 and 1.4.1.
export const SDK = `# pip install a2a-sdk httpx
import asyncio, uuid
import httpx
from a2a.client import ClientConfig, create_client
from a2a.types import Message, Part, Role, SendMessageRequest, TaskState

TOKEN = "..."  # the access_token from step 1

async def main():
    http = httpx.AsyncClient(headers={"Authorization": f"Bearer {TOKEN}"})
    client = await create_client("https://radeon-arena.com", ClientConfig(httpx_client=http))
    message = Message(message_id=str(uuid.uuid4()), role=Role.ROLE_USER,
                      parts=[Part(text="How do I check that PyTorch can see my Radeon GPU on Ubuntu?")])
    async for event in client.send_message(SendMessageRequest(message=message)):
        if event.HasField("artifact_update"):      # the answer: a text part, then the data part
            print(event.artifact_update.artifact.parts[0].text)
        elif event.HasField("status_update"):      # working, then completed (or input-required: the agent asks back)
            print(TaskState.Name(event.status_update.status.state))
    await client.close()

asyncio.run(main())`;

export const PLAIN = `{"jsonrpc": "2.0", "id": 1, "method": "SendMessage", "params": {
  "message": {"messageId": "...", "role": "ROLE_USER",
    "parts": [{"text": "Which quantization of Qwen3-30B-A3B fits this machine?"},
              {"data": {"state": {...}, "language": "en"}}]},
  "configuration": {"returnImmediately": true, "historyLength": 0}}}

{"jsonrpc": "2.0", "id": 2, "method": "SendMessage", "params": {
  "message": {"messageId": "...", "role": "ROLE_USER", "contextId": "CONTEXT_ID",
    "parts": [{"text": "And how fast will it be?"}]},
  "configuration": {"returnImmediately": true, "historyLength": 0}}}`;

export const POLL = `curl -s https://radeon-arena.com/a2a \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'A2A-Version: 1.0' \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc": "2.0", "id": 2, "method": "GetTask", "params": {"id": "TASK_ID", "historyLength": 0}}'`;

export const DEVICE = `curl -s https://radeon-arena.com/oauth/device_authorization -d client_id=my-agent
# => {"device_code": "radc_...", "user_code": "ABCD-EFGH",
#     "verification_uri": "https://radeon-arena.com/device",
#     "verification_uri_complete": "https://radeon-arena.com/device?code=ABCD-EFGH",
#     "expires_in": 600, "interval": 5}

# Show verification_uri and user_code to the person, then poll every 5 seconds:
curl -s https://radeon-arena.com/oauth/token \\
  -d grant_type=urn:ietf:params:oauth:grant-type:device_code \\
  -d device_code=radc_... -d client_id=my-agent
# => 400 {"error": "authorization_pending"} until approved, then
#    {"access_token": "...", "token_type": "Bearer", "scope": "a2a", "expires_in": 7776000}`;

export const FOLLOW_UP = `{"jsonrpc": "2.0", "id": 3, "method": "SendMessage", "params": {
  "message": {"messageId": "...", "role": "ROLE_USER",
    "taskId": "TASK_ID", "contextId": "CONTEXT_ID",
    "parts": [{"data": {"action": "answer", "text": "Use a smaller quantization.",
      "state": {..., "situation": {"kind": "deploy", "framework": "llamacpp", "model": "Qwen3-8B",
                                   "plan": {...}, "current_step": "s1", ...}}}}]},
  "configuration": {"returnImmediately": true, "historyLength": 0}}}`;

export const EXAMPLES = `{"action": "ask", "question": "Which ROCm release supports gfx1151?",
 "state": {...}, "language": "en"}

{"action": "troubleshoot", "error_text": "RuntimeError: No HIP GPUs are available",
 "context": "WSL2 with the ROCm build of PyTorch", "state": {...}, "language": "en"}

{"action": "start", "need": "Run a model of about 30B behind an OpenAI-compatible endpoint",
 "state": {..., "situation": {"kind": "deploy", "framework": ["Lemonade", "llama.cpp"], ...}},
 "language": "en"}

{"action": "report_issue", "step_id": "s2",
 "error_text": "docker: permission denied while trying to connect to the docker daemon socket",
 "state": {..., "situation": {"kind": "deploy", "plan": {...}, "current_step": "s2"}}}

{"action": "report_result", "success": true, "note": "The endpoint answers requests",
 "state": {..., "situation": {...}}}

{"action": "remove", "need": "Delete the Qwen3-8B model but keep llama.cpp",
 "deployments": [{"service": "arena-8080", "label": "llama.cpp", "base_url": "http://127.0.0.1:8080/v1",
                  "record": {"plan": {...}, "footprint": [...], "executed": [...], "process": {...}}}],
 "state": {...}, "language": "en"}`;

export const PROFILE = `{
  "hardware": {
    "cpu": {
      "name": "AMD Ryzen AI Max+ 395",
      "cores": 16,
      "threads": 32
    },
    "gpus": [
      {
        "gfx": "gfx1151",
        "name": "Radeon 8060S",
        "pci_id": "1002:1586",
        "memory_gb": 96,
        "dedicated_memory_gb": 0.5,
        "unified_memory": true,
        "driver_version": "6.16.6",
        "gtt_gb": null,
        "pci_slot": null,
        "hip_index": 0
      }
    ],
    "system_memory_gb": 128,
    "free_memory_gb": 101,
    "disk": {
      "path": "/home",
      "total_gb": 1863,
      "free_gb": 500
    }
  },
  "software": {
    "os": "ubuntu 24.04",
    "kernel": "6.14",
    "rocm": "7.2.1",
    "docker": "28.0",
    "python": "3.12.3",
    "kfd_access": true,
    "user_groups": ["render", "video"]
  },
  "client": {
    "mcp_client": "radeon-mcp",
    "version": "0.2.58",
    "transport": "stdio",
    "executor": null
  },
  "deployments": [
    {
      "framework": "llamacpp",
      "model": "Qwen3-8B",
      "endpoint": "http://127.0.0.1:8080/v1",
      "status": "running",
      "label": "llama.cpp",
      "footprint": [
        {"kind": "folder", "target": "/home/me/llama.cpp-b9150", "note": "llama.cpp prebuilt binaries"},
        {"kind": "file", "target": "/home/me/models/Qwen3-8B-Q4_K_M.gguf", "note": "model file, 5.0 GB"}
      ]
    }
  ],
  "situation": {
    "kind": "deploy",
    "need": "Qwen3-30B on this box",
    "framework": [
      "Lemonade",
      "llamacpp"
    ],
    "model": null,
    "quantization": "Q4",
    "plan": null,
    "stage": null,
    "choices": null,
    "steps": [],
    "current_step": null,
    "failed_step": null,
    "error_text": null,
    "last_fix": null,
    "question": null,
    "answer": null
  },
  "notes": "Keep models on /data; Vulkan only.",
  "log": [
    {"time": "2026-11-30T01:00:12Z", "action": "start", "detail": "Qwen3-30B on this box",
     "result": "radeonrun.options/v1 framework"},
    {"time": "2026-11-30T01:03:05Z", "action": "choose", "detail": "framework: llama.cpp",
     "result": "radeonrun.plan/v1 llama.cpp + Qwen3-30B-A3B Q4_K_M"},
    {"time": "2026-11-30T01:09:41Z", "action": "step", "detail": "s1 Download the model", "result": "done"},
    {"time": "2026-11-30T01:12:02Z", "action": "rollback", "detail": "back to before message 3",
     "result": "new conversation 5f0c..."},
    {"time": "2026-11-30T01:12:30Z", "action": "choose", "detail": "framework: Lemonade", "result": null}
  ]
}`;

export const TASK = `{
  "id": "TASK_ID",
  "contextId": "CONTEXT_ID",
  "status": {
    "state": "TASK_STATE_INPUT_REQUIRED",
    "timestamp": "...",
    "message": {
      "messageId": "...", "role": "ROLE_AGENT", "taskId": "TASK_ID", "contextId": "CONTEXT_ID",
      "parts": [
        {"text": "**Short answer:** Keep the BIOS UMA carve-out at 512 MB. ...\\nCitation: ..."},
        {"data": {
          "schema": "radeonrun.answer/v1",
          "answer": "**Short answer:** Keep the BIOS UMA carve-out at 512 MB. ...",
          "confidence": "medium",
          "citations": [{
            "uri": "urn:radeon-arena:knowledge:amd-rocm-faq:s11:q083",
            "citation": "Official AMD ROCm community support FAQ, section 11, question 83, PDF page 309",
            "title": "..."}],
          "sources": [{
            "url": "https://rocm.docs.amd.com/en/latest/reference/system-optimization/rdna3-5.html",
            "note": "..."}]
        }}
      ]
    }
  },
  "history": [...]
}`;

export const TASK_PLAIN = `{
  "id": "TASK_ID",
  "contextId": "CONTEXT_ID",
  "status": {
    "state": "TASK_STATE_COMPLETED",
    "timestamp": "...",
    "message": {
      "messageId": "...", "role": "ROLE_AGENT", "taskId": "TASK_ID", "contextId": "CONTEXT_ID",
      "parts": [{"text": "..."}, {"data": {"schema": "radeonrun.answer/v1", ...}}]
    }
  },
  "artifacts": [
    {"artifactId": "...", "name": "answer",
     "parts": [{"text": "..."}, {"data": {"schema": "radeonrun.answer/v1", ...}}]}
  ]
}`;

export const ERROR = `"parts": [
  {"text": "Send the question text."},
  {"data": {"schema": "radeonrun.error/v1", "error": "invalid_question"}}
]`;

export const VALIDATE = `# pip install jsonschema httpx
import httpx, jsonschema

reply_schema = httpx.get("${API.replySchema}").json()
# task is the result of GetTask
data = next(p["data"] for p in task["status"]["message"]["parts"] if "data" in p)
jsonschema.validate(data, reply_schema)  # raises ValidationError if the reply does not match`;


// Chinese page: same requests, comments and sample text in Chinese. Field names
// and values sent to the API are unchanged.
export const REGISTER_ZH = REGISTER.replace("# After the code arrives:", "# 收到验证码后：");
export const DEVICE_ZH = DEVICE.replace(
  "# Show verification_uri and user_code to the person, then poll every 5 seconds:",
  "# 把 verification_uri 和 user_code 给使用者，然后每 5 秒轮询一次：",
).replace(
  '# => 400 {"error": "authorization_pending"} until approved, then',
  '# => 授权前返回 400 {"error": "authorization_pending"}，授权后返回',
);
export const FOLLOW_UP_ZH = FOLLOW_UP.replace("Use a smaller quantization.", "换个小一点的量化。");
export const SDK_ZH = SDK.replace("How do I check that PyTorch can see my Radeon GPU on Ubuntu?", "在 Ubuntu 上怎么确认 PyTorch 能识别我的 Radeon 显卡？")
  .replace("# the access_token from step 1", "# 第 1 步拿到的 access_token")
  .replace("# the answer: a text part, then the data part", "# 回答：先是 text 部件，再是 data 部件")
  .replace("# working, then completed (or input-required: the agent asks back)", "# 先是 working，再是 completed（助手反问时是 input-required）");
export const PLAIN_ZH = PLAIN.replace("Which quantization of Qwen3-30B-A3B fits this machine?", "这台机器跑 Qwen3-30B-A3B 该用哪个量化？")
  .replace("And how fast will it be?", "那能跑多快？")
  .replace('"language": "en"', '"language": "zh"');
export const VALIDATE_ZH = VALIDATE.replace("# task is the result of GetTask", "# task 是 GetTask 的返回结果").replace(
  "# raises ValidationError if the reply does not match",
  "# 回复不符合 Schema 时抛出 ValidationError",
);

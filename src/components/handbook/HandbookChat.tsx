"use client";

// The ROCm Assistant chat: conversations on the left, the thread and composer on the right.
// The page has no site header or footer; the sidebar links back to the home page.
// Each question goes to /api/handbook/chat (radeon_mcp.a2a.handbook), which looks up the
// AMD ROCm community support FAQ and AMD documentation, then streams the answer of
// ROCm-Handbook-27B as server-sent events (status, refs, delta, done, error).
// Conversations are kept in this browser only (localStorage); the server does not store them.
// On radeon-arena.com only signed-in visitors can ask: the page reads /api/auth/me and, signed out, shows a
// sign-in box where the question box would be. The internal preview has no accounts and no such address;
// there the page works as it did.
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import Link from "next/link";
import { lp, type Lang } from "@/lib/i18n";
import { AccountIcon } from "@/components/HeaderNav";
import { LangSwitch } from "@/components/LangSwitch";
import { Markdown, prepareAnswer } from "./Markdown";
import { topics } from "./starters";
import {
  IconArrowDown,
  IconArrowUp,
  IconBook,
  IconCheck,
  IconChevron,
  IconClose,
  IconCopy,
  IconExternal,
  IconInfo,
  IconPage,
  IconPanel,
  IconPlus,
  IconRetry,
  IconStop,
  IconTrash,
} from "./icons";

const MODEL = "ROCm-Handbook-27B";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const API = "/api/handbook/chat";
// Whether the visitor is signed in (served by the account service; absent on the preview).
const ME = "/api/auth/me";
const STORE = "ra-handbook:v1";
const SIDEBAR = "ra-handbook:sidebar";
// A question picked while signed out, put back in the question box after signing in.
const DRAFT = "ra-handbook:draft";
const MAX_CONVS = 50;
const MAX_MSGS = 60;
const HISTORY = 6;
const MAX_QUESTION = 2000;
// Shown while the page runs on the internal preview host.
const PREVIEW = true;

type Ref = { n: number; kind: "faq" | "doc"; title: string; label: string; url: string; text: string };
type Stage = "retrieving" | "answering" | "done" | "stopped" | "error";
type Msg = { id: string; role: "user" | "assistant"; content: string; at: number; refs?: Ref[]; stage?: Stage; error?: string };
type Conv = { id: string; title: string; createdAt: number; updatedAt: number; messages: Msg[] };
// "unknown": not asked yet; "none": the site has no accounts (the preview); "out": signed out; "in": signed in.
type Account = "unknown" | "none" | "out" | "in";

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

function strings(lang: Lang) {
  const zh = lang === "zh";
  return {
    zh,
    title: zh ? "ROCm 助手" : "ROCm Assistant",
    home: zh ? "回到 Radeon Arena 首页" : "Back to the Radeon Arena home page",
    newChat: zh ? "新对话" : "New chat",
    recent: zh ? "最近对话" : "Recent",
    noHistory: zh ? "还没有对话。问的问题会保存在这里。" : "No conversations yet. Your questions will be listed here.",
    hideSidebar: zh ? "收起侧栏" : "Hide sidebar",
    showSidebar: zh ? "展开侧栏" : "Show sidebar",
    openHistory: zh ? "打开对话列表" : "Open conversations",
    close: zh ? "关闭" : "Close",
    delete: zh ? "删除对话" : "Delete conversation",
    confirmDelete: zh ? "删除" : "Delete",
    preview: zh ? "预览" : "Preview",
    about: zh ? "说明" : "About",
    welcome: zh ? "有什么 ROCm 问题？" : "Ask anything about ROCm",
    welcomeSub: zh
      ? "先在 AMD ROCm 官方社区支持 FAQ 和 AMD 官方文档里查资料，再据此回答，并标出处。"
      : "Answers come from the AMD ROCm community support FAQ and AMD documentation, with the sources listed.",
    placeholder: zh ? "问一个 ROCm 问题，比如安装、报错、性能或选卡" : "Ask about installing, errors, performance or choosing hardware",
    enterHint: zh ? "Enter 发送，Shift + Enter 换行" : "Enter to send, Shift + Enter for a new line",
    send: zh ? "发送" : "Send",
    signIn: zh ? "登录" : "Sign in",
    signInToAsk: zh ? "提问前请先登录。" : "Sign in to ask a question.",
    signInHow: zh ? "用 GitHub 账号或邮箱验证码登录，登录后回到这一页。" : "Use GitHub or an email code. You come back to this page afterwards.",
    stop: zh ? "停止回答" : "Stop answering",
    tryTopic: zh ? "试试这些问题" : "Try a question",
    searching: zh ? "正在查找资料" : "Looking up sources",
    answering: zh ? "正在回答" : "Answering",
    stopped: zh ? "已停止回答" : "Stopped",
    copy: zh ? "复制回答" : "Copy answer",
    copied: zh ? "已复制" : "Copied",
    retry: zh ? "重新回答" : "Answer again",
    sources: zh ? "回答依据" : "Sources",
    sourcesCount: (cited: number, all: number) => (zh ? `引用 ${cited} 条，共找到 ${all} 条` : `${cited} of ${all} cited`),
    faq: zh ? "社区 FAQ" : "Community FAQ",
    doc: zh ? "文档" : "Docs",
    openSource: zh ? "打开原文" : "Open the source",
    showExcerpt: zh ? "查看资料片段" : "Show the excerpt",
    disclaimer: zh
      ? "回答由 ROCm-Handbook-27B 根据找到的资料生成，可能有误，请以 AMD 官方文档为准。"
      : "ROCm-Handbook-27B writes answers from the sources it finds and can be wrong. Check AMD documentation.",
    toBottom: zh ? "回到最新" : "Jump to latest",
    tooLong: zh ? `问题最多 ${MAX_QUESTION} 字` : `Questions are limited to ${MAX_QUESTION} characters`,
    aboutTitle: zh ? "关于 ROCm 助手" : "About ROCm Assistant",
    aboutBody: zh
      ? [
          "回答由 ROCm-Handbook-27B 生成。它由 Qwen3.8-27B 微调而来，模型由合作方 AMD RadeonCloud 提供。",
          "每次提问，先在 AMD ROCm 官方社区支持 FAQ（1,704 道问答）、AMD 官方文档和常用推理框架的文档里找相关资料，模型只根据这些资料回答，并在回答下面列出处。",
          "回答可能有误，请以 AMD 官方文档为准。不要在对话里贴密钥、密码等敏感信息。",
          "对话只保存在这台设备的浏览器里，服务器不保存。",
        ]
      : [
          "Answers are written by ROCm-Handbook-27B, a fine-tune of Qwen3.8-27B. The model is provided by our partner AMD RadeonCloud.",
          "For every question, the page first looks up the AMD ROCm community support FAQ (1,704 questions and answers), AMD documentation and the documentation of common inference frameworks. The model answers only from what it finds and the sources are listed under the answer.",
          "Answers can be wrong; AMD documentation is the reference. Do not paste keys, passwords or other secrets into the chat.",
          "Conversations stay in this browser on this device. The server does not keep them.",
        ],
    modelNote: zh ? "由 Qwen3.8-27B 微调，模型由合作方 AMD RadeonCloud 提供。" : "Fine-tuned from Qwen3.8-27B. Provided by our partner AMD RadeonCloud.",
    localNote: zh ? "对话只保存在本机浏览器里。" : "Conversations stay in this browser.",
    errors: {
      rate_limited: zh ? "一分钟内问得太多了，请等半分钟再问。" : "Too many questions this minute. Wait half a minute and ask again.",
      too_many_running: zh ? "上一个回答还没结束，请等它结束再问。" : "The previous answer is still running. Ask again when it finishes.",
      busy: zh ? "模型正忙，请稍后重试。" : "The model is busy. Try again in a moment.",
      upstream: zh ? "暂时连不上模型服务，请稍后重试。" : "The model service can't be reached right now. Try again shortly.",
      network: zh ? "连接中断了，请检查网络后重试。" : "The connection dropped. Check your network and try again.",
      not_configured: zh ? "ROCm 助手还没配置好。" : "ROCm Assistant is not set up yet.",
      login_required: zh ? "这个问题没有发出去：要先登录才能提问。" : "This question was not sent: sign in first to ask.",
      invalid_question: zh ? `问题太长了，请缩短到 ${MAX_QUESTION} 字以内。` : `The question is too long. Keep it under ${MAX_QUESTION} characters.`,
      other: (code: string) => (zh ? `出错了（${code}），请重试。` : `Something went wrong (${code}). Try again.`),
    },
  };
}
type S = ReturnType<typeof strings>;

function errorText(s: S, code = "") {
  if (
    code === "rate_limited" ||
    code === "too_many_running" ||
    code === "busy" ||
    code === "network" ||
    code === "not_configured" ||
    code === "invalid_question" ||
    code === "login_required"
  )
    return s.errors[code];
  if (code.startsWith("upstream") || /^http_5\d\d$/.test(code)) return s.errors.upstream;
  return s.errors.other(code || "unknown");
}

function relTime(at: number, lang: Lang) {
  const minutes = Math.round((Date.now() - at) / 60000);
  const zh = lang === "zh";
  if (minutes < 1) return zh ? "刚刚" : "just now";
  if (minutes < 60) return zh ? `${minutes} 分钟前` : `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return zh ? `${hours} 小时前` : `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return zh ? `${days} 天前` : `${days} d ago`;
  return new Date(at).toLocaleDateString(zh ? "zh-CN" : "en-US", { month: "short", day: "numeric" });
}

function clock(at: number, lang: Lang) {
  return new Date(at).toLocaleTimeString(lang === "zh" ? "zh-CN" : "en-US", { hour: "2-digit", minute: "2-digit" });
}

// FAQ labels come as "AMD ROCm 官方社区支持 FAQ，第一类第51题，PDF第42–42页"; the page shows the section and question.
function shortLabel(ref: Ref) {
  return ref.label.replace(/^AMD ROCm 官方社区支持 FAQ[，,]\s*/, "").replace(/[，,]\s*PDF.*$/, "").replace(/^AMD ROCm community support FAQ,\s*/, "");
}

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

export function HandbookChat({ lang }: { lang: Lang }) {
  const s = useMemo(() => strings(lang), [lang]);
  const [convs, setConvs] = useState<Conv[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [about, setAbout] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);
  const [openRef, setOpenRef] = useState<string | null>(null);
  const [atBottom, setAtBottom] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [account, setAccount] = useState<Account>("unknown");
  const convsRef = useRef<Conv[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bufferRef = useRef<{ convId: string; msgId: string; text: string } | null>(null);
  const timerRef = useRef<number | null>(null);
  const followRef = useRef(true);

  convsRef.current = convs;
  // Signing in returns to this page.
  const loginHref = `/login?next=${encodeURIComponent(`${BASE}${lp(lang, "/handbook")}/`)}`;
  const active = convs.find((c) => c.id === activeId) ?? null;
  const messages = useMemo(() => active?.messages ?? [], [active]);
  const busy = streamingId !== null;

  // Load saved conversations; an answer cut off by closing the page is marked as stopped.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const saved = JSON.parse(raw) as Conv[];
        if (Array.isArray(saved))
          setConvs(
            saved.map((c) => ({
              ...c,
              messages: c.messages.map((m) => (m.stage === "retrieving" || m.stage === "answering" ? { ...m, stage: "stopped" as Stage } : m)),
            })),
          );
      }
      setCollapsed(localStorage.getItem(SIDEBAR) === "collapsed");
      const draft = sessionStorage.getItem(DRAFT);
      if (draft) {
        sessionStorage.removeItem(DRAFT);
        setInput(draft);
      }
    } catch {
      /* storage unavailable: start empty */
    }
    setLoaded(true);
  }, []);

  // Is the visitor signed in? Anything but the account service's own answer means the site has no accounts.
  useEffect(() => {
    let alive = true;
    fetch(ME, { headers: { Accept: "application/json" } })
      .then((r) => {
        if (r.ok && (r.headers.get("content-type") ?? "").includes("json")) return r.json();
        // A reply that is not read keeps its request open until it is let go of.
        void r.body?.cancel().catch(() => undefined);
        return null;
      })
      .then((j: { signed_in?: unknown } | null) => {
        if (alive) setAccount(j && typeof j.signed_in === "boolean" ? (j.signed_in ? "in" : "out") : "none");
      })
      .catch(() => {
        if (alive) setAccount("none");
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const handle = window.setTimeout(() => {
      try {
        localStorage.setItem(STORE, JSON.stringify(convs.slice(0, MAX_CONVS)));
      } catch {
        /* quota or private mode: keep in memory */
      }
    }, 400);
    return () => window.clearTimeout(handle);
  }, [convs, loaded]);

  // Keep the newest text in view while the reader is at the bottom.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && followRef.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input, activeId]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDrawer(false);
      setAbout(false);
      setTopic(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Focus the question box on devices with a mouse; on phones it would open the keyboard at once.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, []);

  const patch = useCallback((convId: string, msgId: string, fn: (m: Msg) => Msg) => {
    setConvs((cs) => cs.map((c) => (c.id !== convId ? c : { ...c, updatedAt: Date.now(), messages: c.messages.map((m) => (m.id === msgId ? fn(m) : m)) })));
  }, []);

  const flush = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const b = bufferRef.current;
    if (!b || !b.text) return;
    const text = b.text;
    b.text = "";
    patch(b.convId, b.msgId, (m) => ({ ...m, content: m.content + text, stage: "answering" }));
  }, [patch]);

  const push = useCallback(
    (convId: string, msgId: string, text: string) => {
      if (!bufferRef.current || bufferRef.current.msgId !== msgId) bufferRef.current = { convId, msgId, text: "" };
      bufferRef.current.text += text;
      if (timerRef.current === null) timerRef.current = window.setTimeout(flush, 40);
    },
    [flush],
  );

  const stream = useCallback(
    async (convId: string, msgId: string, body: { role: string; content: string }[], ctrl: AbortController) => {
      let ended = false;
      try {
        const res = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: body, lang }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          let code = `http_${res.status}`;
          try {
            const j = (await res.json()) as { error?: { code?: string } };
            code = j.error?.code || code;
          } catch {
            /* not JSON */
          }
          if (code === "login_required") setAccount("out");
          patch(convId, msgId, (m) => ({ ...m, stage: "error", error: code }));
          ended = true;
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let cut = buf.indexOf("\n\n");
          while (cut >= 0) {
            const block = buf.slice(0, cut);
            buf = buf.slice(cut + 2);
            cut = buf.indexOf("\n\n");
            let event = "message";
            let data = "";
            for (const line of block.split("\n")) {
              if (line.startsWith("event: ")) event = line.slice(7).trim();
              else if (line.startsWith("data: ")) data += line.slice(6);
            }
            if (!data) continue;
            let payload: unknown;
            try {
              payload = JSON.parse(data);
            } catch {
              continue;
            }
            if (event === "status") {
              const stage = (payload as { stage?: string }).stage === "answering" ? "answering" : "retrieving";
              patch(convId, msgId, (m) => (m.content ? m : { ...m, stage }));
            } else if (event === "refs") {
              patch(convId, msgId, (m) => ({ ...m, refs: payload as Ref[] }));
            } else if (event === "delta") {
              push(convId, msgId, (payload as { t?: string }).t ?? "");
            } else if (event === "done") {
              flush();
              patch(convId, msgId, (m) => ({ ...m, stage: "done" }));
              ended = true;
            } else if (event === "error") {
              flush();
              patch(convId, msgId, (m) => ({ ...m, stage: "error", error: (payload as { code?: string }).code || "other" }));
              ended = true;
            }
          }
        }
      } catch {
        /* aborted or network: handled below */
      } finally {
        flush();
        if (!ended) {
          const aborted = ctrl.signal.aborted;
          patch(convId, msgId, (m) =>
            aborted || m.content ? { ...m, stage: aborted ? "stopped" : "error", error: aborted ? undefined : "network" } : { ...m, stage: "error", error: "network" },
          );
        }
        abortRef.current = null;
        setStreamingId(null);
      }
    },
    [flush, lang, patch, push],
  );

  const ask = useCallback(
    (question: string, opts?: { convId?: string; prior?: Msg[] }) => {
      const q = question.trim();
      if (!q || busy || q.length > MAX_QUESTION) return;
      if (account === "out") {
        try {
          sessionStorage.setItem(DRAFT, q);
        } catch {
          /* the question is not carried over */
        }
        window.location.assign(loginHref);
        return;
      }
      const now = Date.now();
      const existing = opts?.convId ? convsRef.current.find((c) => c.id === opts.convId) : activeId ? convsRef.current.find((c) => c.id === activeId) : undefined;
      const prior = opts?.prior ?? existing?.messages ?? [];
      const history = prior
        .filter((m) => m.content && (m.role === "user" || m.stage === "done" || m.stage === "stopped"))
        .slice(-HISTORY)
        .map((m) => ({ role: m.role, content: m.content }));
      const userMsg: Msg = { id: uid(), role: "user", content: q, at: now };
      const botMsg: Msg = { id: uid(), role: "assistant", content: "", at: now, stage: "retrieving", refs: [] };
      const conv: Conv = existing
        ? { ...existing, updatedAt: now, messages: [...prior, userMsg, botMsg].slice(-MAX_MSGS) }
        : { id: uid(), title: q.slice(0, 60), createdAt: now, updatedAt: now, messages: [userMsg, botMsg] };
      setConvs((cs) => [conv, ...cs.filter((c) => c.id !== conv.id)].slice(0, MAX_CONVS));
      setActiveId(conv.id);
      setInput("");
      setTopic(null);
      setStreamingId(botMsg.id);
      followRef.current = true;
      setAtBottom(true);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      void stream(conv.id, botMsg.id, [...history, { role: "user", content: q }], ctrl);
    },
    [account, activeId, busy, loginHref, stream],
  );

  const regenerate = useCallback(() => {
    if (!active || busy) return;
    const list = active.messages;
    const lastUser = [...list].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    const cut = list.lastIndexOf(lastUser);
    ask(lastUser.content, { convId: active.id, prior: list.slice(0, cut) });
  }, [active, ask, busy]);

  const stop = () => abortRef.current?.abort();

  const newChat = () => {
    if (busy) stop();
    setActiveId(null);
    setInput("");
    setTopic(null);
    setDrawer(false);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const remove = (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id);
      window.setTimeout(() => setConfirmId((c) => (c === id ? null : c)), 3000);
      return;
    }
    if (busy && id === activeId) stop();
    setConvs((cs) => cs.filter((c) => c.id !== id));
    if (id === activeId) setActiveId(null);
    setConfirmId(null);
  };

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      try {
        localStorage.setItem(SIDEBAR, v ? "open" : "collapsed");
      } catch {
        /* ignore */
      }
      return !v;
    });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      ask(input);
    }
  };

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    followRef.current = bottom;
    if (bottom !== atBottom) setAtBottom(bottom);
  };

  const toBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    followRef.current = true;
    setAtBottom(true);
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  const cite = (msgId: string, n: number) => {
    setOpenRef(`${msgId}:${n}`);
    window.setTimeout(() => document.getElementById(`ref-${msgId}-${n}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 30);
  };

  const sidebar = (
    <Sidebar
      s={s}
      lang={lang}
      convs={convs}
      activeId={activeId}
      confirmId={confirmId}
      onNew={newChat}
      onSelect={(id) => {
        setActiveId(id);
        setDrawer(false);
        followRef.current = true;
        window.setTimeout(() => {
          const el = scrollRef.current;
          if (el) el.scrollTop = el.scrollHeight;
        }, 0);
      }}
      onRemove={remove}
      onCollapse={toggleCollapsed}
      onClose={() => setDrawer(false)}
    />
  );

  const composer = account === "out" ? (
    <SignInBox s={s} href={loginHref} />
  ) : (
    <Composer
      s={s}
      input={input}
      setInput={setInput}
      busy={busy}
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
      onStop={stop}
      inputRef={inputRef}
      big={messages.length === 0}
    />
  );

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <div data-fullbleed className="flex min-h-0 flex-1">
      <aside
        className={`hidden w-[17rem] shrink-0 flex-col border-r border-ink-700 bg-ink-850 ${collapsed ? "md:hidden" : "md:flex"}`}
        aria-label={s.recent}
      >
        {sidebar}
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" aria-label={s.close} className="absolute inset-0 bg-zinc-100/40" onClick={() => setDrawer(false)} />
          <aside className="hb-drawer absolute inset-y-0 left-0 flex w-[84%] max-w-xs flex-col bg-ink-850 shadow-xl" aria-label={s.recent}>
            {sidebar}
          </aside>
        </div>
      )}

      <section className="relative flex min-w-0 flex-1 flex-col bg-white">
        <div className="flex h-12 shrink-0 items-center gap-1.5 border-b border-ink-800 px-2 sm:px-3">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label={s.openHistory}
            className="grid h-9 w-9 place-items-center rounded-lg text-zinc-400 hover:bg-ink-800 hover:text-zinc-100 md:hidden"
          >
            <IconPanel />
          </button>
          {collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={s.showSidebar}
              className="hidden h-9 w-9 place-items-center rounded-lg text-zinc-400 hover:bg-ink-800 hover:text-zinc-100 md:grid"
            >
              <IconPanel />
            </button>
          )}
          <h1 className="truncate pl-1 text-[15px] font-semibold tracking-tight text-zinc-100">{s.title}</h1>
          {PREVIEW && (
            <span className="shrink-0 rounded-full border border-radeon-200 bg-radeon-50 px-2 py-px text-[11px] font-medium text-radeon-700">{s.preview}</span>
          )}
          <div className="ml-auto flex items-center gap-1">
            <LangSwitch lang={lang} className="text-zinc-400 hover:bg-ink-800 hover:text-zinc-100" />
            {account === "in" && <AccountIcon lang={lang} />}
            {account === "out" && (
              <a href={loginHref} className="inline-flex h-9 items-center rounded-lg px-2.5 text-sm font-medium text-radeon-600 hover:bg-radeon-50">
                {s.signIn}
              </a>
            )}
            <button
              type="button"
              onClick={() => setAbout((v) => !v)}
              aria-expanded={about}
              aria-controls="hb-about"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-zinc-400 hover:bg-ink-800 hover:text-zinc-100"
            >
              <IconInfo />
              <span className="hidden sm:inline">{s.about}</span>
            </button>
            {(collapsed || messages.length > 0) && (
              <button
                type="button"
                onClick={newChat}
                aria-label={s.newChat}
                title={s.newChat}
                className={`h-9 w-9 place-items-center rounded-lg text-zinc-400 hover:bg-ink-800 hover:text-zinc-100 ${collapsed ? "grid" : "grid md:hidden"}`}
              >
                <IconPlus />
              </button>
            )}
          </div>
          {about && (
            <div
              id="hb-about"
              role="dialog"
              aria-label={s.aboutTitle}
              className="absolute right-2 top-12 z-30 w-[min(22rem,calc(100%-1rem))] rounded-2xl border border-ink-700 bg-white p-4 text-sm leading-6 text-zinc-300 shadow-lg"
            >
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-semibold text-zinc-100">{s.aboutTitle}</h2>
                <button type="button" onClick={() => setAbout(false)} aria-label={s.close} className="grid h-7 w-7 place-items-center rounded-md text-zinc-500 hover:bg-ink-800">
                  <IconClose size={16} />
                </button>
              </div>
              {s.aboutBody.map((p) => (
                <p key={p} className="mt-2 first:mt-0">
                  {p}
                </p>
              ))}
            </div>
          )}
        </div>

        <div ref={scrollRef} onScroll={onScroll} className="thin-scroll relative min-h-0 flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <Welcome s={s} lang={lang} composer={composer} topic={topic} setTopic={setTopic} onAsk={(q) => ask(q)} busy={busy} />
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-8 px-4 pb-10 pt-6 sm:px-6">
              {messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl bg-ink-800 px-4 py-2.5 text-[15px] leading-7 text-zinc-100">{m.content}</div>
                  </div>
                ) : (
                  <Answer
                    key={m.id}
                    m={m}
                    s={s}
                    lang={lang}
                    streaming={m.id === streamingId}
                    openRef={openRef}
                    setOpenRef={setOpenRef}
                    onCite={(n) => cite(m.id, n)}
                    canRetry={!busy && m.id === lastAssistant?.id}
                    onRetry={regenerate}
                    loginHref={account === "out" ? loginHref : null}
                  />
                ),
              )}
            </div>
          )}
        </div>

        {messages.length > 0 && (
          <div className="relative shrink-0 px-3 pb-3 pt-1 sm:px-6">
            {!atBottom && (
              <button
                type="button"
                onClick={toBottom}
                aria-label={s.toBottom}
                className="absolute -top-12 left-1/2 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full border border-ink-700 bg-white text-zinc-400 shadow-md hover:text-zinc-100"
              >
                <IconArrowDown size={16} />
              </button>
            )}
            <div className="mx-auto w-full max-w-3xl">
              {composer}
              <p className="mt-2 text-center text-xs text-zinc-500">{s.disclaimer}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Sidebar(props: {
  s: S;
  lang: Lang;
  convs: Conv[];
  activeId: string | null;
  confirmId: string | null;
  onNew: () => void;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onCollapse: () => void;
  onClose: () => void;
}) {
  const { s, lang, convs, activeId, confirmId } = props;
  return (
    <>
      <div className="flex h-12 shrink-0 items-center gap-2 pl-3 pr-2">
        <Link
          href={lp(lang, "/")}
          aria-label="Radeon Arena"
          title={s.home}
          className="flex min-w-0 items-center gap-2 rounded-lg py-1 pl-0.5 pr-2 hover:bg-ink-800"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-ink-900 ring-1 ring-ink-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE}/icon.svg`} alt="" width={20} height={20} />
          </span>
          <span className="truncate font-semibold tracking-tight text-zinc-50">
            Radeon<span className="text-radeon-500">Arena</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={props.onCollapse}
          aria-label={s.hideSidebar}
          title={s.hideSidebar}
          className="ml-auto hidden h-9 w-9 shrink-0 place-items-center rounded-lg text-zinc-400 hover:bg-ink-800 hover:text-zinc-100 md:grid"
        >
          <IconPanel />
        </button>
        <button
          type="button"
          onClick={props.onClose}
          aria-label={s.close}
          className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-lg text-zinc-400 hover:bg-ink-800 hover:text-zinc-100 md:hidden"
        >
          <IconClose />
        </button>
      </div>
      <div className="px-3 pb-3 pt-1">
        <button
          type="button"
          onClick={props.onNew}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-ink-600 bg-white text-sm font-medium text-zinc-200 transition-colors hover:border-radeon-300 hover:text-zinc-50"
        >
          <IconPlus size={16} />
          {s.newChat}
        </button>
      </div>
      <nav aria-label={s.recent} className="thin-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        <h2 className="px-2 pb-1.5 pt-1 text-xs font-medium text-zinc-500">{s.recent}</h2>
        {convs.length === 0 ? (
          <p className="px-2 py-1 text-sm leading-6 text-zinc-500">{s.noHistory}</p>
        ) : (
          <ul className="space-y-0.5">
            {convs.map((c) => {
              const current = c.id === activeId;
              const confirming = confirmId === c.id;
              return (
                <li key={c.id}>
                  <div
                    className={`group/item relative flex items-center rounded-lg ${
                      current
                        ? "bg-white shadow-sm ring-1 ring-ink-700 before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-radeon-500"
                        : "hover:bg-ink-800"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => props.onSelect(c.id)}
                      aria-current={current ? "page" : undefined}
                      className="min-w-0 flex-1 px-3 py-2 text-left"
                    >
                      <span className={`block truncate text-sm ${current ? "font-medium text-zinc-50" : "text-zinc-200"}`}>{c.title}</span>
                      <span className="block text-[11px] text-zinc-500">{relTime(c.updatedAt, lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => props.onRemove(c.id)}
                      aria-label={confirming ? s.confirmDelete : s.delete}
                      title={s.delete}
                      className={`mr-1 h-8 shrink-0 place-items-center rounded-md text-xs ${
                        confirming
                          ? "grid bg-radeon-500 px-2 font-medium text-white"
                          : "grid w-8 text-zinc-500 opacity-100 hover:bg-ink-700 hover:text-radeon-600 focus:opacity-100 md:opacity-0 md:group-hover/item:opacity-100"
                      }`}
                    >
                      {confirming ? s.confirmDelete : <IconTrash size={16} />}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
      <div className="border-t border-ink-700 px-4 py-3 text-xs leading-5 text-zinc-500">
        <p className="font-medium text-zinc-300">{MODEL}</p>
        <p>{s.modelNote}</p>
        <p className="mt-1">{s.localNote}</p>
      </div>
    </>
  );
}

function Composer(props: {
  s: S;
  input: string;
  setInput: (v: string) => void;
  busy: boolean;
  onSubmit: (e: FormEvent) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onStop: () => void;
  inputRef: RefObject<HTMLTextAreaElement>;
  big: boolean;
}) {
  const { s, input, busy, big } = props;
  const tooLong = input.trim().length > MAX_QUESTION;
  return (
    <form
      onSubmit={props.onSubmit}
      className="relative rounded-[22px] border border-ink-700 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)] transition-[border-color,box-shadow] focus-within:border-zinc-500 focus-within:shadow-[0_1px_3px_rgba(16,24,40,0.06),0_0_0_4px_rgba(16,24,40,0.05)]"
    >
      <label htmlFor="hb-input" className="sr-only">
        {s.placeholder}
      </label>
      <textarea
        id="hb-input"
        ref={props.inputRef}
        rows={big ? 2 : 1}
        value={input}
        onChange={(e) => props.setInput(e.target.value)}
        onKeyDown={props.onKeyDown}
        placeholder={s.placeholder}
        className="block max-h-[200px] w-full resize-none bg-transparent px-4 pb-12 pt-3.5 text-[15px] leading-6 text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
      />
      <div className="absolute bottom-2 left-4 right-2 flex items-center justify-between gap-2">
        <span className={`truncate text-xs ${tooLong ? "text-radeon-600" : "hidden text-zinc-500 sm:inline"}`}>{tooLong ? s.tooLong : s.enterHint}</span>
        {busy ? (
          <button
            type="button"
            onClick={props.onStop}
            aria-label={s.stop}
            title={s.stop}
            className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-zinc-100 text-white transition-colors hover:bg-zinc-300"
          >
            <IconStop size={16} />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim() || tooLong}
            aria-label={s.send}
            title={s.send}
            className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-radeon-500 text-white transition-colors hover:bg-radeon-600 disabled:cursor-not-allowed disabled:bg-ink-700"
          >
            <IconArrowUp size={18} />
          </button>
        )}
      </div>
    </form>
  );
}

// Where the question box is for a signed-in visitor.
function SignInBox({ s, href }: { s: S; href: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[22px] border border-ink-700 bg-white px-4 py-3.5 shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
      <p className="min-w-0 flex-1 basis-56 text-[15px] leading-6 text-zinc-100">
        {s.signInToAsk}
        <span className="block text-sm text-zinc-500">{s.signInHow}</span>
      </p>
      <a href={href} className="btn-primary min-h-[40px] shrink-0 px-5">
        {s.signIn}
      </a>
    </div>
  );
}

function Welcome(props: {
  s: S;
  lang: Lang;
  composer: JSX.Element;
  topic: string | null;
  setTopic: (k: string | null) => void;
  onAsk: (q: string) => void;
  busy: boolean;
}) {
  const { s, lang, topic } = props;
  const list = topics(lang);
  const current = list.find((t) => t.key === topic);
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mb-7 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${BASE}/icon.svg`} alt="" width={44} height={44} className="mx-auto mb-4 h-11 w-11 rounded-xl shadow-sm" />
        <h2 className="text-[26px] font-semibold tracking-tight text-zinc-50 sm:text-[30px]">{s.welcome}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-balance text-[15px] leading-7 text-zinc-400">{s.welcomeSub}</p>
      </div>
      {props.composer}
      <div className="mt-5">
        <p className="mb-2.5 text-center text-xs text-zinc-500">{s.tryTopic}</p>
        <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={s.tryTopic}>
          {list.map((t) => {
            const on = t.key === topic;
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => props.setTopic(on ? null : t.key)}
                aria-expanded={on}
                aria-controls="hb-topic"
                className={`inline-flex min-w-0 items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm transition-colors ${
                  on ? "border-radeon-300 bg-radeon-50 text-radeon-700" : "border-ink-700 bg-white text-zinc-300 hover:border-ink-600 hover:text-zinc-100"
                }`}
              >
                <span className={`shrink-0 ${on ? "text-radeon-600" : "text-radeon-500"}`}>
                  <Icon size={16} />
                </span>
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
        {current && (
          <ul id="hb-topic" className="hb-reveal mx-auto mt-3 max-w-2xl overflow-hidden rounded-2xl border border-ink-700 bg-white">
            {current.questions.map((q) => (
              <li key={q} className="border-t border-ink-800 first:border-t-0">
                <button
                  type="button"
                  disabled={props.busy}
                  onClick={() => props.onAsk(q)}
                  className="group/q flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] text-zinc-200 transition-colors hover:bg-ink-850"
                >
                  <span className="min-w-0 flex-1">{q}</span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors group-hover/q:bg-radeon-500 group-hover/q:text-white">
                    <IconArrowUp size={15} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Answer(props: {
  m: Msg;
  s: S;
  lang: Lang;
  streaming: boolean;
  openRef: string | null;
  setOpenRef: (k: string | null) => void;
  onCite: (n: number) => void;
  canRetry: boolean;
  onRetry: () => void;
  // Set while the visitor is signed out: an answer refused for that offers to sign in, not to try again.
  loginHref: string | null;
}) {
  const { m, s, lang, streaming } = props;
  const refs = m.refs ?? [];
  const { text, cited } = useMemo(() => prepareAnswer(m.content, refs.length), [m.content, refs.length]);
  const [copied, setCopied] = useState(false);
  const waiting = !m.content && (m.stage === "retrieving" || m.stage === "answering");
  const finished = m.stage === "done" || m.stage === "stopped";
  return (
    <article aria-busy={streaming} className="group/answer">
      <header className="mb-2.5 flex items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" width={26} height={26} className="h-[26px] w-[26px] rounded-lg" />
        {/* Who is speaking is the assistant; the model's name is in the side bar and under "About". */}
        <span className="text-sm font-semibold text-zinc-100">{s.title}</span>
        <time className="text-xs text-zinc-500" dateTime={new Date(m.at).toISOString()}>
          {clock(m.at, lang)}
        </time>
      </header>

      {waiting && (
        <p className="flex items-center gap-2.5 text-sm text-zinc-500" role="status">
          <span className="hb-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {m.stage === "answering" ? s.answering : s.searching}
        </p>
      )}

      {m.content && <Markdown text={text} lang={lang} onCite={props.onCite} streaming={streaming} />}

      {m.stage === "error" && (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-radeon-200 bg-radeon-50 px-3.5 py-2.5 text-sm text-radeon-800">
          <span className="min-w-0 flex-1">{errorText(s, m.error)}</span>
          {m.error === "login_required" && props.loginHref ? (
            <a href={props.loginHref} className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 font-medium text-radeon-700 ring-1 ring-radeon-200 hover:bg-radeon-100">
              {s.signIn}
            </a>
          ) : (
            props.canRetry && (
              <button type="button" onClick={props.onRetry} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-medium text-radeon-700 ring-1 ring-radeon-200 hover:bg-radeon-100">
                <IconRetry size={15} />
                {s.retry}
              </button>
            )
          )}
        </div>
      )}
      {m.stage === "stopped" && <p className="mt-2 text-xs text-zinc-500">{s.stopped}</p>}

      {/* Every question is looked up, a greeting too, and the lookup always finds something. The panel is
          for what the answer rests on, so it is shown only once the answer cites a source. */}
      {cited.length > 0 && (
        <Sources msgId={m.id} refs={refs} cited={cited} s={s} openRef={props.openRef} setOpenRef={props.setOpenRef} />
      )}

      {finished && m.content && (
        <div className="mt-2 flex items-center gap-1 text-zinc-500">
          <button
            type="button"
            onClick={() =>
              navigator.clipboard?.writeText(prepareAnswer(m.content, 0).text).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              })
            }
            aria-label={copied ? s.copied : s.copy}
            title={copied ? s.copied : s.copy}
            className="grid h-8 w-8 place-items-center rounded-lg hover:bg-ink-800 hover:text-zinc-100"
          >
            {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
          </button>
          {props.canRetry && (
            <button
              type="button"
              onClick={props.onRetry}
              aria-label={s.retry}
              title={s.retry}
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-ink-800 hover:text-zinc-100"
            >
              <IconRetry size={16} />
            </button>
          )}
        </div>
      )}
    </article>
  );
}

function Sources(props: { msgId: string; refs: Ref[]; cited: number[]; s: S; openRef: string | null; setOpenRef: (k: string | null) => void }) {
  const { msgId, refs, cited, s } = props;
  return (
    <section className="mt-4 overflow-hidden rounded-2xl border border-ink-700 bg-ink-850" aria-label={s.sources}>
      <div className="flex items-baseline justify-between gap-3 px-4 pb-1.5 pt-2.5">
        <h3 className="text-[13px] font-semibold text-zinc-200">{s.sources}</h3>
        <span className="text-xs text-zinc-500">{s.sourcesCount(cited.length, refs.length)}</span>
      </div>
      <ol>
        {refs.map((r) => {
          const key = `${msgId}:${r.n}`;
          const open = props.openRef === key;
          const isCited = cited.includes(r.n);
          const KindIcon = r.kind === "faq" ? IconBook : IconPage;
          return (
            <li key={r.n} id={`ref-${msgId}-${r.n}`} className="border-t border-ink-700/70 first:border-t-0">
              <div className="flex items-start">
                <button
                  type="button"
                  onClick={() => props.setOpenRef(open ? null : key)}
                  aria-expanded={open}
                  aria-label={`${r.n}. ${r.title}. ${s.showExcerpt}`}
                  className="flex min-w-0 flex-1 items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-ink-800/70"
                >
                  <span
                    className={`mt-0.5 grid h-5 min-w-[20px] shrink-0 place-items-center rounded-full px-1 text-[11px] font-semibold ${
                      isCited ? "bg-radeon-500 text-white" : "bg-ink-700 text-zinc-400"
                    }`}
                  >
                    {r.n}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm ${isCited ? "text-zinc-100" : "text-zinc-300"}`}>{r.title}</span>
                    <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-zinc-500">
                      <KindIcon size={13} />
                      <span className="shrink-0">{r.kind === "faq" ? s.faq : s.doc}</span>
                      <span className="truncate text-zinc-500/90">{r.kind === "faq" ? shortLabel(r) : r.label || hostOf(r.url)}</span>
                    </span>
                  </span>
                  <span className={`mt-1 shrink-0 text-zinc-500 transition-transform ${open ? "rotate-180" : ""}`}>
                    <IconChevron size={16} />
                  </span>
                </button>
                {r.url && (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.openSource}: ${hostOf(r.url)}`}
                    title={r.url}
                    className="mr-2 mt-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-500 hover:bg-ink-800 hover:text-radeon-600"
                  >
                    <IconExternal size={15} />
                  </a>
                )}
              </div>
              {open && (
                <div className="px-4 pb-3 pl-12">
                  <div className="hb-excerpt thin-scroll">{r.text}</div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

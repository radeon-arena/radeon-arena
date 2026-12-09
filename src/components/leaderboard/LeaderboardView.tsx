"use client";

import { useEffect, useMemo, useState } from "react";
import type { LeaderboardSnapshot, SnapshotEntry } from "@/lib/types";
import { fmtTps, fmtMs } from "@/lib/format";
import { hwMatches, hwLabel } from "@/lib/hardware";
import { loadGithubData } from "@/lib/githubData";
import { BenchmarkModal } from "./BenchmarkModal";
import { VerificationBadge } from "./VerificationBadge";
import { ModelNavigator, withNav } from "./ModelNavigator";
import { useLang } from "@/components/LangProvider";

// ── Test-name parsing ────────────────────────────────────────────────────────
// Raw names look like "tg128 (c1)", "pp2048 @ d4096 (c5)", "tg128 (c1) in4096".
//   base        = tg128 / pp512        (test family + size)
//   inVar       = @ d4096 / in4096     (optional context/input-length variant)
//   conc        = 1 / 2 / 4 / 16 ...   (concurrency, the (cN) part)
//   typeLabel   = base [· inVar]       (what the "Test Type" dropdown shows)
type ParsedTest = {
  raw: string;
  base: string;
  inVar: string;
  conc: number;
  typeLabel: string;
  family: "tg" | "pp" | "other";
};

function parseTest(raw: string): ParsedTest {
  const concMatch = raw.match(/\(c(\d+)\)/);
  const conc = concMatch ? parseInt(concMatch[1], 10) : 1;
  const depthMatch = raw.match(/@\s*d(\d+)/);
  const inMatch = raw.match(/\b(in\d+)\b/);
  const inVar = depthMatch ? `d${depthMatch[1]}` : inMatch ? inMatch[1] : "";
  const base = raw
    .replace(/\s*\(c\d+\)/, "")
    .replace(/\s*@\s*d\d+/, "")
    .replace(/\s*\bin\d+\b/, "")
    .trim();
  const typeLabel = inVar ? `${base} @ ${inVar}` : base;
  const family = base.startsWith("tg") ? "tg" : base.startsWith("pp") ? "pp" : "other";
  return { raw, base, inVar, conc, typeLabel, family };
}

// halo-arena-chat512-v1: real prompts, up to 512 output tokens (speculative decoding off / on).
const REAL_PROMPT_TYPE = "tg512";

function testTypeLabel(t: string, zh: boolean): string {
  if (t === REAL_PROMPT_TYPE) return zh ? "tg512 · 真实提示（投机解码对比）" : "tg512 · real prompts (speculative decoding)";
  return t;
}

function typeOrder(a: ParsedTest, b: ParsedTest): number {
  const fam = (f: ParsedTest["family"]) => (f === "tg" ? 0 : f === "pp" ? 1 : 2);
  if (fam(a.family) !== fam(b.family)) return fam(a.family) - fam(b.family);
  if (!!a.inVar !== !!b.inVar) return a.inVar ? 1 : -1;
  const ai = parseInt(a.inVar.replace(/^(in|d)/, "") || "0", 10);
  const bi = parseInt(b.inVar.replace(/^(in|d)/, "") || "0", 10);
  return ai - bi;
}

function runtimePill(rt: string): string {
  const r = rt.toLowerCase();
  if (r.includes("vllm")) return "border-emerald-300 bg-emerald-50 text-emerald-700";
  if (r.includes("llama")) return "border-sky-300 bg-sky-50 text-sky-700";
  if (r.includes("sglang")) return "border-violet-300 bg-violet-50 text-violet-700";
  if (r.includes("mlc")) return "border-amber-300 bg-amber-50 text-amber-700";
  if (r.includes("strata")) return "border-rose-300 bg-rose-50 text-rose-700";
  if (r.includes("radiance")) return "border-orange-300 bg-orange-50 text-orange-700";
  return "border-ink-600 bg-ink-800 text-zinc-300";
}

function timeAgo(iso: string | undefined, zh: boolean): string {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (zh) {
    if (s < 60) return `${s} 秒前`;
    if (s < 3600) return `${Math.floor(s / 60)} 分钟前`;
    if (s < 86400) return `${Math.floor(s / 3600)} 小时前`;
    return `${Math.floor(s / 86400)} 天前`;
  }
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} minute${m > 1 ? "s" : ""} ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}

function fmtDateTime(iso: string | undefined, zh: boolean): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(zh ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const MEDALS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };
const PAGE_SIZE = 10;

// From xl up the table keeps runtime and quantization on one line. A label longer than this carries a
// note ("ROCm/HIP (Radiance engine)", "IQ8R + DFLASH2 (7 TOKENS, ADAPTIVE)") and may wrap, so that a
// page of such rows still fits the card.
const ONE_LINE_CHARS = 22;
const wrapIfLong = (label: string) => (label.length > ONE_LINE_CHARS ? "xl:whitespace-normal" : "");

function paginationRange(page: number, totalPages: number): number[] {
  const maxButtons = 10;
  if (totalPages <= maxButtons) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const half = Math.floor(maxButtons / 2);
  let start = Math.max(1, page - half);
  let end = start + maxButtons - 1;
  if (end > totalPages) {
    end = totalPages;
    start = end - maxButtons + 1;
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export function LeaderboardView({ hw }: { hw: string }) {
  const zh = useLang() === "zh";
  const gpus = (n: number) => (zh ? `${n} 卡` : n === 1 ? "1 GPU" : `${n} GPUs`);
  const [snap, setSnap] = useState<LeaderboardSnapshot | null>(null);
  const [error, setError] = useState(false);

  const [testType, setTestType] = useState<string>("");
  const [conc, setConc] = useState<number>(1);
  const [search, setSearch] = useState("");
  const [runtimeFilter, setRuntimeFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [modelFilter, setModelFilter] = useState("all");
  const [clusterFilter, setClusterFilter] = useState<string>("all");
  const [quantFilter, setQuantFilter] = useState("all");
  const [sortKey, setSortKey] = useState<"rank" | "tps">("rank");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [openId, setOpenId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadGithubData()
      .then((d) => setSnap(d.snapshot))
      .catch(() => setError(true));
  }, []);

  const parsed = useMemo(() => (snap ? snap.availableTests.map(parseTest) : []), [snap]);

  const testTypes = useMemo(() => {
    const byLabel = new Map<string, ParsedTest>();
    for (const p of parsed) if (!byLabel.has(p.typeLabel)) byLabel.set(p.typeLabel, p);
    return [...byLabel.values()].sort(typeOrder).map((p) => p.typeLabel);
  }, [parsed]);

  const concsForType = useMemo(
    () =>
      [...new Set(parsed.filter((p) => p.typeLabel === testType).map((p) => p.conc))].sort(
        (a, b) => a - b,
      ),
    [parsed, testType],
  );

  // Default the selection once data lands.
  useEffect(() => {
    if (!testTypes.length) return;
    if (!testTypes.includes(testType)) {
      const preferred = testTypes.includes("tg128")
        ? "tg128"
        : testTypes.find((t) => t.startsWith("tg") && !t.includes("·")) ?? testTypes[0];
      setTestType(preferred);
    }
  }, [testTypes, testType]);

  useEffect(() => {
    if (concsForType.length && !concsForType.includes(conc)) setConc(concsForType[0]);
  }, [concsForType, conc]);

  const rawName = useMemo(
    () => parsed.find((p) => p.typeLabel === testType && p.conc === conc)?.raw ?? "",
    [parsed, testType, conc],
  );

  const family = useMemo(
    () => parsed.find((p) => p.typeLabel === testType)?.family ?? "tg",
    [parsed, testType],
  );

  // Rank within the selected card: the snapshot ranks all devices together.
  const list: SnapshotEntry[] = useMemo(() => {
    const all = snap && rawName ? snap.entriesByTest[rawName] ?? [] : [];
    return all
      .filter((e) => hwMatches(hw, e.gpu))
      .sort((a, b) => (b.tokensPerSec ?? 0) - (a.tokensPerSec ?? 0))
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }, [snap, rawName, hw]);

  const navList = useMemo(() => withNav(list), [list]);

  // The device is in the path; brand, model and framework live in the query string so a
  // filtered view can be shared by copying the address bar.
  const [urlRead, setUrlRead] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setBrandFilter(q.get("brand") || "all");
    setModelFilter(q.get("model") || "all");
    setRuntimeFilter(q.get("framework") || "all");
    setUrlRead(true);
  }, [hw]);

  useEffect(() => {
    if (!urlRead) return;
    const q = new URLSearchParams(window.location.search);
    const put = (k: string, v: string) => (v === "all" ? q.delete(k) : q.set(k, v));
    put("brand", brandFilter);
    put("model", modelFilter);
    put("framework", runtimeFilter);
    const qs = q.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [urlRead, brandFilter, modelFilter, runtimeFilter]);

  // A shared link may name something this device or test does not have: fall back to all.
  useEffect(() => {
    if (!urlRead || !navList.length) return;
    if (brandFilter !== "all" && !navList.some((e) => e.brandId === brandFilter)) setBrandFilter("all");
    if (modelFilter !== "all" && !navList.some((e) => e.modelKey === modelFilter)) setModelFilter("all");
    if (runtimeFilter !== "all" && !navList.some((e) => e.runtime === runtimeFilter)) setRuntimeFilter("all");
  }, [urlRead, navList, brandFilter, modelFilter, runtimeFilter]);

  const runtimeOptions = useMemo(() => [...new Set(list.map((e) => e.runtime))].sort(), [list]);
  const clusterOptions = useMemo(
    () => [...new Set(list.map((e) => e.clusterSize))].sort((a, b) => a - b),
    [list],
  );
  const quantOptions = useMemo(() => [...new Set(list.map((e) => e.quantization))].sort(), [list]);

  const rows = useMemo(() => {
    let r = navList;
    if (brandFilter !== "all") r = r.filter((e) => e.brandId === brandFilter);
    if (modelFilter !== "all") r = r.filter((e) => e.modelKey === modelFilter);
    const q = search.trim().toLowerCase();
    if (q) r = r.filter((e) => `${e.modelLabel} ${e.modelName} ${e.modelFullPath}`.toLowerCase().includes(q));
    if (runtimeFilter !== "all") r = r.filter((e) => e.runtime === runtimeFilter);
    if (clusterFilter !== "all") r = r.filter((e) => String(e.clusterSize) === clusterFilter);
    if (quantFilter !== "all") r = r.filter((e) => e.quantization === quantFilter);
    const sorted = [...r].sort((a, b) => {
      const v = sortKey === "rank" ? a.rank - b.rank : (b.tokensPerSec ?? 0) - (a.tokensPerSec ?? 0);
      return sortDir === "asc" ? v : -v;
    });
    return sorted;
  }, [navList, brandFilter, modelFilter, search, runtimeFilter, clusterFilter, quantFilter, sortKey, sortDir]);

  useEffect(() => {
    setPage(1);
  }, [rawName, hw, brandFilter, modelFilter, search, runtimeFilter, clusterFilter, quantFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return rows.slice(start, start + PAGE_SIZE);
  }, [rows, page]);

  const showingStart = rows.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const showingEnd = rows.length ? Math.min(page * PAGE_SIZE, rows.length) : 0;
  const pageNumbers = paginationRange(page, totalPages);

  if (error) return <p className="py-12 text-center text-zinc-500">{zh ? "榜单数据加载失败。" : "Failed to load leaderboard snapshot."}</p>;
  if (!snap) return <p className="py-12 text-center text-zinc-500">{zh ? "正在加载榜单数据…" : "Loading leaderboard snapshot…"}</p>;

  return (
    <div className="space-y-4">
      {/* Brand → model → framework navigator */}
      <ModelNavigator
        zh={zh}
        entries={navList}
        brand={brandFilter}
        model={modelFilter}
        runtime={runtimeFilter}
        onBrand={setBrandFilter}
        onModel={setModelFilter}
        onRuntime={setRuntimeFilter}
      />

      {/* Test Type + Concurrency */}
      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-500">{zh ? "测试类型" : "Test Type"}</label>
            <select
              value={testType}
              onChange={(e) => setTestType(e.target.value)}
              className="w-full rounded-lg border border-ink-600 bg-ink-950 px-3 py-2.5 text-sm text-zinc-100"
            >
              {testTypes.map((t) => (
                <option key={t} value={t}>
                  {testTypeLabel(t, zh)}
                </option>
              ))}
            </select>
            {testType === REAL_PROMPT_TYPE && (
              <p className="mt-2 text-xs text-zinc-500">
                {zh
                  ? "四个真实任务（写代码、写文章、讲原理、写 SQL），chat 接口、关思考、贪心，每次最多 512 个输出 token，用来比较投机解码开关（量化后带 “+ MTP / DSpark / DFlash” 的是开投机）。与 tg128 口径不同，数字不能直接比。接受率 = 被目标模型接受的草稿 token ÷ 草稿 token 总数（llama.cpp 服务端统计），只有开投机的行有值；草稿长度不同时接受率不能横向比。"
                  : "Four real tasks (code, essay, explanation, SQL) through the chat API, thinking off, greedy, up to 512 output tokens each, for comparing speculative decoding off and on (a quantization ending in “+ MTP / DSpark / DFlash” has drafting on). Not comparable with tg128. Acceptance = draft tokens accepted by the target model / draft tokens proposed (llama.cpp server counters), only on rows with drafting on; not comparable across different draft lengths."}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-500">{zh ? "并发数" : "Concurrency"}</label>
            <select
              value={conc}
              onChange={(e) => setConc(Number(e.target.value))}
              className="w-full rounded-lg border border-ink-600 bg-ink-950 px-3 py-2.5 text-sm text-zinc-100 sm:w-28"
            >
              {concsForType.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-3 text-xs text-zinc-500">{zh ? `共 ${rows.length} 条结果` : `Showing ${rows.length} results`}</p>
      </div>

      {/* Status bar */}
      <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 text-xs text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" strokeLinecap="round" />
          </svg>
          {zh ? "数据生成于：" : "Data generated: "}<span className="font-medium text-zinc-200">{timeAgo(snap.generatedAt, zh)}</span>
          <span className="text-zinc-600">({fmtDateTime(snap.generatedAt, zh)})</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M8 9h8M8 13h6" strokeLinecap="round" />
          </svg>
          {zh ? "显示：" : "Showing: "}<span className="font-medium text-radeon-300">{rows.length}</span>{zh ? ` / ${list.length} 条结果` : ` of ${list.length} benchmarks`}
        </span>
      </div>

      {/* Search + filters */}
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <div className="relative min-w-[180px] flex-1">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3-3" strokeLinecap="round" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={zh ? "搜索模型…" : "Search models…"}
            className="w-full rounded-lg border border-ink-600 bg-ink-950 py-2 pl-9 pr-3 text-sm text-zinc-200 placeholder:text-zinc-600"
          />
        </div>
        <select value={runtimeFilter} onChange={(e) => setRuntimeFilter(e.target.value)} className="rounded-lg border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-zinc-200">
          <option value="all">{zh ? "全部引擎" : "All Runtimes"}</option>
          {runtimeOptions.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <select value={clusterFilter} onChange={(e) => setClusterFilter(e.target.value)} className="rounded-lg border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-zinc-200">
          <option value="all">{zh ? "全部卡数" : "All GPU Counts"}</option>
          {clusterOptions.map((c) => (
            <option key={c} value={String(c)}>{gpus(c)}</option>
          ))}
        </select>
        <select value={quantFilter} onChange={(e) => setQuantFilter(e.target.value)} className="rounded-lg border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-zinc-200">
          <option value="all">{zh ? "全部量化格式" : "All Quantizations"}</option>
          {quantOptions.map((qz) => (
            <option key={qz} value={qz}>{qz}</option>
          ))}
        </select>
        <select value={sortKey} onChange={(e) => setSortKey(e.target.value as "rank" | "tps")} className="rounded-lg border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-zinc-200">
          <option value="rank">{zh ? "排名" : "Rank"}</option>
          <option value="tps">{zh ? "tok/s" : "Tokens/sec"}</option>
        </select>
        <button
          type="button"
          onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
          aria-label={zh ? "切换排序方向" : "Toggle sort direction"}
          className="rounded-lg border border-ink-600 bg-ink-850 px-2.5 py-2 text-sm text-zinc-300 hover:bg-ink-800"
        >
          {sortDir === "asc" ? "↑" : "↓"}
        </button>
      </div>

      {/* Table */}
      <div className="card thin-scroll overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          {/* Labels and short values never break. From xl up the table is at full width, and only the model name and long runtime / quantization labels wrap. */}
          <thead className="whitespace-nowrap border-b border-ink-700 text-left text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-3">{zh ? "排名" : "Rank"}</th>
              <th className="px-4 py-3">{zh ? "模型" : "Model"}</th>
              <th className="px-4 py-3">{zh ? "引擎" : "Runtime"}</th>
              <th className="px-4 py-3">{zh ? "量化" : "Quant."}</th>
              <th className="px-4 py-3">{zh ? "卡数" : "GPUs"}</th>
              <th className="px-4 py-3 text-right">{zh ? "tok/s" : "Tokens/sec"}</th>
              {testType === REAL_PROMPT_TYPE && (
                <th className="px-4 py-3 text-right">{zh ? "接受率" : "Acceptance"}</th>
              )}
              <th className="px-4 py-3">{family === "pp" ? (zh ? "首 token 时延" : "TTFT") : (zh ? "类型" : "Type")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-800 xl:whitespace-nowrap">
            {pageRows.map((e) => (
              <tr key={`${e.benchmarkId}-${e.rank}`} className="hover:bg-ink-850/60">
                <td className="px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-zinc-300">
                    {MEDALS[e.rank] ? <span className="text-base">{MEDALS[e.rank]}</span> : null}
                    {e.rank}
                  </span>
                </td>
                <td className="whitespace-normal px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenId(e.benchmarkId)}
                      className="inline-flex items-center gap-1 text-left font-medium text-radeon-300 hover:text-radeon-200 hover:underline"
                    >
                      {/* The model only: quantization and runtime have their own columns. */}
                      {e.modelLabel}
                      <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0 opacity-60" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 5h10v10M19 5 5 19" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    {/* Every result is first-party unless marked otherwise, so only the other statuses get a badge. */}
                    {e.verificationStatus && e.verificationStatus !== "self" ? <VerificationBadge status={e.verificationStatus} /> : null}
                  </div>
                </td>
                <td className={`px-4 py-2.5 ${wrapIfLong(`${e.runtime} ${e.backend ?? ""}`)}`}>
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs ${runtimePill(e.runtime)}`}>
                    {e.runtime}
                  </span>
                  {e.backend ? <span className="ml-1 text-xs text-zinc-600">{e.backend}</span> : null}
                </td>
                <td className={`px-4 py-2.5 text-zinc-400 ${wrapIfLong(e.quantization)}`}>{e.quantization}</td>
                <td className="whitespace-nowrap px-4 py-2.5 text-zinc-400">{gpus(e.clusterSize)}</td>
                <td className="px-4 py-2.5 text-right font-mono font-semibold text-zinc-100">{fmtTps(e.tokensPerSec)}</td>
                {testType === REAL_PROMPT_TYPE && (
                  <td className="px-4 py-2.5 text-right font-mono text-zinc-300">
                    {typeof e.acceptanceRate === "number" ? `${(e.acceptanceRate * 100).toFixed(0)}%` : "—"}
                  </td>
                )}
                <td className="px-4 py-2.5">
                  {family === "pp" ? (
                    <span className="whitespace-nowrap font-mono text-zinc-400">{fmtMs(e.e2eTtft)}</span>
                  ) : (
                    <span className="inline-flex items-center whitespace-nowrap rounded-full border border-radeon-700/50 bg-radeon-900/30 px-2 py-0.5 text-xs text-radeon-300">
                      {zh ? "解码" : "Decode"}
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={testType === REAL_PROMPT_TYPE ? 8 : 7} className="px-4 py-10 text-center text-zinc-600">
                  {!list.length ? (
                    <>
                      {zh ? `${hwLabel(hw)} 还没有跑分。` : `No benchmarks yet for ${hwLabel(hw)}.`}
                      <span className="block text-xs text-zinc-700">{zh ? "测完后结果会显示在这里。" : "Results will appear here once this GPU is benchmarked."}</span>
                    </>
                  ) : (
                    zh ? "没有符合筛选条件的结果。" : "No entries match these filters."
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card flex flex-col gap-3 px-5 py-4 text-sm text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {zh ? "第 " : "Showing "}<span className="font-medium text-zinc-200">{showingStart}</span>{zh ? " 至 " : " to "}
          <span className="font-medium text-zinc-200">{showingEnd}</span>{zh ? " 条，共 " : " of "}
          <span className="font-medium text-zinc-200">{rows.length}</span>{zh ? " 条" : " entries"}
        </span>
        <div className="flex items-center gap-1 self-end sm:self-auto" aria-label={zh ? "榜单分页" : "Leaderboard pagination"}>
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            aria-label={zh ? "上一页" : "Previous page"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink-700 text-zinc-400 transition-colors hover:border-radeon-700 hover:text-radeon-300 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink-700 disabled:hover:text-zinc-400"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {pageNumbers.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              aria-current={p === page ? "page" : undefined}
              className={`h-8 min-w-8 rounded-md px-2 text-sm font-medium transition-colors ${
                p === page
                  ? "bg-radeon-500 text-ink-950"
                  : "text-zinc-400 hover:bg-ink-800 hover:text-zinc-100"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            aria-label={zh ? "下一页" : "Next page"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink-700 text-zinc-400 transition-colors hover:border-radeon-700 hover:text-radeon-300 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink-700 disabled:hover:text-zinc-400"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>

      <p className="text-xs text-zinc-600">
        {zh
          ? `共 ${snap.metadata.totalEntries.toLocaleString()} 条结果，${snap.metadata.testCount} 项测试`
          : `${snap.metadata.totalEntries.toLocaleString()} entries across ${snap.metadata.testCount} tests`}
        <span className="ml-1 text-zinc-500">{zh ? "· 数据：Radeon Arena 实测（仅 AMD RDNA）" : "· data: real RadeonArena benchmarks (AMD RDNA only)"}</span>
      </p>

      {openId && <BenchmarkModal id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}

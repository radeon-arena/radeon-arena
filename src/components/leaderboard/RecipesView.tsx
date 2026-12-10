"use client";

import Link from "next/link";
import { resolveCommand } from "@/lib/command";
import { useEffect, useMemo, useState } from "react";
import { HARDWARE, hwLabel } from "@/lib/hardware";
import { loadGithubData, recordNav, type Bundle } from "@/lib/githubData";
import { releasedAt } from "@/lib/modelBrand";
import { DeviceRow, ModelNavigator, tagNav } from "./ModelNavigator";
import { useNavUrl } from "./useNavUrl";
import { useLang } from "@/components/LangProvider";
import { lp } from "@/lib/i18n";

type BundleRecord = Bundle["records"][string][number];

const RADEONRUN = "https://github.com/radeon-arena/radeonrun";

function text(value: unknown, fallback = "-"): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function numberText(value: unknown): string {
  return typeof value === "number" && Number.isFinite(value) ? String(value) : "-";
}

function runtimeLabel(container: string): string {
  if (container === "llamacpp") return "llama.cpp";
  if (container === "vllm-main") return "vLLM main";
  if (container === "vllm") return "vLLM";
  return container || "Runtime";
}

function runtimeClass(container: string): string {
  if (container.includes("vllm")) return "border-emerald-400/40 bg-emerald-400/10 text-emerald-200";
  if (container.includes("llamacpp")) return "border-sky-400/40 bg-sky-400/10 text-sky-200";
  return "border-ink-600 bg-ink-800 text-zinc-300";
}

function modelName(recipe: Record<string, any>): string {
  const source = text(recipe.source, "");
  const model = text(recipe.model, "");
  return (source || model).split("/").filter(Boolean).pop() || text(recipe.name, "Recipe");
}

function modelAxis(record: BundleRecord, recipe: Record<string, any>, meta: Record<string, any>): Record<string, any> {
  return {
    name: text(record.model?.name, text(recipe.name, modelName(recipe))),
    path: text(record.model?.path, text(recipe.model, text(meta.model))),
    source: text(record.model?.source, text(recipe.source, "")),
    revision: text(record.model?.revision, ""),
    quantization: text(record.model?.quantization, text(recipe.metadata?.quantization, text(meta.quantization, "Unknown"))),
    description: text(record.model?.description, text(recipe.description, text(recipe.metadata?.description, ""))),
  };
}

function launchAxis(record: BundleRecord, recipe: Record<string, any>, meta: Record<string, any>): Record<string, any> {
  return {
    runtime: text(record.launch?.runtime, text(recipe.container, text(meta.runtime, text(meta.container, "unknown")))),
    container: text(record.launch?.container, text(recipe.container, text(meta.container, "unknown"))),
    image: text(record.launch?.image, imageRef(recipe, meta)),
    imageTag: text(record.launch?.image_tag, text(meta.image_tag, text(recipe.image_tag, ""))),
    imageCommit: text(record.launch?.image_commit, text(meta.image_commit, "")),
    imageId: text(record.launch?.image_id, text(meta.image_id, "")),
    imageRequested: text(record.launch?.image_requested, text(meta.image_requested, "")),
    imageResolved: text(record.launch?.image_resolved, text(meta.image_resolved, "")),
    imageDigest: text(record.launch?.image_digest, text(meta.image_digest, "")),
    command: resolveCommand(
      text(record.launch?.command, text(meta.command, text(recipe.command, ""))),
      { ...(recipe.defaults ?? {}), ...(record.launch?.defaults ?? {}) },
    ),
    defaults: (record.launch?.defaults ?? recipe.defaults ?? {}) as Record<string, any>,
    env: (record.launch?.env ?? recipe.env ?? {}) as Record<string, any>,
    mods: (record.launch?.mods ?? recipe.mods ?? []) as unknown[],
  };
}

function specHref(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  const path = value.split("#", 1)[0];
  return `${RADEONRUN}/blob/main/${path}`;
}

function benchmarkAxis(record: BundleRecord, data: Record<string, any>): Record<string, any> {
  const benchmark = record.benchmark ?? {};
  return {
    profile: text(benchmark.profile, text(data.profile, "profile")),
    profileFile: text(benchmark.profile_file, ""),
    framework: text(benchmark.framework, text(data.framework, "")),
    args: (benchmark.args ?? {}) as Record<string, any>,
    measurementCount: typeof benchmark.measurement_count === "number" ? benchmark.measurement_count : ((data.measurements ?? []) as unknown[]).length,
    failedPoints: benchmark.failed_points ?? data.failed_points,
    skippedPoints: benchmark.skipped_points ?? data.skipped_points,
    maxContext: benchmark.max_context ?? data.max_context,
    pointParams: (benchmark.point_params ?? []) as Record<string, any>[],
  };
}

function argsText(args: Record<string, any>): string {
  const parts = [
    ["depth", args.depth],
    ["pp", args.pp],
    ["tg", args.tg],
    ["concurrency", args.concurrency],
    ["runs", args.runs],
  ].filter(([, value]) => value !== undefined && value !== null);
  if (!parts.length) return "-";
  return parts.map(([key, value]) => `${key}=${Array.isArray(value) ? value.join("/") : value}`).join(" · ");
}

function bestMeasurement(record: BundleRecord): Record<string, any> | null {
  const measurements = ((record.data as any)?.measurements ?? []) as Record<string, any>[];
  let best: Record<string, any> | null = null;
  for (const measurement of measurements) {
    const value = measurement.decode_toks_per_s;
    if (typeof value !== "number") continue;
    if (!best || value > best.decode_toks_per_s) best = measurement;
  }
  return best;
}

/** Fastest single-request point (concurrency 1) of a record; 0 when it has none. */
function singleRequestSpeed(record: BundleRecord): number {
  const measurements = ((record.data as any)?.measurements ?? []) as Record<string, any>[];
  let best = 0;
  for (const m of measurements) {
    if (m.concurrency === 1 && typeof m.decode_toks_per_s === "number" && m.decode_toks_per_s > best) best = m.decode_toks_per_s;
  }
  return best;
}

// Sort orders of the recipe list. The choice is kept in ?sort= (the default is left out).
const SORTS = [
  { key: "overall", zh: "综合排序", en: "Overall" },
  { key: "single", zh: "单请求速度", en: "Single-request speed" },
  { key: "peak", zh: "最高吞吐", en: "Peak throughput" },
  { key: "released", zh: "模型发布时间", en: "Model release date" },
  { key: "updated", zh: "结果更新时间", en: "Result date" },
] as const;
type SortKey = (typeof SORTS)[number]["key"];
const DEFAULT_SORT: SortKey = "overall";
const SORT_HINT: Record<SortKey, [string, string]> = {
  overall: ["新发布的模型在前，同一模型里单请求快的在前", "Newest models first; within a model, fastest single request first"],
  single: ["按并发 1 的生成速度，从快到慢", "By generation speed at concurrency 1, fastest first"],
  peak: ["按“最佳测点”的总吞吐，从高到低", "By the total throughput of the best measured point, highest first"],
  released: ["按模型官方仓库的发布日期，从新到旧", "By the release date of the model's official repo, newest first"],
  updated: ["按结果文件的生成时间，从新到旧", "By when the result file was generated, newest first"],
};

function imageRef(recipe: Record<string, any>, meta: Record<string, any>): string {
  if (typeof meta.image === "string" && meta.image) return meta.image;
  const container = text(recipe.container, text(meta.container, ""));
  const tag = text(meta.image_tag, text(recipe.image_tag, "latest"));
  const imageName = container === "llamacpp" ? "halo-llamacpp" : container === "vllm-main" ? "halo-vllm-main" : container === "vllm" ? "halo-vllm" : container;
  return imageName.startsWith("ghcr.io/") ? imageName : `ghcr.io/radeon-arena/${imageName}:${tag}`;
}

export function RecipesView({ hw }: { hw: string }) {
  const lang = useLang();
  const zh = lang === "zh";
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [runtime, setRuntime] = useState("all");
  const [quant, setQuant] = useState("all");
  const [brand, setBrand] = useState("all");
  const [modelFilter, setModelFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>(DEFAULT_SORT);

  // The sort order is part of the shareable address, like the navigator selection.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("sort");
    if (SORTS.some((o) => o.key === v)) setSort(v as SortKey);
  }, []);
  const chooseSort = (v: SortKey) => {
    setSort(v);
    const url = new URL(window.location.href);
    if (v === DEFAULT_SORT) url.searchParams.delete("sort");
    else url.searchParams.set("sort", v);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  };

  useEffect(() => {
    loadGithubData()
      .then((data) => setBundle(data.bundle))
      .catch(() => setError(true));
  }, []);

  // Same brand / model / framework grouping as the leaderboard.
  const records = useMemo(
    () => tagNav((bundle?.records?.[hw] ?? []) as BundleRecord[], (r) => recordNav(r)).map((r) => ({ ...r, runtime: recordNav(r).engine })),
    [bundle, hw],
  );

  // Device row of the navigator: recipe count on each device.
  const devices = useMemo(
    () =>
      HARDWARE.filter((h) => !h.disabled).map((h) => ({
        key: h.key,
        label: h.short,
        title: h.label,
        n: bundle ? (bundle.records?.[h.key] ?? []).length : undefined,
        href: lp(lang, `/${h.key}/recipes/`),
        active: h.key === hw,
      })),
    [bundle, hw, lang],
  );

  // Device is in the path; brand, model and framework go in the query string (shareable link).
  useNavUrl(hw, records, { brand, model: modelFilter, runtime }, { brand: setBrand, model: setModelFilter, runtime: setRuntime });

  const facets = useMemo(() => {
    const quants = new Set<string>();
    for (const record of records) {
      const recipe = (record.recipe ?? {}) as Record<string, any>;
      const meta = ((record.data as any)?.meta ?? {}) as Record<string, any>;
      quants.add(text(modelAxis(record, recipe, meta).quantization, "Unknown"));
    }
    return { runtimes: [...new Set(records.map((r) => r.runtime))].sort(), quants: [...quants].sort() };
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((record) => {
      const recipe = (record.recipe ?? {}) as Record<string, any>;
      const meta = ((record.data as any)?.meta ?? {}) as Record<string, any>;
      const model = modelAxis(record, recipe, meta);
      const launch = launchAxis(record, recipe, meta);
      const benchmark = benchmarkAxis(record, ((record.data as any) ?? {}) as Record<string, any>);
      const quantization = text(model.quantization, "Unknown");
      const haystack = [record.recipe_file, recipe.name, model.name, model.description, model.path, model.source, launch.command, launch.image, benchmark.profile, benchmark.profileFile]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        (brand === "all" || record.brandId === brand) &&
        (modelFilter === "all" || record.modelKey === modelFilter) &&
        (runtime === "all" || record.runtime === runtime) &&
        (quant === "all" || quantization === quant) &&
        (!q || haystack.includes(q))
      );
    });
  }, [records, query, brand, modelFilter, runtime, quant]);

  const sorted = useMemo(() => {
    const rows = filtered.map((record) => ({
      record,
      single: singleRequestSpeed(record),
      peak: (bestMeasurement(record)?.decode_toks_per_s as number | undefined) ?? 0,
      released: releasedAt(record.modelLabel), // "" when the model is not registered: sorts last
      updated: text((record.data as any)?.generated_at, ""),
      label: record.modelLabel,
    }));
    const byName = (a: (typeof rows)[number], b: (typeof rows)[number]) => a.label.localeCompare(b.label);
    const cmp: Record<SortKey, (a: (typeof rows)[number], b: (typeof rows)[number]) => number> = {
      overall: (a, b) => b.released.localeCompare(a.released) || byName(a, b) || b.single - a.single || b.peak - a.peak,
      single: (a, b) => b.single - a.single || b.peak - a.peak || byName(a, b),
      peak: (a, b) => b.peak - a.peak || b.single - a.single || byName(a, b),
      released: (a, b) => b.released.localeCompare(a.released) || byName(a, b),
      updated: (a, b) => b.updated.localeCompare(a.updated) || byName(a, b),
    };
    // Array.prototype.sort is stable, so ties keep the bundle order.
    return rows.sort(cmp[sort]).map((r) => r.record);
  }, [filtered, sort]);

  return (
    <div className="space-y-5">
      <div className="card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-radeon-300">{hwLabel(hw)}</p>
            <h2 className="mt-2 text-2xl font-semibold text-zinc-100">{zh ? "部署配方" : "Recipes"}</h2>
            <p className="mt-2 max-w-3xl text-sm text-zinc-400">
              {zh
                ? "来自 radeonrun 的可组合配置：模型、设备、启动方式和测试参数各自独立。镜像可以来自任意 OCI 仓库；仓库提供摘要（digest）时，结果会同时保留请求的镜像引用和这个不可变的 digest。"
                : "Composable model, device, launch, and benchmark specs from radeonrun. Images may come from any OCI registry; results retain the requested ref and immutable digest when the registry exposes one."}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:min-w-80 sm:flex-row sm:items-stretch">
            <div className="text-center text-xs text-zinc-400 sm:w-28">
              <div className="h-full rounded-lg border border-ink-700 bg-ink-950 px-3 py-2">
                <div className="text-lg font-semibold text-zinc-100">{records.length}</div>
                <div>{zh ? "条配方" : "recipes"}</div>
              </div>
            </div>
            <Link href={lp(lang, `/${hw}/submit`)} className="btn-primary flex-1">
              {zh ? "提交配方" : "Submit Recipe"}
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-[1fr_170px_200px_200px]">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={zh ? "搜索模型、来源、镜像或命令" : "Search model, source, image, or command"}
            className="rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-zinc-200 outline-none ring-radeon-500/30 placeholder:text-zinc-600 focus:ring-2"
          />
          <select value={runtime} onChange={(event) => setRuntime(event.target.value)} className="rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:ring-2 focus:ring-radeon-500/30">
            <option value="all">{zh ? "全部引擎" : "All runtimes"}</option>
            {facets.runtimes.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select value={quant} onChange={(event) => setQuant(event.target.value)} className="rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:ring-2 focus:ring-radeon-500/30">
            <option value="all">{zh ? "全部量化格式" : "All quantization"}</option>
            {facets.quants.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select
            value={sort}
            onChange={(event) => chooseSort(event.target.value as SortKey)}
            aria-label={zh ? "排序" : "Sort by"}
            title={SORT_HINT[sort][zh ? 0 : 1]}
            className="rounded-lg border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:ring-2 focus:ring-radeon-500/30"
          >
            {SORTS.map((o) => <option key={o.key} value={o.key}>{zh ? `排序：${o.zh}` : `Sort: ${o.en}`}</option>)}
          </select>
        </div>
      </div>

      {!bundle && (
        <div className="card p-4">
          <DeviceRow zh={zh} devices={devices} />
        </div>
      )}
      {bundle && (
        <ModelNavigator zh={zh} entries={records} noun={["条配方", "recipe"]} brand={brand} model={modelFilter} runtime={runtime} onBrand={setBrand} onModel={setModelFilter} onRuntime={setRuntime} devices={devices} />
      )}

      {error ? (
        <div className="card p-7 text-sm text-red-200">{zh ? "配方数据加载失败。" : "Failed to load recipe data."}</div>
      ) : !bundle ? (
        <div className="card p-7 text-sm text-zinc-400">{zh ? "正在加载配方…" : "Loading recipes..."}</div>
      ) : filtered.length === 0 ? (
        <div className="card p-7 text-sm text-zinc-400">{zh ? "没有符合筛选条件的配方。" : "No recipes match the current filters."}</div>
      ) : (
        <div className="grid gap-4">
          <p className="text-sm text-zinc-500">
            {zh ? `${sorted.length} 条配方 · ${SORT_HINT[sort][0]}` : `${sorted.length} recipe${sorted.length === 1 ? "" : "s"} · ${SORT_HINT[sort][1]}`}
          </p>
          {sorted.map((record) => {
            const recipe = (record.recipe ?? {}) as Record<string, any>;
            const data = (record.data as any) ?? {};
            const meta = (data.meta ?? {}) as Record<string, any>;
            const model = modelAxis(record, recipe, meta);
            const launch = launchAxis(record, recipe, meta);
            const benchmark = benchmarkAxis(record, data);
            const defaults = launch.defaults as Record<string, any>;
            const best = bestMeasurement(record);
            const single = singleRequestSpeed(record);
            const container = text(launch.container, text(launch.runtime, "unknown"));
            const quantization = text(model.quantization, "Unknown");
            const recipeFile = text(record.recipe_file, "");
            const resultFile = text(record.file, "");

            return (
              <article key={resultFile || recipeFile || recipe.name} className="card overflow-hidden">
                <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.9fr)]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-1 text-xs ${runtimeClass(container)}`}>{runtimeLabel(container)}</span>
                      <span className="chip">{quantization}</span>
                      <span className="chip">{text(benchmark.profile, "profile")}</span>
                      <span className="chip">{numberText(benchmark.measurementCount)}{zh ? " 个测点" : " points"}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-zinc-100">{text(model.name, modelName(recipe))}</h3>
                    <p className="mt-1 text-sm text-zinc-400">{text(model.description)}</p>

                    <div className="mt-4 grid gap-3 text-sm lg:grid-cols-3">
                      <div>
                        <div className="text-xs uppercase tracking-wide text-zinc-600">{zh ? "模型" : "Model"}</div>
                        {typeof model.source === "string" && model.source ? (
                          <a href={`https://huggingface.co/${model.source}`} target="_blank" rel="noreferrer" className="break-all text-radeon-300 hover:text-radeon-200">{model.source}</a>
                        ) : (
                          <span className="text-zinc-400">-</span>
                        )}
                        <div className="mt-1 break-all font-mono text-xs text-zinc-500">{text(model.path)}</div>
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wide text-zinc-600">{zh ? "启动" : "Launch"}</div>
                        <div className="break-all font-mono text-xs text-zinc-300">{text(launch.image)}</div>
                        <div className="mt-1 text-xs text-zinc-500">runtime={runtimeLabel(container)} · tag={text(launch.imageTag)}</div>
                        {launch.imageResolved ? <div className="mt-1 break-all font-mono text-[11px] text-zinc-600">resolved={launch.imageResolved}</div> : null}
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wide text-zinc-600">{zh ? "测试参数" : "Benchmark Params"}</div>
                        <div className="font-mono text-xs text-zinc-300">{argsText(benchmark.args)}</div>
                        <div className="mt-1 font-mono text-xs text-zinc-500">serve: nseq={numberText(defaults.nseq)} · ctx={numberText(defaults.ctx)} · port={numberText(defaults.port)}</div>
                      </div>
                    </div>

                    <details className="mt-4 rounded-lg border border-ink-700 bg-ink-950">
                      <summary className="cursor-pointer px-3 py-2 text-sm text-zinc-300">{zh ? "启动命令" : "Serve command"}</summary>
                      <pre className="thin-scroll overflow-auto border-t border-ink-700 p-3 font-mono text-xs text-zinc-300">{text(launch.command)}</pre>
                    </details>
                  </div>

                  <div className="rounded-lg border border-ink-700 bg-ink-950 p-4">
                    <div className="text-xs uppercase tracking-wide text-zinc-600">{zh ? "最佳测点" : "Best measured point"}</div>
                    {best ? (
                      <>
                        <div className="mt-2 text-3xl font-semibold text-zinc-100">{numberText(best.decode_toks_per_s)} <span className="text-sm font-normal text-zinc-500">tok/s</span></div>
                        {single > 0 && (
                          <div data-single={single} className="mt-1 text-sm text-zinc-400">
                            {zh ? "单请求" : "Single request"} <span className="font-semibold text-zinc-200">{single}</span> tok/s
                          </div>
                        )}
                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-zinc-400">
                          <div className="rounded-md bg-ink-900 p-2">C{numberText(best.concurrency)}</div>
                          <div className="rounded-md bg-ink-900 p-2">pp{numberText(best.pp)} / tg{numberText(best.tg)}</div>
                          <div className="rounded-md bg-ink-900 p-2">TTFT {numberText(best.ttft_ms)} ms</div>
                          <div className="rounded-md bg-ink-900 p-2">TPOT {numberText(best.tpot_ms)} ms</div>
                        </div>
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-zinc-500">{zh ? "当前数据包里没有测点。" : "No measured points in the current bundle."}</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      {record.matrix_file && <a href={specHref(record.matrix_file)} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">{zh ? "测试矩阵" : "Matrix"}</a>}
                      {record.model_file && <a href={specHref(record.model_file)} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">{zh ? "模型配置" : "Model spec"}</a>}
                      {record.launch_file && <a href={specHref(record.launch_file)} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">{zh ? "启动配置" : "Launch spec"}</a>}
                      {record.device_file && <a href={specHref(record.device_file)} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">{zh ? "设备配置" : "Device spec"}</a>}
                      {record.benchmark_file && <a href={specHref(record.benchmark_file)} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">{zh ? "测试配置" : "Benchmark spec"}</a>}
                      {recipeFile && <a href={`${RADEONRUN}/blob/main/${recipeFile}`} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">{zh ? "旧版配方" : "Legacy recipe"}</a>}
                      {resultFile && <a href={`${RADEONRUN}/blob/main/${resultFile}`} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">{zh ? "结果 JSON" : "Result JSON"}</a>}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
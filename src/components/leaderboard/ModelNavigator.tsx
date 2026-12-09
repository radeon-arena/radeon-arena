"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import type { SnapshotEntry } from "@/lib/types";
import { brandOf, canonicalModel, modelKey, officialRepo, releasedAt, type Brand } from "@/lib/modelBrand";

/** What the navigator needs from a row; leaderboard entries and recipe records both provide it. */
export type NavFields = { brandId: string; modelKey: string; modelLabel: string };
export type NavItem = NavFields & { runtime: string };
export type NavEntry = SnapshotEntry & NavFields;

/** Attach brand and canonical model to every item (display label: the most capitalised variant). */
export function tagNav<T>(items: T[], get: (item: T) => { repo: string; name: string }): (T & NavFields)[] {
  const labels = new Map<string, string>();
  const upper = (s: string) => (s.match(/[A-Z]/g) ?? []).length;
  const tagged = items.map((item) => {
    const { repo, name } = get(item);
    const model = canonicalModel(repo, name);
    const key = modelKey(model);
    const cur = labels.get(key);
    if (!cur || upper(model) > upper(cur)) labels.set(key, model);
    return { ...item, brandId: brandOf(model).id, modelKey: key, modelLabel: model };
  });
  return tagged.map((e) => ({ ...e, modelLabel: labels.get(e.modelKey) ?? e.modelLabel }));
}

export function withNav(entries: SnapshotEntry[]): NavEntry[] {
  // The weights repo is in modelUrl (https://huggingface.co/<org>/<repo>); modelFullPath is a site-made label.
  return tagNav(entries, (e) => ({ repo: (e.modelUrl ?? "").replace(/^https?:\/\/huggingface\.co\//, ""), name: e.modelName }));
}

type Props = {
  zh: boolean;
  entries: NavItem[];
  /** What one row is called: [zh, en singular]. */
  noun?: [string, string];
  brand: string;
  model: string;
  runtime: string;
  onBrand: (id: string) => void;
  onModel: (key: string) => void;
  onRuntime: (rt: string) => void;
  /** Device row (first filter). `href` is the same tab on that device; the current selection is appended. */
  devices?: NavDevice[];
};

/** `n` is omitted while the data is still loading. */
export type NavDevice = { key: string; label: string; title: string; n?: number; href: string; active: boolean };

const CHIP_BASE = "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors";
const CHIP_ON = "border-radeon-500 bg-radeon-500 text-ink-950";
const CHIP_OFF = "border-ink-600 bg-ink-900 text-zinc-200 hover:border-radeon-700 hover:text-radeon-200";

function count<T>(items: T[], key: (t: T) => string): Map<string, number> {
  const m = new Map<string, number>();
  for (const it of items) m.set(key(it), (m.get(key(it)) ?? 0) + 1);
  return m;
}

function Chip({ active, onClick, children, count: n, title }: { active: boolean; onClick: () => void; children: ReactNode; count: number; title?: string }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "border-radeon-500 bg-radeon-500 text-ink-950"
          : "border-ink-600 bg-ink-900 text-zinc-200 hover:border-radeon-700 hover:text-radeon-200"
      }`}
    >
      {children}
      <span className={`rounded-full px-1.5 text-xs tabular-nums ${active ? "bg-ink-950/15" : "bg-ink-800 text-zinc-400"}`}>{n}</span>
    </button>
  );
}

// Official logos: each publisher's Hugging Face organisation avatar, copied to public/brand-logos/.
const LOGOS = new Set(["qwen", "deepseek", "zai", "xiaomi", "openbmb", "inclusionai", "tencent", "stepfun", "liquid", "thinkingmachines", "google", "ibm", "meta", "nvidia", "ornith", "ukisai"]);

export function BrandMark({ brand }: { brand: Brand }) {
  if (LOGOS.has(brand.id)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/brand-logos/${brand.id}.webp`} alt="" width={28} height={28} className="h-7 w-7 shrink-0 rounded-md bg-white object-contain" />;
  }
  if (brand.id === "all") {
    return (
      <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-radeon-500/15 text-radeon-300">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 18.5 12 15.6 7 18.5l1.4-5.7L4 9l5.8-.7z" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  return (
    <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-500 text-xs font-bold text-white">
      ?
    </span>
  );
}

const ALL_BRANDS_MARK: Brand = { id: "all", hf: "", zh: "全部品牌", en: "All brands", color: "#ed1c24" };

/** Device chips: links to the same tab on another device. Also shown on its own while data loads. */
export function DeviceRow({ zh, devices, query = "" }: { zh: boolean; devices: NavDevice[]; query?: string }) {
  return (
    <div>
      <span className="mb-2 block text-xs font-medium text-zinc-500">{zh ? "设备" : "Device"}</span>
      <div className="flex flex-wrap gap-2">
        {devices.map((d) => (
          <Link
            key={d.key}
            href={`${d.href}${query}`}
            title={d.title}
            aria-current={d.active ? "page" : undefined}
            data-device={d.key}
            className={`${CHIP_BASE} ${d.active ? CHIP_ON : CHIP_OFF}`}
          >
            {d.label}
            {d.n !== undefined && (
              <span className={`rounded-full px-1.5 text-xs tabular-nums ${d.active ? "bg-ink-950/15" : "bg-ink-800 text-zinc-400"}`}>{d.n}</span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ModelNavigator({ zh, entries, noun = ["条", "result"], brand, model, runtime, onBrand, onModel, onRuntime, devices }: Props) {
  const [brandsOpen, setBrandsOpen] = useState(true);
  const [modelsOpen, setModelsOpen] = useState(true);
  const [brandQuery, setBrandQuery] = useState("");

  const brands = useMemo(() => {
    const byBrand = new Map<string, { brand: Brand; rows: number; models: Set<string> }>();
    for (const e of entries) {
      const b = brandOf(e.modelLabel);
      const cur = byBrand.get(b.id) ?? { brand: b, rows: 0, models: new Set<string>() };
      cur.rows += 1;
      cur.models.add(e.modelKey);
      byBrand.set(b.id, cur);
    }
    return [...byBrand.values()].sort((a, b) => b.rows - a.rows || a.brand.en.localeCompare(b.brand.en));
  }, [entries]);

  const inBrand = useMemo(() => (brand === "all" ? entries : entries.filter((e) => e.brandId === brand)), [entries, brand]);
  const models = useMemo(() => {
    const n = count(inBrand, (e) => e.modelKey);
    const label = new Map(inBrand.map((e) => [e.modelKey, e.modelLabel]));
    // newest release first; models without a known date go last
    return [...n.entries()]
      .map(([key, c]) => ({ key, label: label.get(key) ?? key, n: c, released: releasedAt(label.get(key) ?? key) }))
      .sort((a, b) => b.released.localeCompare(a.released) || a.label.localeCompare(b.label));
  }, [inBrand]);

  const inModel = useMemo(() => (model === "all" ? inBrand : inBrand.filter((e) => e.modelKey === model)), [inBrand, model]);
  const runtimes = useMemo(() => [...count(inModel, (e) => e.runtime).entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), [inModel]);

  const q = brandQuery.trim().toLowerCase();
  const shownBrands = q ? brands.filter((b) => `${b.brand.zh} ${b.brand.en} ${b.brand.hf} ${b.brand.ms ?? ""}`.toLowerCase().includes(q)) : brands;
  const unit = (rows: number, ms: number) => (zh ? `${ms} 个模型 · ${rows} ${noun[0]}` : `${ms} model${ms > 1 ? "s" : ""} · ${rows} ${noun[1]}${rows > 1 ? "s" : ""}`);

  const selectionQuery = useMemo(() => {
    const q = new URLSearchParams();
    if (brand !== "all") q.set("brand", brand);
    if (model !== "all") q.set("model", model);
    if (runtime !== "all") q.set("framework", runtime);
    const qs = q.toString();
    return qs ? `?${qs}` : "";
  }, [brand, model, runtime]);

  return (
    <div className="card space-y-4 p-4">
      {devices && devices.length > 0 && <DeviceRow zh={zh} devices={devices} query={selectionQuery} />}

      {/* Level 1: brand */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3-3" strokeLinecap="round" />
          </svg>
          <input
            value={brandQuery}
            onChange={(e) => setBrandQuery(e.target.value)}
            onFocus={() => setBrandsOpen(true)}
            placeholder={zh ? "搜索品牌…" : "Search brands…"}
            aria-label={zh ? "搜索品牌" : "Search brands"}
            className="w-full rounded-full border border-ink-600 bg-ink-950 py-2 pl-9 pr-3 text-sm text-zinc-200 placeholder:text-zinc-600"
          />
        </div>
        <button
          type="button"
          onClick={() => setBrandsOpen((o) => !o)}
          aria-expanded={brandsOpen}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-ink-600 px-3 py-1.5 text-sm text-zinc-300 hover:border-radeon-700 hover:text-radeon-200"
        >
          {brandsOpen ? (zh ? "收起品牌" : "Hide brands") : zh ? "展开品牌" : "Show brands"}
          <span aria-hidden>{brandsOpen ? "▴" : "▾"}</span>
        </button>
      </div>

      {brandsOpen && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[{ brand: ALL_BRANDS_MARK, rows: entries.length, models: new Set(entries.map((e) => e.modelKey)) }, ...shownBrands].map(({ brand: b, rows, models: ms }) => {
            const active = brand === b.id;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onBrand(b.id);
                  onModel("all");
                  onRuntime("all");
                }}
                className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                  active ? "border-radeon-500 bg-radeon-500/10 ring-1 ring-radeon-500" : "border-ink-700 bg-ink-900 hover:border-radeon-700"
                }`}
              >
                <BrandMark brand={b} />
                <span className="min-w-0">
                  <span className={`block truncate text-sm font-semibold leading-4 ${active ? "text-radeon-300" : "text-zinc-100"}`}>{zh ? b.zh : b.en}</span>
                  <span className="block truncate text-xs leading-4 text-zinc-500">{unit(rows, ms.size)}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Level 2: model */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500">{zh ? "模型" : "Model"}</span>
          <button type="button" onClick={() => setModelsOpen((o) => !o)} aria-expanded={modelsOpen} className="text-xs text-zinc-400 hover:text-radeon-200">
            {modelsOpen ? (zh ? "收起模型 ▴" : "Hide models ▴") : zh ? `展开模型（${models.length}）▾` : `Show models (${models.length}) ▾`}
          </button>
        </div>
        {modelsOpen && (
          <div className="thin-scroll flex max-h-40 flex-wrap gap-2 overflow-y-auto">
            <Chip active={model === "all"} onClick={() => { onModel("all"); onRuntime("all"); }} count={inBrand.length}>
              {zh ? "全部" : "All"}
            </Chip>
            {models.map((m) => (
              <Chip key={m.key} title={officialRepo(m.label) ? `${zh ? "官方模型" : "Official model"}: ${officialRepo(m.label)}` : undefined} active={model === m.key} onClick={() => { onModel(m.key); onRuntime("all"); }} count={m.n}>
                {m.label}
              </Chip>
            ))}
          </div>
        )}
      </div>

      {/* Level 3: framework */}
      <div>
        <span className="mb-2 block text-xs font-medium text-zinc-500">{zh ? "推理框架" : "Framework"}</span>
        <div className="flex flex-wrap gap-2">
          <Chip active={runtime === "all"} onClick={() => onRuntime("all")} count={inModel.length}>
            {zh ? "全部" : "All"}
          </Chip>
          {runtimes.map(([rt, n]) => (
            <Chip key={rt} active={runtime === rt} onClick={() => onRuntime(rt)} count={n}>
              {rt}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

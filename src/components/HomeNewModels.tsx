"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LeaderboardSnapshot } from "@/lib/types";
import { loadGithubData, type Bundle } from "@/lib/githubData";
import { HARDWARE, DEFAULT_HW, hwMatches } from "@/lib/hardware";
import { brandOf, releasedAt } from "@/lib/modelBrand";
import { BrandMark, withNav } from "@/components/leaderboard/ModelNavigator";
import { useLang } from "@/components/LangProvider";
import { lp } from "@/lib/i18n";

const ROWS = 5;
// The leaderboard's default view: 128 generated tokens, one request at a time.
const isDefaultTest = (raw: string) => /^tg128\s*\(c1\)$/.test(raw.trim());

/**
 * Home page panel: for one device, the most recently released models on the board
 * with their best single-request decode speed. Each row opens the leaderboard
 * filtered to that model.
 */
export function HomeNewModels() {
  const lang = useLang();
  const zh = lang === "zh";
  const [hw, setHw] = useState(DEFAULT_HW);
  const [data, setData] = useState<{ snapshot: LeaderboardSnapshot; bundle: Bundle } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    loadGithubData()
      .then((d) => alive && setData({ snapshot: d.snapshot, bundle: d.bundle }))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  const rows = useMemo(() => {
    if (!data) return [];
    const raw = data.snapshot.availableTests.find(isDefaultTest);
    const entries = withNav((raw ? data.snapshot.entriesByTest[raw] ?? [] : []).filter((e) => hwMatches(hw, e.gpu)));
    const best = new Map<string, (typeof entries)[number]>();
    for (const e of entries) {
      const cur = best.get(e.modelKey);
      if (!cur || (e.tokensPerSec ?? 0) > (cur.tokensPerSec ?? 0)) best.set(e.modelKey, e);
    }
    return [...best.values()]
      .map((e) => ({ e, released: releasedAt(e.modelLabel) }))
      .filter((r) => r.released)
      .sort((a, b) => b.released.localeCompare(a.released) || b.e.tokensPerSec - a.e.tokensPerSec)
      .slice(0, ROWS);
  }, [data, hw]);

  const total = (key: string) => data?.bundle.records?.[key]?.length ?? 0;
  const gpus = (n: number) => (zh ? `${n} 卡` : `${n} GPUs`);

  return (
    <div className="rounded-2xl border border-ink-700 bg-ink-900 shadow-sm">
      <div role="tablist" aria-label={zh ? "设备" : "Device"} className="flex border-b border-ink-700">
        {/* Tabs take the width of their labels, so four devices fit a phone without a label breaking in two. */}
        {HARDWARE.map((h) => {
          const on = h.key === hw;
          return (
            <button
              key={h.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setHw(h.key)}
              className={`-mb-px flex-auto border-b-2 px-2 py-3 text-sm font-medium transition-colors sm:px-3 ${
                on ? "border-radeon-500 text-zinc-50" : "border-transparent text-zinc-500 hover:text-zinc-200"
              }`}
            >
              {h.short}
            </button>
          );
        })}
      </div>

      <div className="px-5 pt-4">
        <p className="text-sm text-zinc-500">
          {zh ? "榜单上最新发布的模型，单请求生成速度" : "Newest models on the board, single-request generation speed"}
        </p>
      </div>

      {/* Fixed height for five rows so the page does not jump when data lands. */}
      <ul className="min-h-[19rem] divide-y divide-ink-800 px-5 py-2">
        {rows.map(({ e, released }) => (
          <li key={e.modelKey}>
            <Link
              href={`${lp(lang, `/${hw}/leaderboard`)}/?brand=${encodeURIComponent(e.brandId)}&model=${encodeURIComponent(e.modelKey)}`}
              className="group flex items-center gap-3 py-2.5"
            >
              <BrandMark brand={brandOf(e.modelLabel)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-zinc-50 group-hover:text-radeon-600">{e.modelLabel}</span>
                <span className="block truncate text-xs text-zinc-500">
                  {e.runtime} · {e.quantization}
                  {e.clusterSize > 1 ? ` · ${gpus(e.clusterSize)}` : ""} · {zh ? `${released} 发布` : `released ${released}`}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-lg font-semibold tabular-nums leading-6 text-zinc-50">{e.tokensPerSec.toFixed(1)}</span>
                <span className="block text-xs text-zinc-500">tok/s</span>
              </span>
            </Link>
          </li>
        ))}
        {data && rows.length === 0 && <li className="py-6 text-sm text-zinc-500">{zh ? "这台设备还没有结果。" : "No results for this device yet."}</li>}
        {failed && <li className="py-6 text-sm text-zinc-500">{zh ? "榜单数据加载失败。" : "Could not load the leaderboard data."}</li>}
      </ul>

      <div className="border-t border-ink-700 px-5 py-3 text-sm">
        <Link href={lp(lang, `/${hw}/leaderboard`)} className="font-medium text-radeon-600 hover:underline">
          {data
            ? zh
              ? `${HARDWARE.find((h) => h.key === hw)?.short} 的全部 ${total(hw)} 条实测`
              : `All ${total(hw)} results on ${HARDWARE.find((h) => h.key === hw)?.short}`
            : zh
              ? "打开榜单"
              : "Open the leaderboard"}
        </Link>
      </div>
    </div>
  );
}

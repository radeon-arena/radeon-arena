"use client";

import { useEffect, useState } from "react";

type Selectable = { brandId: string; modelKey: string; runtime: string };

/**
 * Keeps the navigator selection in the address bar so a filtered view can be shared:
 * the device is in the path, brand / model / framework are `?brand=&model=&framework=`.
 */
export function useNavUrl(
  hw: string,
  entries: Selectable[],
  sel: { brand: string; model: string; runtime: string },
  set: { brand: (v: string) => void; model: (v: string) => void; runtime: (v: string) => void },
) {
  const { brand, model, runtime } = sel;
  const { brand: setBrand, model: setModel, runtime: setRuntime } = set;
  const [urlRead, setUrlRead] = useState(false);

  // Read once per device page (a device switch carries no query, so it resets to all).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setBrand(q.get("brand") || "all");
    setModel(q.get("model") || "all");
    setRuntime(q.get("framework") || "all");
    setUrlRead(true);
  }, [hw, setBrand, setModel, setRuntime]);

  useEffect(() => {
    if (!urlRead) return;
    const q = new URLSearchParams(window.location.search);
    const put = (k: string, v: string) => (v === "all" ? q.delete(k) : q.set(k, v));
    put("brand", brand);
    put("model", model);
    put("framework", runtime);
    const qs = q.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [urlRead, brand, model, runtime]);

  // A shared link may name something this page does not have: fall back to all.
  useEffect(() => {
    if (!urlRead || !entries.length) return;
    if (brand !== "all" && !entries.some((e) => e.brandId === brand)) setBrand("all");
    if (model !== "all" && !entries.some((e) => e.modelKey === model)) setModel("all");
    if (runtime !== "all" && !entries.some((e) => e.runtime === runtime)) setRuntime("all");
  }, [urlRead, entries, brand, model, runtime, setBrand, setModel, setRuntime]);
}

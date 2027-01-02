"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy } from "lucide-react";
import { ADAPT_OPTIONS, composeAdaptedPrompt } from "@/lib/adaptPrompt";
import type { Prompt } from "@/src/data/prompts";
import { cn } from "@/lib/utils";

type Group = keyof typeof ADAPT_OPTIONS;

const GROUPS: [Group, string][] = [
  ["style", "Stil"],
  ["camera", "Kamera"],
  ["light", "Işık"],
  ["atmosphere", "Atmosfer"],
  ["palette", "Renk paleti"],
  ["aspectRatio", "En-boy oranı"],
];

const TEXT_FIELDS = [
  ["subject", "Konu"],
  ["setting", "Mekân"],
] as const;

const LABEL = "block font-black uppercase text-sm mb-2";
const BOX = "w-full bg-white border-2 border-brand-black p-3 rounded-none";

function subscribeHash(onChange: () => void) {
  // Router pushState fires no hashchange; deferred because it runs inside a React insertion effect.
  const nav = (window as Window & { navigation?: EventTarget }).navigation;
  const onEntryChange = () => queueMicrotask(onChange);
  window.addEventListener("hashchange", onChange);
  nav?.addEventListener("currententrychange", onEntryChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    nav?.removeEventListener("currententrychange", onEntryChange);
  };
}

export function AdaptTool() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const ref = Number(/^#ref=0*([1-9]\d*)$/.exec(hash)?.[1] ?? NaN);
  const hasRef = !Number.isNaN(ref);

  const [result, setResult] = useState<{ ref: number; card?: Prompt } | null>(null);
  const [fields, setFields] = useState<Partial<Record<Group | "subject" | "setting", string>>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (Number.isNaN(ref)) return;
    let stale = false;
    // The search matches substrings, so pick the exact number from the results.
    fetch("/api/prompts?q=" + encodeURIComponent("#" + String(ref).padStart(5, "0")) + "&limit=100")
      .then((res) => res.json())
      .then((data: { items: Prompt[] }) => data.items.find((p) => Number(p.displayNumber) === ref))
      .catch(() => undefined)
      .then((card) => {
        if (!stale) setResult({ ref, card });
      });
    return () => {
      stale = true;
    };
  }, [ref]);

  const loading = hasRef && result?.ref !== ref;
  const card = hasRef && !loading ? result?.card : undefined;
  const output = composeAdaptedPrompt({ ...fields, reference: card?.prompt });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy operation failed:", error);
    }
  };

  return (
    <div className="container mx-auto px-4 pb-12 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="min-w-0 space-y-6">
        {TEXT_FIELDS.map(([key, label]) => (
          <div key={key}>
            <label htmlFor={key} className={LABEL}>
              {label}
            </label>
            <input
              id={key}
              type="text"
              value={fields[key] ?? ""}
              onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
              className={BOX}
            />
          </div>
        ))}

        {GROUPS.map(([group, label]) => (
          <div key={group} role="group" aria-labelledby={`${group}-label`}>
            <span id={`${group}-label`} className={LABEL}>
              {label}
            </span>
            <div className="flex flex-wrap gap-2">
              {ADAPT_OPTIONS[group].map((option) => {
                const selected = fields[group] === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFields({ ...fields, [group]: selected ? "" : option.value })}
                    className={cn(
                      "min-h-10 min-w-10 px-3 border-2 border-brand-black font-bold text-sm rounded-none",
                      selected ? "bg-brand-yellow shadow-neo" : "bg-white hover:bg-gray-100",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="min-w-0 space-y-6">
        {loading && <p className="font-bold">Yükleniyor…</p>}
        {hasRef && !loading && !card && <p className="font-bold">Prompt bulunamadı.</p>}
        {card && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-black uppercase text-sm">Referans prompt</span>
              <span className="font-mono text-xs bg-gray-100 border border-gray-300 px-2 py-0.5">
                #{String(card.displayNumber).padStart(5, "0")}
              </span>
            </div>
            <div className={cn(BOX, "max-h-64 overflow-y-auto font-mono text-xs whitespace-pre-wrap break-words")}>
              {card.prompt}
            </div>
          </div>
        )}

        <div>
          <label htmlFor="adapted" className={LABEL}>
            Uyarlanmış prompt
          </label>
          <textarea id="adapted" readOnly value={output} rows={12} className={cn(BOX, "font-mono text-xs")} />
          <button
            type="button"
            onClick={handleCopy}
            disabled={!output}
            className={cn(
              "w-full h-12 flex items-center justify-center gap-2 border-2 border-brand-black font-black uppercase tracking-wider transition-all shadow-none hover:shadow-neo active:translate-y-[1px] active:shadow-none rounded-none text-sm disabled:opacity-50 disabled:pointer-events-none",
              copied ? "bg-green-500 text-white" : "bg-brand-black text-white hover:bg-white hover:text-brand-black",
            )}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>KOPYALANDI!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>KOPYALA</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

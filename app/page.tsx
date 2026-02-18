"use client";

import { useEffect, useState } from "react";

const FREE_LIMIT = 3;
const STORAGE_KEY = "hookforge_usage_count";

function getUsageCount(): number {
  if (typeof window === "undefined") return 0;
  return parseInt(localStorage.getItem(STORAGE_KEY) ?? "0", 10);
}

function incrementUsage(): number {
  const next = getUsageCount() + 1;
  localStorage.setItem(STORAGE_KEY, String(next));
  return next;
}

interface AdScripts {
  hooks: string[];
  scripts: string[];
  angles: string[];
  ctas: string[];
}

const sectionLabels: { key: keyof AdScripts; label: string }[] = [
  { key: "hooks", label: "Hooks" },
  { key: "scripts", label: "Scripts" },
  { key: "angles", label: "Angles" },
  { key: "ctas", label: "CTAs" },
];

export default function Home() {
  const [productText, setProductText] = useState("");
  const [result, setResult] = useState<AdScripts | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [usageCount, setUsageCount] = useState(0);

  useEffect(() => {
    setUsageCount(getUsageCount());
  }, []);

  const limitReached = usageCount >= FREE_LIMIT;

  async function handleGenerate() {
    if (!productText.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productText }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Something went wrong");
      }

      const data: AdScripts = await res.json();
      setResult(data);
      setUsageCount(incrementUsage());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-950 px-4 py-20 font-sans text-white">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Hook<span className="text-indigo-400">Forge</span> AI
          </h1>
          <p className="mt-3 text-lg text-zinc-400">
            Generate High-Converting UGC Scripts in Seconds
          </p>
        </div>

        {/* Input */}
        <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/50 p-5 shadow-lg shadow-black/20">
          <textarea
            value={productText}
            onChange={(e) => setProductText(e.target.value)}
            placeholder="Paste your product description here..."
            rows={5}
            className="w-full resize-none rounded-xl border border-zinc-700/50 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />

          <button
            onClick={handleGenerate}
            disabled={loading || !productText.trim() || limitReached}
            className="mt-3 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Scripts"}
          </button>

          {!limitReached && (
            <p className="mt-2.5 text-center text-xs text-zinc-500">
              {FREE_LIMIT - usageCount} free generation{FREE_LIMIT - usageCount === 1 ? "" : "s"} remaining
            </p>
          )}

          {limitReached && (
            <p className="mt-3 rounded-lg bg-amber-500/10 px-4 py-3 text-center text-sm text-amber-400">
              Free limit reached. Upgrade to Pro to continue.
            </p>
          )}
        </div>

        {/* Error */}
        {error && (
          <p className="mt-5 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </p>
        )}

        {/* Results */}
        {result && (
          <div className="mt-12 space-y-6">
            {sectionLabels.map(({ key, label }) => (
              <section
                key={key}
                className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-5 shadow-lg shadow-black/20"
              >
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-indigo-400">
                  {label}
                </h2>
                <ul className="space-y-2.5">
                  {result[key].map((item, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-zinc-800/50 bg-zinc-950/60 px-4 py-3 text-sm leading-relaxed text-zinc-300"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

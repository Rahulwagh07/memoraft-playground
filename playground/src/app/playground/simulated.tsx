import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { type Inspection, starter, validMemory } from "@/lib/memory";
import type { SearchResult } from "../../../../src/types";
import { Search, Link2 } from "lucide-react";
import { Editor } from "./editor";

// Must match EPISODIC_DECAY_PER_DAY in src/memory/search.ts.
const EPISODIC_DECAY_PER_DAY = 0.05;

const QUICK_QUERIES = ["Coffee", "Friday", "Backend", "Matcha"];
const LIMIT_OPTIONS = [1, 2, 3, 5, 10].map((n) => ({
  value: String(n),
  label: String(n),
}));

export function Simulated({ scope }: { scope: string }) {
  const [items, setItems] = useState(scope === "raft-v1" ? starter : []);
  const [inspection, setInspection] = useState<Inspection[]>([]);
  const [reset, setReset] = useState(0);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("coffee");
  const [days, setDays] = useState(0);
  const [links, setLinks] = useState(true);
  const [limit, setLimit] = useState(1);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState("Searching…");
  const [retry, setRetry] = useState(0);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(scope) ?? "null");
      if (
        Array.isArray(stored) &&
        stored.length <= 25 &&
        stored.every(validMemory)
      )
        setItems(stored);
    } catch {
      setStorageError(true);
    }
    setReady(true);
  }, [scope]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(scope, JSON.stringify(items));
    } catch {
      setStorageError(true);
    }
  }, [items, ready, scope]);

  useEffect(() => {
    if (!ready) return;
    if (!query.trim() || !items.length) {
      setResults([]);
      setStatus(
        !items.length
          ? "Add a memory to start."
          : "Enter a question to retrieve memories.",
      );
      return;
    }
    const controller = new AbortController();
    setStatus("Searching…");
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/recall", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items, query, links, days, limit }),
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setResults(data.results);
          setInspection(data.inspection);
          setStatus("");
        }
      } catch {
        if (!controller.signal.aborted) setStatus("Search failed.");
      }
    }, 180);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [items, ready, query, links, days, limit, retry]);

  if (!ready) return <p role="status">Loading memories…</p>;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-quiet">
        <p className="my-3 max-w-none" role="status">
          {storageError
            ? "Storage unavailable. Changes may be lost."
            : "Saved in this browser · 25 memories per conversation"}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setReset(reset + 1);
            setItems(starter);
            setQuery("coffee");
            setDays(0);
            setLimit(1);
            setLinks(true);
          }}
        >
          Reset examples
        </Button>
      </div>
      <div className="grid gap-8">
        <Editor
          key={reset}
          items={items}
          save={setItems}
          answer={
            status && results.length === 0
              ? status
              : results.length > 0
                ? "Here's what I found for “" +
                  query +
                  "” — " +
                  results
                    .filter((r) => r.score > 0 || r.type === "connected")
                    .map((r) => r.memory)
                    .join(" ")
                : "I found no matching words. Try a term from your memories."
          }
          inspection={inspection}
          ask={(q) => {
            setQuery(q);
            document.getElementById("recall")?.focus({ preventScroll: true });
          }}
        />
        <section id="recall" tabIndex={-1}>
          <h2 className="max-md:mt-9">Recall</h2>
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            />
            <input
              className="block w-full rounded-lg bg-field py-3.5 pr-4 pl-10 placeholder:text-quiet"
              aria-label="Recall query"
              type="search"
              maxLength={200}
              placeholder="Ask about a memory…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="my-3 flex flex-wrap gap-2">
            {QUICK_QUERIES.map((word) => (
              <Button
                size="sm"
                variant="outline"
                key={word}
                onClick={() => setQuery(word)}
              >
                {word}
              </Button>
            ))}
          </div>
          <label className="my-3 flex flex-wrap items-center gap-3.5 text-sm text-quiet">
            Event age · {days} {days === 1 ? "day" : "days"} ·{" "}
            {Math.round(Math.exp(-EPISODIC_DECAY_PER_DAY * days) * 100)}% weight
            left
            <input
              type="range"
              min={0}
              max={90}
              value={days}
              className="w-full accent-link"
              onChange={(e) => setDays(+e.target.value)}
            />
          </label>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm text-quiet">
              <input
                type="checkbox"
                checked={links}
                onChange={(e) => setLinks(e.target.checked)}
                className="size-4 shrink-0 accent-link"
              />{" "}
              Include connections
            </label>
            <label className="flex items-center gap-2 text-sm text-quiet">
              Top{" "}
              <Select
                value={String(limit)}
                onChange={(value) => setLimit(+value)}
                options={LIMIT_OPTIONS}
              />
            </label>
          </div>
          <div aria-live="polite">
            {status && results.length === 0 && (
              <>
                {status}
                {status === "Search failed." && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setRetry(retry + 1)}
                  >
                    Retry
                  </Button>
                )}
              </>
            )}
            <div
              className={`transition-opacity duration-snap ${status ? "opacity-50" : ""}`}
            >
              {results.map((r) => (
                <div className="animate-enter py-2.5" key={r.memory_id}>
                  <small className="flex items-center gap-1 font-mono text-meta leading-meta text-quiet">
                    #{r.memory_id} ·{" "}
                    {r.type === "connected" ? (
                      <>
                        <Link2 size={14} /> Connected
                      </>
                    ) : (
                      <>
                        Score {r.score.toFixed(4)}
                        {r.score === 0 ? " · No match" : ""}
                      </>
                    )}
                  </small>
                  <a
                    className="text-link hover:text-ink"
                    href={"#memory-" + r.memory_id}
                  >
                    {r.memory}
                  </a>
                  {r.type !== "connected" && (
                    <p className="mb-3 text-sm text-quiet">
                      Similarity{" "}
                      {inspection[r.memory_id - 1]?.similarity.toFixed(3)} ×
                      importance {items[r.memory_id - 1]?.importance} × recency{" "}
                      {r.type === "bubble"
                        ? Math.exp(-EPISODIC_DECAY_PER_DAY * days).toFixed(3)
                        : 1}
                    </p>
                  )}
                  {r.type !== "connected" && (
                    <meter
                      className="w-full accent-link"
                      aria-label="Recall score"
                      value={r.score}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <details className="my-5">
            <summary>How are results ranked?</summary>
            <p className="my-3">
              Memoraft multiplies cosine similarity by importance. Episodic
              scores fall by about 5% each day. This demo uses shared terms in
              place of learned embeddings. Even zero scores can appear in the
              top results.
            </p>
            <p className="my-3">
              When you add an event, Memoraft links up to three earlier memories
              with similarity of at least 0.6. Connected results can appear
              beyond the limit.
            </p>
          </details>
        </section>
      </div>
    </>
  );
}

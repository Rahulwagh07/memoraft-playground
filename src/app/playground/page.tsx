"use client";
import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { classify, starter, validMemory } from "@/lib/memory";
import type { SearchResult } from "../../../../memoraft/src/types";
import { Plus, Trash2, Pencil, Search, RotateCcw, Link2 } from "lucide-react";
import "./lab.css";

export default function Lab() {
  const [items, setItems] = useState(starter);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState("");
  const [kind, setKind] = useState("Auto");
  const [importance, setImportance] = useState(0.5);
  const [editing, setEditing] = useState<number | null>(null);
  const [query, setQuery] = useState("What should I order on Friday?");
  const [days, setDays] = useState(0);
  const [links, setLinks] = useState(true);
  const [limit, setLimit] = useState(1);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState("Searching…");
  const [retry, setRetry] = useState(0);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("raft-v1") ?? "null");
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
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("raft-v1", JSON.stringify(items));
    } catch {
      setStorageError(true);
    }
  }, [items, ready]);
  useEffect(() => {
    if (!ready) return;
    if (!query.trim() || !items.length) {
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
  function clear() {
    setEditing(null);
    setDraft("");
    setImportance(0.5);
    setKind("Auto");
  }
  const event = kind === "Auto" ? classify(draft) : kind === "Episodic";
  return (
    <main className="lab">
      <Header />
      <section className="wrap">
        <div className="flex justify-between items-center gap-3 flex-wrap">
          <h1>
            Memory <em>playground</em>
          </h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm("Replace your memories with the three examples?")) {
                setItems(starter);
                clear();
                setQuery("What should I order on Friday?");
                setDays(0);
                setLimit(1);
                setLinks(true);
              }
            }}
          >
            <RotateCcw />
            Reset examples
          </Button>
        </div>
        <p>
          Try Memoraft’s search with keyword vectors and rule-based tagging. No
          AI calls.{" "}
          {storageError
            ? "Browser storage unavailable."
            : "Saved in this browser and sent to this server for temporary SQLite searches."}
        </p>
        <div className="grid md:grid-cols-2 gap-5 items-start mt-7">
          <section className="panel">
            <h2>
              Memories <small>{items.length}/25</small>
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const memory = { text: draft.trim(), event, importance };
                if (!validMemory(memory)) return;
                setItems(
                  editing === null
                    ? [...items, memory]
                    : items.map((m, i) => (i === editing ? memory : m)),
                );
                clear();
              }}
            >
              <textarea
                aria-label="Memory text"
                rows={2}
                placeholder="I’m launching Atlas next Friday…"
                value={draft}
                maxLength={360}
                onChange={(e) => setDraft(e.target.value)}
              />
              <div className="flex gap-2 flex-wrap items-center mt-2">
                <select
                  aria-label="Memory type"
                  value={kind}
                  onChange={(e) => setKind(e.target.value)}
                >
                  <option value="Auto">
                    Auto{draft ? (event ? " · Episodic" : " · Semantic") : ""}
                  </option>
                  <option>Semantic</option>
                  <option>Episodic</option>
                </select>
                {editing !== null && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clear}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  className="ml-auto"
                  size="sm"
                  disabled={
                    !draft.trim() ||
                    !ready ||
                    (items.length >= 25 && editing === null)
                  }
                >
                  {editing === null ? (
                    <>
                      <Plus />
                      Add memory
                    </>
                  ) : (
                    "Save"
                  )}
                </Button>
              </div>
              {(draft || editing !== null) && (
                <label>
                  Importance · {importance}
                  <input
                    type="range"
                    min=".1"
                    max="1"
                    step=".1"
                    value={importance}
                    onChange={(e) => setImportance(+e.target.value)}
                  />
                </label>
              )}
            </form>
            {items.map((m, i) => (
              <div key={i} className="entry flex items-center">
                <div className="grow">
                  <small className={m.event ? "event" : ""}>
                    #{i + 1} · {m.event ? "Episodic" : "Semantic"} ·{" "}
                    {m.importance}
                  </small>
                  <div>{m.text}</div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={"Edit memory " + (i + 1)}
                  onClick={() => {
                    setDraft(m.text);
                    setEditing(i);
                    setKind(m.event ? "Episodic" : "Semantic");
                    setImportance(m.importance);
                    document.querySelector("textarea")?.focus();
                  }}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={"Remove memory " + (i + 1)}
                  onClick={() => {
                    setItems(items.filter((_, j) => i !== j));
                    if (i === editing) clear();
                    else if (editing !== null && editing > i)
                      setEditing(editing - 1);
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </section>
          <section className="panel">
            <h2>Recall</h2>
            <div className="relative">
              <Search size={18} className="absolute top-4 left-3" />
              <input
                aria-label="Recall query"
                type="search"
                maxLength={200}
                placeholder="Ask about a memory…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2 my-3">
              {["Coffee", "Friday", "Backend"].map((word) => (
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
            <label>
              Time elapsed · {days} days
              <input
                type="range"
                min={0}
                max={90}
                value={days}
                onChange={(e) => setDays(+e.target.value)}
              />
            </label>
            <div className="flex flex-wrap gap-4 items-center justify-between mb-5">
              <label>
                <input
                  type="checkbox"
                  checked={links}
                  onChange={(e) => setLinks(e.target.checked)}
                />{" "}
                Include connections
              </label>
              <label>
                Top{" "}
                <select
                  value={limit}
                  onChange={(e) => setLimit(+e.target.value)}
                >
                  {[1, 2, 3, 5, 10].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            </div>
            <div aria-live="polite">
              {status ? (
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
              ) : (
                results.map((r) => (
                  <div className="entry enter" key={r.memory_id}>
                    <small className="flex items-center gap-1">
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
                    {r.memory}
                    {r.type !== "connected" && (
                      <meter aria-label="Recall score" value={r.score} />
                    )}
                  </div>
                ))
              )}
            </div>
            <details>
              <summary>How are results ranked?</summary>
              <p>
                Memoraft multiplies cosine similarity by importance. Episodic
                scores fall by about 5% each day. This demo uses shared terms in
                place of learned embeddings. Even zero scores can appear in the
                top results.
              </p>
              <p>
                When you add an event, Memoraft links up to three earlier
                memories with similarity of at least 0.6. Connected results can
                appear beyond the limit.
              </p>
            </details>
          </section>
        </div>
      </section>
    </main>
  );
}

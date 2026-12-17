import { useEffect, useState, useRef } from "react";
import type { Scope, LiveResult, RequestData } from "@/lib/live";
import { ArrowUp, Search } from "lucide-react";

async function request(
  input: RequestData,
  signal?: AbortSignal,
): Promise<LiveResult> {
  const response = await fetch("/api/live", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || "Request failed.");
  return data;
}

export function Live({ scope }: { scope: Scope }) {
  const [data, setData] = useState<LiveResult>();
  const [pending, setPending] = useState<string>("Loading conversation…");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const [retry, setRetry] = useState(0);
  const transcript = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    request({ action: "load", scope, text: "" }, controller.signal)
      .then(setData)
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setPending("");
      });
    return () => controller.abort();
  }, [scope, retry]);
  useEffect(() => {
    const log = transcript.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [data, pending]);
  async function submit(action: "chat" | "search") {
    const text = (action === "chat" ? message : query).trim();
    if (!text || pending) return;
    setError("");
    setPending(
      action === "chat"
        ? "Recalling context, chatting and extracting memories…"
        : "Searching memories…",
    );
    try {
      const result = await request({ action, scope, text });
      setData(result);
      if (!result.configured) return;
      setSearched(action === "search" ? text : "");
      if (action === "chat" && !result.unsaved) setMessage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed.");
    } finally {
      setPending("");
    }
  }
  if (!data)
    return (
      <p role="status">
        {pending || error}{" "}
        {!pending && (
          <button
            onClick={() => {
              setPending("Loading…");
              setRetry(retry + 1);
            }}
          >
            Retry
          </button>
        )}
      </p>
    );
  const disabled = !!pending || !data.configured;
  return (
    <>
      <p className="meta">
        {data.model} · SQLite · OpenRouter usage may incur costs
      </p>
      {!data.configured && (
        <p role="alert">
          Set OPENROUTER_API_KEY in .env and restart the server, or use
          simulated mode.
        </p>
      )}
      <h2>Conversation</h2>
      <div
        ref={transcript}
        className="transcript"
        role="log"
        aria-label="Recent chat"
      >
        {data.messages.map((m, i) => (
          <div className="turn" key={i}>
            <small>{m.role === "assistant" ? "Pip" : "You"}</small>
            <div>{m.content}</div>
          </div>
        ))}
        {pending && message && pending.startsWith("Recalling") && (
          <div className="turn">
            <small>You</small>
            {message}
          </div>
        )}
      </div>
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          void submit("chat");
        }}
      >
        <textarea
          rows={2}
          aria-label="Message Pip"
          placeholder="Tell Pip something to remember…"
          maxLength={4000}
          value={message}
          disabled={disabled}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              void submit("chat");
            }
          }}
        />
        <button
          className="send"
          disabled={disabled || !message.trim()}
          aria-label="Send message"
        >
          <ArrowUp size={20} />
        </button>
      </form>
      {!message && !data.messages.length && (
        <p className="example">
          Try{" "}
          <button
            onClick={() =>
              setMessage("I prefer iced coffee. My cafe opens on Friday.")
            }
          >
            “I prefer iced coffee. My cafe opens on Friday.”
          </button>
        </p>
      )}
      <p role="status">{pending}</p>
      {error && <p role="alert">{error}</p>}
      {data.warning && <p role="alert">{data.warning}</p>}
      {data.extracted && (
        <details open>
          <summary>Extracted from this turn</summary>
          {[...data.extracted.semantic, ...data.extracted.bubbles].length ===
            0 && <p>No new facts or events detected.</p>}
          {data.extracted.semantic.map((x, i) => (
            <p key={i}>Fact · {x}</p>
          ))}
          {data.extracted.bubbles.map((x, i) => (
            <p key={i}>Event · {x}</p>
          ))}
        </details>
      )}
      <h2>Memory</h2>
      {data.memories.length === 0 ? (
        <p>
          No memories yet. Facts and events will appear here after you chat.
        </p>
      ) : (
        <>
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              void submit("search");
            }}
          >
            <input
              aria-label="Semantic search"
              placeholder="Search memories by meaning…"
              type="search"
              maxLength={500}
              value={query}
              disabled={disabled}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              className="send"
              aria-label="Search memories"
              disabled={disabled || !query.trim()}
            >
              <Search size={17} />
            </button>
          </form>
          {(searched || data.results.length > 0) && (
            <section aria-live="polite">
              <h3>
                {searched
                  ? "Results for “" + searched + "”"
                  : "Recalled before this reply"}
              </h3>
              {data.results.map((r) => (
                <div className="entry" key={r.memory_id}>
                  <small>
                    {r.type === "connected"
                      ? "Connected"
                      : "Score " + r.score.toFixed(4)}
                  </small>
                  {r.memory}
                </div>
              ))}
              {!data.results.length && <p>No results.</p>}
            </section>
          )}
          <h3>Saved memories · {data.memories.length}</h3>
          {data.memories.map((m) => (
            <div className="entry" key={m.id}>
              <small>
                {m.event ? "Episodic" : "Semantic"} · importance {m.importance}
              </small>
              {m.memory}
            </div>
          ))}
        </>
      )}
    </>
  );
}

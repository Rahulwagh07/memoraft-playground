import { useState } from "react";
import { Pencil, Trash2, Send, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pip } from "@/components/pip";
import { preview, type Memory, type Inspection } from "@/lib/memory";

type Props = {
  items: Memory[];
  save: (items: Memory[]) => void;
  ask: (q: string) => void;
  inspection: Inspection[];
  answer: string;
};
export function Editor({ items, save, ask, inspection, answer }: Props) {
  const [draft, setDraft] = useState("");
  const [kind, setKind] = useState("Auto");
  const [importance, setImportance] = useState(0.5);
  const [editing, setEditing] = useState<number | null>(null);
  const [receipt, setReceipt] = useState("");
  const question =
    editing === null && kind === "Auto" && draft.trim().endsWith("?");
  const pending = preview(draft, kind, importance);
  const overflow =
    editing === null && !question && items.length + pending.length > 25;
  function clear() {
    setDraft("");
    setEditing(null);
    setImportance(0.5);
    setKind("Auto");
  }
  function submit() {
    if (question) {
      ask(draft.trim());
      setReceipt("question");
    } else if (editing !== null) {
      save(items.flatMap((m, i) => (i === editing ? pending : [m])));
      setReceipt("Updated memory #" + (editing + 1) + ".");
    } else {
      save([...items, ...pending]);
      setReceipt(
        "Saved " +
          pending.length +
          (pending.length === 1 ? " memory." : " memories."),
      );
    }
    clear();
  }
  return (
    <section>
      <h2 className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Pip />
          Chat with Pip
        </span>
        <small className="font-mono text-meta leading-meta text-quiet">
          simulated
        </small>
      </h2>
      <p role="status" className="mb-3 max-w-none" key={receipt}>
        {receipt === "question"
          ? answer
          : receipt ||
            "Tell me something to remember, or end with ? to search."}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          className="block w-full resize-y rounded-lg bg-field p-3.5 placeholder:text-quiet"
          aria-label="Memory text"
          rows={2}
          maxLength={360}
          placeholder="I like matcha. Matcha on Tuesday."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        {!draft && editing === null && (
          <div className="my-3 flex flex-wrap items-center gap-3.5 text-sm text-quiet">
            {["I like matcha. Matcha on Tuesday.", "Coffee on Friday?"].map(
              (s) => (
                <button
                  className="text-left italic text-link"
                  key={s}
                  type="button"
                  onClick={() => setDraft(s)}
                >
                  {s}
                </button>
              ),
            )}
          </div>
        )}
        {draft.trim() && !question && (
          <div className="my-3 space-y-2 text-sm" aria-live="polite">
            {pending.slice(0, 25).map((m, i) => (
              <div key={i}>
                <small
                  className={`font-mono text-meta leading-meta ${m.event ? "text-link" : "text-quiet"}`}
                >
                  {m.event ? "Episodic" : "Semantic"}
                </small>
                {m.text}
              </div>
            ))}
            <label className="my-3 flex flex-wrap items-center gap-3.5 text-sm text-quiet">
              Importance · {importance}
              <input
                type="range"
                min=".1"
                max="1"
                step=".1"
                value={importance}
                className="w-full accent-link"
                onChange={(e) => setImportance(+e.target.value)}
              />
            </label>
          </div>
        )}
        {overflow && (
          <p className="my-3 text-alert" role="alert">
            Keep up to 25 memories. Remove one or shorten your message.
          </p>
        )}
        {question && draft.trim().length > 200 && (
          <p className="my-3 text-alert" role="alert">
            Questions can contain up to 200 characters.
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            className="rounded-md bg-paper px-2 py-1.5 text-sm"
            aria-label="Memory type"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            {editing === null && <option>Auto</option>}
            <option>Semantic</option>
            <option>Episodic</option>
          </select>
          {editing !== null && (
            <Button size="sm" variant="ghost" type="button" onClick={clear}>
              Cancel
            </Button>
          )}
          <Button
            size="sm"
            className="ml-auto"
            disabled={
              !pending.length ||
              overflow ||
              (question && draft.trim().length > 200)
            }
          >
            <Send />
            {question ? "Ask Pip" : editing !== null ? "Save" : "Remember"}
          </Button>
        </div>
      </form>
      <h3 className="flex items-center justify-between">
        Memories{" "}
        <small className="font-mono text-meta leading-meta text-quiet">
          {items.length}/25
        </small>
      </h3>
      {!items.length && (
        <p className="mb-4">Your first memory will appear here.</p>
      )}
      {items.map((m, i) => (
        <div
          id={"memory-" + (i + 1)}
          tabIndex={-1}
          key={i}
          className="flex items-center gap-3 py-2.5 target:text-link"
        >
          <div className="min-w-0 grow">
            <small
              className={`block font-mono text-meta leading-meta ${m.event ? "text-link" : "text-quiet"}`}
            >
              #{i + 1} · {m.event ? "Episodic" : "Semantic"} · {m.importance}
            </small>
            {m.text}
            {Object.entries(inspection[i]?.connections ?? {}).map(
              ([id, score]) => (
                <a
                  className="my-1 flex items-center gap-1 text-sm italic text-link"
                  key={id}
                  href={"#memory-" + id}
                >
                  <Link2 size={14} />#{id} · {score.toFixed(2)}
                </a>
              ),
            )}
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
            size="icon"
            variant="ghost"
            aria-label={"Remove memory " + (i + 1)}
            onClick={() => {
              save(items.filter((_, j) => i !== j));
              setReceipt("Memory removed.");
              if (i === editing) clear();
              else if (editing !== null && editing > i) setEditing(editing - 1);
            }}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
    </section>
  );
}

"use client";
import { useState } from "react";
import { Header } from "@/components/header";
import { Select } from "@/components/ui/select";
import { Live } from "./live";
import { Simulated } from "./simulated";
import type { Scope } from "@/lib/live";

const SIM_OPTIONS = [
  { value: "raft-v1", label: "Coffee club" },
  { value: "raft-personal", label: "Personal" },
];

const LIVE_OPTIONS = [
  { value: "personal", label: "Personal" },
  { value: "work", label: "Work" },
];

const MODES = [
  ["Simulated", true],
  ["Live", false],
] as const;

export function Lab({ liveEnabled }: { liveEnabled: boolean }) {
  const [sim, setSim] = useState(true);
  const [scope, setScope] = useState<Scope>("personal");
  const [demo, setDemo] = useState("raft-v1");

  return (
    <main className="min-h-svh bg-paper font-sans text-body">
      <Header />
      <div className="mx-auto w-narrow pb-26 pt-8 md:pt-14">
        <h1 className="mb-5 text-page-heading">Memory playground</h1>
        <p className="mb-4 max-w-paragraph">
          {sim
            ? "Explore memory with sentence rules and keyword matching. No model calls."
            : "Chat with Pip, see what Memoraft remembers, then search for it in your own words."}
        </p>
        <div className="my-4 mb-1.5 flex flex-wrap items-center gap-5 text-sm text-quiet max-md:gap-3">
          <div
            className="inline-flex items-center gap-1 rounded-lg bg-field p-1"
            role="group"
            aria-label="Mode"
          >
            {MODES.map(([label, value]) => (
              <button
                key={label}
                aria-pressed={sim === value}
                onClick={() => setSim(value)}
                className={`rounded-md px-3.5 py-1.5 font-medium transition-colors duration-snap ${
                  sim === value
                    ? "bg-action text-on-action"
                    : "text-quiet hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {sim ? (
            <Select
              className="ml-auto text-quiet max-md:ml-0"
              aria-label="Conversation"
              value={demo}
              onChange={setDemo}
              options={SIM_OPTIONS}
            />
          ) : liveEnabled ? (
            <Select
              className="ml-auto text-quiet max-md:ml-0"
              aria-label="Conversation"
              value={scope}
              onChange={(value) => setScope(value as Scope)}
              options={LIVE_OPTIONS}
            />
          ) : null}
        </div>
        {sim ? (
          <Simulated key={demo} scope={demo} />
        ) : liveEnabled ? (
          <Live key={scope} scope={scope} />
        ) : (
          <p className="text-quiet">
            Live chat needs API keys, it is disabled for now. Switch to
            Simulated mode to explore Memoraft with sample memories instead.
          </p>
        )}
      </div>
    </main>
  );
}

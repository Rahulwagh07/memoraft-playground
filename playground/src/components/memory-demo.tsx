"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Pip } from "./pip";

const scenes = [
  {
    label: "Coffee",
    said: "I always get an oat latte with an extra shot.",
    question: "What should I order here?",
    answer: "Your usual oat latte with an extra shot.",
    plain: "Do you prefer coffee or tea?",
    fact: "Prefers oat lattes with an extra shot",
  },
  {
    label: "Photography",
    said: "I shoot street photos on 35mm film.",
    question: "What should I pack for a photo walk?",
    answer: "Bring your 35mm camera and a spare roll of film for street shots.",
    plain: "What kind of camera do you use?",
    fact: "Shoots street photography on 35mm film",
  },
  {
    label: "Flowers",
    said: "My sister loves red poppies.",
    question: "What flowers should I get my sister?",
    answer: "A bunch of red poppies. They're her favorite.",
    plain: "Does she have a favorite flower?",
    fact: "Sister loves red poppies",
  },
  {
    label: "Travel",
    said: "I'm flying to Kyoto on Friday.",
    question: "Where am I headed this weekend?",
    answer: "You're off to Kyoto on Friday.",
    plain: "Where are you planning to go?",
    event: "Flight to Kyoto on Friday",
  },
  {
    label: "Dog",
    said: "My spaniel is called Milo. His vet visit is on Tuesday.",
    question: "What do I have planned for Tuesday?",
    answer: "You have a vet visit with Milo, your spaniel.",
    plain: "Can you share your calendar with me?",
    fact: "Has a spaniel named Milo",
    event: "Milo's vet visit on Tuesday",
  },
  {
    label: "Music",
    said: "I put on instrumental jazz when I'm coding.",
    question: "What should I listen to while I work?",
    answer: "Try some instrumental jazz. That's your go-to for coding.",
    plain: "What kind of music helps you focus?",
    fact: "Listens to instrumental jazz while coding",
  },
];
export function MemoryDemo() {
  const [index, setIndex] = useState(4);
  const [enabled, setEnabled] = useState(true);
  const scene = scenes[index];
  function select(i: number) {
    setIndex((i + scenes.length) % scenes.length);
    document.getElementById("example")?.scrollIntoView({ block: "nearest" });
  }
  return (
    <>
      <section
        className="opening relative mx-auto w-full max-w-stage px-4 pb-hero-bottom pt-hero-top text-center max-md:px-4 max-md:pb-7 max-md:pt-14"
        aria-label="Meet Memoraft"
      >
        <h1 className="mb-6 text-hero tracking-hero max-md:text-hero-mobile">
          Give your agent
          <br />a <em className="font-normal text-link">memory.</em>
        </h1>
        <p className="mx-auto max-w-hero-copy text-lg leading-copy text-balance max-md:max-w-hero-mobile max-md:text-base">
          Memoraft remembers the details you share so your AI agent can pick up
          where you left off.
        </p>
        <Link
          href="/playground"
          className="group mt-7 inline-flex items-center gap-2.5 rounded-lg bg-action px-4.5 py-2.5 text-sm text-on-action transition-opacity duration-snap hover:opacity-90"
        >
          Open playground
          <ArrowRight
            className="transition-transform duration-snap group-hover:translate-x-0.5"
            size={17}
          />
        </Link>
        <div
          className="objects max-md:mx-auto max-md:mt-11 max-md:flex max-md:items-center max-md:justify-center max-md:gap-objects"
          role="group"
          aria-label="Pick a memory example"
        >
          {scenes.map(({ label }, i) => (
            <button
              key={label}
              aria-label={label + " example"}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              <span
                aria-hidden="true"
                className="sketch size-full"
                style={{
                  backgroundPosition:
                    (i % 3) * 50 + "% " + Math.floor(i / 3) * 100 + "%",
                }}
              />
            </button>
          ))}
        </div>
      </section>
      <section
        className="mx-auto w-narrow scroll-m-6 rounded-2xl bg-field px-8.5 pb-7.5 pt-5.5 max-md:px-4.5 max-md:pb-5.5 max-md:pt-4"
        id="example"
        aria-label="Interactive example"
      >
        <div className="mb-5.5 flex items-center justify-between gap-3 text-sm text-quiet max-md:gap-0.5 max-md:text-xs">
          <div className="-ml-2 flex items-center gap-1 max-md:-ml-1.5">
            <button
              className="flex size-9 items-center justify-center gap-2 hover:text-ink max-compact:min-w-7"
              aria-label="Previous example"
              onClick={() => select(index - 1)}
            >
              <ArrowLeft size={16} />
            </button>
            {scene.label} example
            <button
              className="flex size-9 items-center justify-center gap-2 hover:text-ink max-compact:min-w-7"
              aria-label="Next example"
              onClick={() => select(index + 1)}
            >
              <ArrowRight size={16} />
            </button>
          </div>
          <button
            className="memory-switch group inline-flex items-center gap-2 text-quiet hover:text-ink"
            role="switch"
            aria-checked={enabled}
            aria-label="Agent memory"
            onClick={() => setEnabled(!enabled)}
          >
            Memory {enabled ? "on" : "off"}
            <i className="block w-8 rounded-full bg-quiet p-toggle-inset transition-colors after:block after:size-3.5 after:rounded-full after:bg-on-action after:transition-transform group-aria-checked:bg-action group-aria-checked:after:translate-x-3" />
          </button>
        </div>
        <div key={index} className="animate-enter" aria-live="polite">
          <small className="mb-1.5 block font-mono text-xs uppercase leading-6 tracking-wider text-quiet">
            Earlier
          </small>
          <blockquote className="mb-6 font-quote text-xl italic leading-snug text-link md:text-quote">
            &ldquo;{scene.said}&rdquo;
          </blockquote>
          <small className="mb-1.5 block font-mono text-xs uppercase leading-6 tracking-wider text-quiet">
            Next session
          </small>
          <p className="mb-4">{scene.question}</p>
          <div
            className="mt-3.5 flex items-start gap-3 animate-enter"
            key={String(enabled)}
          >
            <Pip className="mt-px" />
            <p>{enabled ? scene.answer : scene.plain}</p>
          </div>
        </div>
      </section>
      <section
        id="how"
        className="mx-auto w-narrow scroll-mt-6 pt-10 max-md:pt-4"
      >
        <h2>What did Pip remember?</h2>
        <p className="mb-4.5 max-w-none">
          Memoraft separates lasting facts from events tied to a moment. Here's
          what the {scene.label.toLowerCase()} example looks like in memory.
        </p>
        <dl className="my-7 grid grid-cols-[max-content_1fr] items-baseline gap-x-6 gap-y-2.5">
          {scene.fact && (
            <>
              <dt className="font-mono text-xs uppercase tracking-wider text-quiet">
                Semantic
              </dt>
              <dd>{scene.fact}</dd>
            </>
          )}
          {scene.event && (
            <>
              <dt className="font-mono text-xs uppercase tracking-wider text-quiet">
                Episodic
              </dt>
              <dd>{scene.event}</dd>
            </>
          )}
        </dl>
        <p className="mb-4.5 max-w-none">
          When you ask a question, Memoraft searches by meaning. It weighs each
          match by importance and gives recent events more weight. Related
          memories can come along too.
        </p>
        <p className="mb-4.5 max-w-none">
          These examples are scripted.{" "}
          <Link
            className="text-link underline underline-offset-4"
            href="/playground"
          >
            Try a live conversation
          </Link>{" "}
          to see what the model extracts from your own words.
        </p>
      </section>
    </>
  );
}

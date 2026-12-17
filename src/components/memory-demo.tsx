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
  const scene = scenes[index]!;
  function select(i: number) {
    setIndex((i + scenes.length) % scenes.length);
    document.getElementById("example")?.scrollIntoView({ block: "nearest" });
  }
  return (
    <>
      <section className="opening" aria-label="Meet Memoraft">
        <h1>
          Give your agent
          <br />a <em>memory.</em>
        </h1>
        <p>
          Memoraft remembers the details you share so your AI agent can pick up
          where you left off.
        </p>
        <Link href="/playground" className="launch">
          Open playground <ArrowRight size={17} />
        </Link>
        <div
          className="objects"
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
                className="sketch"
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
        className="recall-example"
        id="example"
        aria-label="Interactive example"
      >
        <div className="recall-example-tools">
          <div>
            <button
              aria-label="Previous example"
              onClick={() => select(index - 1)}
            >
              <ArrowLeft size={16} />
            </button>
            {scene.label} example
            <button aria-label="Next example" onClick={() => select(index + 1)}>
              <ArrowRight size={16} />
            </button>
          </div>
          <button
            className="memory-switch"
            role="switch"
            aria-checked={enabled}
            aria-label="Agent memory"
            onClick={() => setEnabled(!enabled)}
          >
            Memory {enabled ? "on" : "off"}
            <i />
          </button>
        </div>
        <div key={index} className="enter" aria-live="polite">
          <small>Earlier</small>
          <blockquote>&ldquo;{scene.said}&rdquo;</blockquote>
          <small>Next session</small>
          <p>{scene.question}</p>
          <div className="answer" key={String(enabled)}>
            <Pip />
            <p>{enabled ? scene.answer : scene.plain}</p>
          </div>
        </div>
      </section>
      <section id="how" className="explain">
        <h2>What did Pip remember?</h2>
        <p>
          Memoraft separates lasting facts from events tied to a moment. Here's
          what the {scene.label.toLowerCase()} example looks like in memory.
        </p>
        <dl>
          {scene.fact && (
            <>
              <dt>Semantic</dt>
              <dd>{scene.fact}</dd>
            </>
          )}
          {scene.event && (
            <>
              <dt>Episodic</dt>
              <dd>{scene.event}</dd>
            </>
          )}
        </dl>
        <p>
          When you ask a question, Memoraft searches by meaning. It weighs each
          match by importance and gives recent events more weight. Related
          memories can come along too.
        </p>
        <p>
          These examples are scripted.{" "}
          <Link href="/playground">Try a live conversation</Link> to see what
          the model extracts from your own words.
        </p>
      </section>
    </>
  );
}

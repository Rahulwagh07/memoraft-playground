"use client";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Brain,
  CalendarDays,
  Coffee,
  Workflow,
  X,
  CirclePlay,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { Header, Github, repo } from "@/components/header";
import { Button } from "@/components/ui/button";

const story = [
  {
    label: "Semantic",
    text: "I like iced coffee.",
    Icon: Coffee,
    description:
      "A preference can stay useful for months. Memoraft extracts it as a fact and can replace it when you change your mind.",
    code: 'semantic: ["Prefers iced coffee"]',
  },
  {
    label: "Episodic",
    text: "Iced coffee on Friday.",
    Icon: CalendarDays,
    description:
      "An event belongs to a moment. Memoraft stores it with a timestamp and importance. Its weight in search fades over time.",
    code: 'bubbles: ["Iced coffee on Friday"]',
  },
  {
    label: "Recall",
    text: "What should I order on Friday?",
    Icon: Workflow,
    description:
      "Memoraft ranks memories and follows connections. A chat app can pass the plan and your usual order to its model together.",
    code: 'await memory.search("Friday", id, 1, true)',
  },
];
export default function Home() {
  const [index, setIndex] = useState(0);
  const current = story[index];
  return (
    <main>
      <Dialog.Root>
        <section className="hero">
          <Header />
          <div className="intro">
            <a className="badge" href={repo}>
              <span />
              Open source on GitHub <ArrowUpRight size={14} />
            </a>
            <h1>
              Give your AI agents
              <br />a <em>memory.</em>
            </h1>
            <p>
              Memoraft turns conversations into lasting memories. Explore how
              agents remember facts, connect events, and recall what matters.
            </p>
            <div className="flex justify-center gap-3 actions">
              <Button asChild>
                <Link href="/playground">
                  Open playground <ArrowRight />
                </Link>
              </Button>
              <Dialog.Trigger asChild>
                <Button variant="outline" onClick={() => setIndex(0)}>
                  <CirclePlay />
                  How it works
                </Button>
              </Dialog.Trigger>
            </div>
          </div>
          <div className="scene">
            <svg aria-hidden="true" className="trails" viewBox="0 0 1942 809">
              <path d="M665 439Q778 404 858 476M1080 470Q1190 399 1300 410" />
            </svg>
            {story.slice(0, 2).map(({ label, text, Icon }, i) => (
              <Dialog.Trigger
                key={label}
                className={"note n" + i}
                onClick={() => setIndex(i)}
              >
                <span>
                  <Icon />
                </span>
                <div>
                  <strong>{label} memory</strong>
                  {text}
                </div>
              </Dialog.Trigger>
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <i
                key={i}
                className="glint"
                style={{
                  left: 10 + ((i * 37) % 80) + "%",
                  top: 73 + ((i * 7) % 26) + "%",
                  animationDelay: -i * 0.39 + "s",
                }}
              />
            ))}
          </div>
        </section>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content className="dialog panel">
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4"
                aria-label="Close"
              >
                <X />
              </Button>
            </Dialog.Close>
            <div key={index} className="enter">
              <current.Icon size={32} />
              <Dialog.Title>
                {current.label}
                {index < 2 ? " memory" : ""}
              </Dialog.Title>
              <b>“{current.text}”</b>
              <Dialog.Description>{current.description}</Dialog.Description>
              <code>{current.code}</code>
            </div>
            <div className="flex justify-between items-center mt-6">
              <div className="flex gap-2">
                {story.map(({ label }, i) => (
                  <button
                    className="dot"
                    key={label}
                    aria-label={label}
                    aria-pressed={index === i}
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>
              {index < 2 ? (
                <Button onClick={() => setIndex(index + 1)}>
                  Next <ArrowRight />
                </Button>
              ) : (
                <Button asChild>
                  <Link href="/playground">
                    Try it <ArrowRight />
                  </Link>
                </Button>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <section id="how" className="wrap">
        <h2>
          How memory <em>works</em>
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {story.map(({ label, text, description, Icon }) => (
            <article className="panel" key={label}>
              <Icon />
              <h3>{label}</h3>
              <b>“{text}”</b>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="source panel grid md:grid-cols-2 gap-8 items-center">
          <div>
            <Brain />
            <h3>Build with Memoraft</h3>
            <p>
              Keep memories in SQLite, scope them by conversation, and use
              OpenAI or OpenRouter for extraction and embeddings.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Button asChild size="sm">
                <a href={repo}>
                  <Github />
                  View source
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href={repo + "#quick-start"}>
                  <BookOpen />
                  Quick start
                </a>
              </Button>
            </div>
          </div>
          <pre>
            <code>{`const memory = new Memoraft()
const id = memory.createConversation()

await memory.add([
  { role: "user", content: "I like iced coffee." },
  { role: "assistant", content: "Got it!" }
], id)

await memory.search("Coffee order?", id)`}</code>
          </pre>
        </div>
      </section>
    </main>
  );
}

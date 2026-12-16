"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Link2 } from "lucide-react";
import { Button } from "./ui/button";
import { Pip, Raft } from "./pip";

const steps = [
  [
    "Monday",
    "It starts with a chat.",
    "Your agent sends the latest exchange to Memoraft. Recent messages and a conversation summary give the model context.",
    "I like iced coffee. Let's get iced coffee on Friday!",
    "Sounds good. I'll remember.",
  ],
  [
    "Extract",
    "One message, two memories.",
    "The model separates a lasting preference (semantic memory) from a plan tied to a moment (episodic memory).",
    "Fact · Prefers iced coffee",
    "Event · Iced coffee on Friday",
  ],
  [
    "Connect",
    "The plan finds its pair.",
    "A new event can link to up to three earlier memories with cosine similarity of 0.6 or higher. The links work in both directions.",
    "Iced coffee on Friday",
    "Prefers iced coffee",
  ],
  [
    "Friday",
    "The usual, please.",
    "A search for Friday brings back the plan. Following its link brings the preference along, so your agent can answer using both.",
    "What should I order on Friday?",
    "How about your usual iced coffee?",
  ],
  [
    "Next week",
    "A change of taste.",
    "Memoraft can ask the model to update or replace a conflicting fact. The old outing is still part of your history, with less weight as it ages.",
    "I prefer matcha now, instead of iced coffee.",
    "Updated fact · Prefers matcha",
  ],
] as const;
export function Passenger() {
  const [count, setCount] = useState(0);
  return (
    <button
      className="passenger"
      aria-label="Say hello to Pip"
      onClick={() => setCount(count + 1)}
    >
      <span aria-live="polite" key={count}>
        {count > 0 &&
          ["hi, I'm Pip!", "iced coffee?", "I remembered!"][(count - 1) % 3]}
      </span>
      <Pip />
      <Raft />
    </button>
  );
}
export function Journey() {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.classList.add("seen");
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const [when, title, body, first, last] = steps[index]!;
  return (
    <section className="wrap journey" id="how" ref={ref}>
      <small>how it works</small>
      <h2>One coffee order, five moments.</h2>
      <div className="chapter">
        <div>
          <div key={index} className="enter" aria-live="polite">
            <small>
              0{index + 1}　/　{when}
            </small>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
          <div className="controls">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous moment"
              disabled={!index}
              onClick={() => setIndex(index - 1)}
            >
              <ArrowLeft />
            </Button>
            {steps.map(([label], i) => (
              <button
                className="dot"
                key={label}
                aria-label={label}
                aria-pressed={index === i}
                onClick={() => setIndex(i)}
              />
            ))}
            {index === 4 ? (
              <Button asChild size="sm">
                <Link href="/playground">
                  try it <ArrowRight />
                </Link>
              </Button>
            ) : (
              <Button
                size="icon"
                aria-label="Next moment"
                onClick={() => setIndex(index + 1)}
              >
                <ArrowRight />
              </Button>
            )}
          </div>
        </div>
        <div className="story" data-scene={index}>
          <div key={index} className="exchange">
            <small>
              <Pip /> Pip · example conversation
            </small>
            <div>{first}</div>
            {index === 2 && <Link2 />}
            <div>{last}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

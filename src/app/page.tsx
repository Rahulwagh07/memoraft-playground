import { repo } from "@/lib/repo";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2 } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { River, Sky } from "@/components/river";
import { Word } from "@/components/lettering";
import { Journey, Passenger } from "@/components/journey";
import { Pip } from "@/components/pip";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <Sky />
        <Header />
        <div id="main" className="intro">
          <a className="badge" href={repo}>
            <span />
            open source · TypeScript <ArrowUpRight size={14} />
          </a>
          <h1 aria-label="meet memoraft">
            <Word word="meet" />
            <Pip />
            <Word word="memoraft" />
          </h1>
          <p>
            give your AI agent a memory. memoraft turns everyday chats into{" "}
            <strong>lasting facts</strong> and <b>connected events</b> your
            agent can recall later, even after you close the app.
          </p>
          <div className="actions">
            <Button asChild>
              <Link href="/playground">
                open playground <ArrowRight />
              </Link>
            </Button>
            <Button asChild className="candy">
              <a href="#how">how it works</a>
            </Button>
          </div>
        </div>
        <div className="land">
          <div className="sun" />
          <River />
          <Passenger />
        </div>
      </section>
      <Journey />
      <section className="wrap source" id="developers">
        <div>
          <small>
            <Code2 size={16} /> for developers
          </small>
          <h2>Pick up where you left off.</h2>
          <p>
            Reuse a conversation ID to find memories across sessions. A
            different ID gives you a separate history. Memoraft stores both in
            SQLite.
          </p>
          <p>
            Configure OpenAI or OpenRouter for extraction, embeddings and
            decisions about conflicting facts.
          </p>
          <Button asChild>
            <a href={repo + "#quick-start"}>
              quick start <ArrowUpRight />
            </a>
          </Button>
        </div>
        <pre>
          <code>{`import { Memoraft } from "./src/index.js"

const raft = new Memoraft()
const id = raft.createConversation("sam")

await raft.add([
  { role: "user", content: "I like iced coffee." },
  { role: "assistant", content: "Got it!" }
], id)

// Next session, same conversation
const { results } = await raft.search("coffee", id)
raft.close()`}</code>
        </pre>
      </section>
      <footer>
        <div className="wrap">
          <Link href="/">
            <Pip />
            memoraft
          </Link>
          <a href={repo}>github ↗</a>
          <a href={repo + "#api-reference"}>api reference ↗</a>
          <a href="#">back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}

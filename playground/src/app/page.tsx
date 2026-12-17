import { Header } from "@/components/header";
import { MemoryDemo } from "@/components/memory-demo";
import { repo } from "@/lib/repo";

export default function Home() {
  return (
    <main className="min-h-svh bg-paper font-sans text-body">
      <Header />
      <MemoryDemo />
      <section className="mx-auto w-narrow" id="developers">
        <h2>Keep the conversation going.</h2>
        <p className="mb-4.5 max-w-none">
          Give each conversation its own ID. Memoraft saves messages and
          memories in SQLite, so your app can reopen the same history after a
          restart.
        </p>
        <pre
          className="my-6 overflow-auto rounded-xl bg-field p-6 text-sm leading-7"
          tabIndex={0}
          aria-label="TypeScript example"
        >
          <code>{`import { Memoraft } from "./src/index.js"

const raft = new Memoraft()
const id = raft.createConversation("sam")

await raft.add([
  { role: "user", content: "My dog is called Milo." },
  { role: "assistant", content: "Hi, Milo!" }
], id)

const { results } = await raft.search("pets", id)
raft.close()`}</code>
        </pre>
        <p className="mb-4.5 max-w-none">
          Use OpenAI or OpenRouter for extraction and embeddings. When a fact
          changes, the model can update or replace the old memory.
        </p>
        <a
          className="text-link underline underline-offset-4"
          href={repo + "#quick-start"}
        >
          Get started with TypeScript ↗
        </a>
      </section>
      <footer className="mx-auto flex w-narrow items-center gap-5 pb-11 pt-22 text-sm max-md:gap-3 max-md:text-xs">
        <a className="text-link underline underline-offset-4" href={repo}>
          GitHub ↗
        </a>
        <a
          className="text-link underline underline-offset-4"
          href={repo + "#api-reference"}
        >
          API reference ↗
        </a>
        <a className="ml-auto text-link underline underline-offset-4" href="#">
          Back to top ↑
        </a>
      </footer>
    </main>
  );
}

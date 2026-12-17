import { repo } from "@/lib/repo";

const EXAMPLE = `import { Memoraft } from "./src/index.js"

const raft = new Memoraft()
const id = raft.createConversation("sam")

await raft.add([
  { role: "user", content: "My dog is called Milo." },
  { role: "assistant", content: "Hi, Milo!" }
], id)

const { results } = await raft.search("pets", id)
raft.close()`;

export function Developers() {
  return (
    <section className="mx-auto w-narrow" id="developers">
      <h2>Keep the conversation going.</h2>
      <p className="mb-4.5 max-w-none">
        Give each conversation its own ID. Memoraft saves messages and memories
        in SQLite, so your app can reopen the same history after a restart.
      </p>
      <pre
        className="my-6 overflow-auto rounded-xl bg-field p-6 text-sm leading-7"
        tabIndex={0}
        aria-label="TypeScript example"
      >
        <code>{EXAMPLE}</code>
      </pre>
      <p className="mb-4.5 max-w-none">
        Use OpenAI or OpenRouter for extraction and embeddings. When a fact
        changes, the model can update or replace the old memory.
      </p>
      <a className="text-link" href={repo + "#quick-start"}>
        Get started with TypeScript ↗
      </a>
    </section>
  );
}

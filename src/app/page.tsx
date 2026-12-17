import { Header } from "@/components/header";
import { MemoryDemo } from "@/components/memory-demo";
import { repo } from "@/lib/repo";
import "./home.css";

export default function Home() {
  return (
    <main className="site home">
      <Header />
      <MemoryDemo />
      <section className="source" id="developers">
        <h2>Keep the conversation going.</h2>
        <p>
          Give each conversation its own ID. Memoraft saves messages and
          memories in SQLite, so your app can reopen the same history after a
          restart.
        </p>
        <pre tabIndex={0} aria-label="TypeScript example">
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
        <p>
          Use OpenAI or OpenRouter for extraction and embeddings. When a fact
          changes, the model can update or replace the old memory.
        </p>
        <a href={repo + "#quick-start"}>Get started with TypeScript ↗</a>
      </section>
      <footer>
        <a href={repo}>GitHub ↗</a>
        <a href={repo + "#api-reference"}>API reference ↗</a>
        <a href="#">Back to top ↑</a>
      </footer>
    </main>
  );
}

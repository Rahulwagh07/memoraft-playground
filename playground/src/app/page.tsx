import { Header } from "@/components/header";
import { MemoryDemo } from "@/components/memory-demo";
import { Developers } from "@/components/developers";
import { repo } from "@/lib/repo";

export default function Home() {
  return (
    <main className="min-h-svh bg-paper font-sans text-body">
      <Header />
      <MemoryDemo />
      <Developers />
      <footer className="mx-auto flex w-narrow items-center gap-5 pb-11 pt-22 text-sm max-md:gap-3 max-md:text-xs">
        <a className="text-link" href={repo}>
          GitHub ↗
        </a>
        <a className="text-link" href={repo + "#api-reference"}>
          API reference ↗
        </a>
        <a className="ml-auto text-link" href="#">
          Back to top ↑
        </a>
      </footer>
    </main>
  );
}

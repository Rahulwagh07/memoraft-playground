"use client";
import Link from "next/link";
import { Pip } from "./pip";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { repo } from "@/lib/repo";
export function Github() {
  return (
    <svg
      aria-hidden
      width="19"
      height="19"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.14c-3.21.7-3.89-1.36-3.89-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05a4.5 4.5 0 0 1 1.19 3.1c0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.16c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7" />
    </svg>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          e.currentTarget
            .querySelector<HTMLButtonElement>("[aria-expanded]")
            ?.focus();
        }
      }}
      className="mx-auto flex h-14 w-full items-center justify-between px-5 text-sm"
    >
      <Link
        className="flex items-center gap-2 text-xl font-medium tracking-tight text-ink"
        href="/"
      >
        <Pip />
        memoraft
      </Link>
      <nav
        className={`ml-auto mr-6 hidden items-center gap-8 md:flex ${
          open
            ? "max-md:absolute max-md:right-0 max-md:top-full max-md:z-10 max-md:grid max-md:w-full max-md:gap-4 max-md:rounded-lg max-md:bg-field max-md:p-6 max-md:animate-enter"
            : ""
        }`}
        onClick={() => setOpen(false)}
      >
        <Link
          className="text-body transition-opacity duration-snap hover:opacity-75"
          href="/#how"
        >
          how it works
        </Link>
        <Link
          className="text-body transition-opacity duration-snap hover:opacity-75"
          href="/playground"
        >
          playground
        </Link>
        <a
          className="flex items-center gap-2 text-body transition-opacity duration-snap hover:opacity-75"
          href={repo + "#api-reference"}
        >
          docs <ArrowUpRight size={15} />
        </a>
      </nav>
      <div className="flex items-center gap-2">
        <Button
          aria-label="Toggle dark mode"
          aria-pressed={dark}
          variant="ghost"
          size="icon"
          onClick={() => {
            document.documentElement.classList.toggle("dark");
            setDark(!dark);
            try {
              localStorage.setItem("raft-theme", dark ? "light" : "dark");
            } catch {
              /* session only */
            }
          }}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
        <Button asChild size="sm" className="hidden md:inline-flex">
          <a href={repo}>
            <Github />
            GitHub <ArrowUpRight size={15} />
          </a>
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="md:hidden"
          aria-expanded={open}
          aria-label="Navigation"
          onClick={(e) => {
            const first = e.currentTarget
              .closest("header")
              ?.querySelector<HTMLAnchorElement>("nav a");
            if (!open) requestAnimationFrame(() => first?.focus());
            setOpen(!open);
          }}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
    </header>
  );
}

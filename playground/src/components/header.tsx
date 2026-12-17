"use client";
import Link from "next/link";
import { Pip } from "./pip";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Github } from "./github";
import { repo } from "@/lib/repo";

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
      className="relative mx-auto flex h-14 w-full max-w-stage items-center justify-between px-5 text-sm"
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
            ? "max-md:absolute max-md:top-full max-md:left-5 max-md:right-5 max-md:z-10 max-md:m-0 max-md:grid max-md:gap-4 max-md:rounded-lg max-md:bg-field max-md:p-6 max-md:animate-enter"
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

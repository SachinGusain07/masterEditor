"use client";
import { useState, useEffect, useRef } from "react";
import { track } from "./services";
import {
  Search,
  Moon,
  Sun,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  LayoutGrid,
} from "lucide-react";
import { match, icons } from "./registry";
export function Finder({ modal = false }: { modal?: boolean }) {
  const [q, set] = useState(""),
    [active, select] = useState(0),
    [open, toggle] = useState(modal);
  const list = match(q);
  return (
    <div
      className="finder"
      onBlur={(e) => {
        if (!modal && !e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <div className="field">
        <Search />
        <input
          aria-label="Search tools"
          placeholder="Search tools, e.g. compress to 20 KB"
          value={q}
          onFocus={() => {
            track("search");
            toggle(true);
          }}
          onChange={(e) => {
            set(e.target.value);
            select(0);
            toggle(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") toggle(false);
            if (e.key === "Enter" && list[active])
              location.href = list[active].url;
            if (e.key.startsWith("Arrow") && list.length) {
              e.preventDefault();
              toggle(true);
              const i =
                (active + (e.key === "ArrowDown" ? 1 : -1) + list.length) %
                list.length;
              select(i);
              e.currentTarget.parentElement?.nextElementSibling?.children[
                i
              ]?.scrollIntoView({ block: "nearest" });
            }
          }}
        />
        {!modal && <kbd>Ctrl K</kbd>}
      </div>
      {open && (
        <div className="results">
          {list.map((t, i) => {
            const Icon = icons[t.icon];
            return (
              <a
                className={active === i ? "selected" : ""}
                href={t.url}
                key={t.id}
              >
                <Icon size={19} />
                {t.name}
                <ArrowRight size={16} />
              </a>
            );
          })}
          {!list.length && (
            <p role="status">No matching tools. Try “resize”.</p>
          )}
        </div>
      )}
    </div>
  );
}
export function Brand() {
  return (
    <a className="brand" href="/">
      <img width="37" height="37" src="/icon.svg" alt="" />
      Master<span>Editor</span>
    </a>
  );
}
export default function Nav() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, set] = useState(false),
    [dark, theme] = useState(false);
  function show(s: boolean) {
    set(s);
    dialog.current?.showModal();
    requestAnimationFrame(() =>
      dialog.current?.querySelector("input")?.focus(),
    );
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        show(true);
      }
    };
    document.addEventListener("keydown", key);
    requestAnimationFrame(() =>
      theme(document.documentElement.classList.contains("dark")),
    );
    return () => document.removeEventListener("keydown", key);
  }, []);
  const links = (
    <>
      <a href="/" className="homeLink">
        Home
      </a>
      <a href="/image">Image Tools</a>
      <a href="/pdf">PDF Tools</a>
      <a href="/exam">Exam Tools</a>
      <a href="/#guides">Guides</a>
    </>
  );
  return (
    <header>
      <div className="wrap bar">
        <Brand />
        <nav>
          {links}
          <details>
            <summary>
              All Tools <ChevronDown size={15} />
            </summary>
            <div className="dropdown">
              <a href="/master-editor">Master Editor</a>
              <a href="/#tools">Browse all tools</a>
              {links}
            </div>
          </details>
        </nav>
        <div className="actions">
          <a
            className="quickMaster"
            href="/master-editor"
            aria-label="Open Master Editor"
          >
            <LayoutGrid size={16} />
            Editor
          </a>
          <button aria-label="Open search" onClick={() => show(true)}>
            <Search />
          </button>
          <button
            aria-label="Toggle theme"
            onClick={() => {
              document.documentElement.classList.toggle("dark");
              theme(!dark);
              localStorage.theme = dark ? "light" : "dark";
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <a className="btn desktop" href="/master-editor">
            <LayoutGrid size={17} />
            Master Editor
          </a>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => show(false)}
          >
            <Menu />
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-label={search ? "Tool search" : "Navigation"}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
          {search ? (
            <Finder modal />
          ) : (
            <div className="links" onClick={() => dialog.current?.close()}>
              <a href="/master-editor">Master Editor</a>
              {links}
              <a href="/#tools" onClick={() => dialog.current?.close()}>
                All Tools
              </a>
            </div>
          )}
        </div>
      </dialog>
    </header>
  );
}

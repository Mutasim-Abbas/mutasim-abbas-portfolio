"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  INTRO,
  LINKS,
  SKILL_GROUPS,
  SPOKEN_LANGUAGES,
  STAR_PROJECTS,
} from "@/lib/content";
import { APPS, type AppId } from "@/lib/desktop";

type Line = { input: boolean; text: string };

const HELP = [
  "whoami     who this is",
  "skills     languages and tools",
  "projects   what I have built",
  "contact    where to reach me",
  "open <app> " + APPS.map((app) => app.id).join(", "),
  "date       the time here",
  "clear      empty the screen",
].join("\n");

const WELCOME: Line[] = [
  { input: false, text: "mutasim@portfolio — type `help` and press Enter." },
];

type TerminalProps = {
  onOpen: (id: AppId) => void;
};

/**
 * A small shell over the same content the showcase reads. Every answer comes
 * from lib/content.ts, so it cannot drift from the rest of the site.
 */
export function Terminal({ onOpen }: TerminalProps) {
  const [lines, setLines] = useState<Line[]>(WELCOME);
  const [value, setValue] = useState("");
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Keep the newest line in view.
  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  const answer = (command: string): string => {
    const [name, argument] = command.toLowerCase().split(/\s+/);
    switch (name) {
      case "help":
        return HELP;
      case "whoami":
        return `Mutasim Abbas\n${INTRO}`;
      case "skills":
        return [
          ...SKILL_GROUPS.map(
            (group) =>
              `${group.label.padEnd(10)} ${group.items
                .map((item) => item.name)
                .join(", ")}`
          ),
          `${"SPOKEN".padEnd(10)} ${SPOKEN_LANGUAGES.map(
            (language) => `${language.name} (${language.level})`
          ).join(", ")}`,
        ].join("\n");
      case "projects":
        return STAR_PROJECTS.map(
          (project) => `${project.name.padEnd(13)} ${project.category}`
        ).join("\n");
      case "contact":
        return `email     ${LINKS.email}\ngithub    ${LINKS.github}\nlinkedin  ${LINKS.linkedin}`;
      case "date":
        return new Date().toString();
      case "open": {
        const app = APPS.find((candidate) => candidate.id === argument);
        if (!app) return `open: no app called "${argument ?? ""}". Try \`help\`.`;
        onOpen(app.id);
        return `opening ${app.label}…`;
      }
      default:
        return `${name}: command not found. Try \`help\`.`;
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const command = value.trim();
    setValue("");
    if (!command) return;
    if (command.toLowerCase() === "clear") {
      setLines([]);
      return;
    }
    // Run the command first: `open` changes the desktop's state, and that must
    // not happen inside this component's own state updater.
    const output = answer(command);
    setLines((previous) => [
      ...previous,
      { input: true, text: command },
      { input: false, text: output },
    ]);
  };

  return (
    <div
      ref={screen}
      className="os-term"
      onClick={() => input.current?.focus()}
    >
      {lines.map((line, index) => (
        <p key={index} className={line.input ? "is-in" : undefined}>
          {line.text}
        </p>
      ))}
      <form onSubmit={submit}>
        <input
          ref={input}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Terminal command"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </form>
    </div>
  );
}

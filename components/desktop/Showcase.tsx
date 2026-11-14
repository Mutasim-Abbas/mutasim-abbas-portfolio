"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Github, Instagram, Linkedin, Mail } from "lucide-react";
import {
  ABOUT_PARAGRAPHS,
  INTRO,
  LINKS,
  SKILL_GROUPS,
  SMALL_PROJECTS,
  SPOKEN_LANGUAGES,
  STAR_PROJECTS,
  withBase,
} from "@/lib/content";
import { PROJECT_APPS, type AppId } from "@/lib/desktop";

const PAGES = ["home", "about", "skills", "projects", "contact"] as const;
type Page = (typeof PAGES)[number];

/** The site copy marks one phrase with braces for emphasis; here it is plain. */
const plain = (text: string) => text.replace(/[{}]/g, "");

const [ABOUT_LEAD, ...ABOUT_REST] = ABOUT_PARAGRAPHS.map(plain);

/** The window that belongs to a star project, if it has one. */
const appFor = (projectName: string) =>
  (Object.keys(PROJECT_APPS) as AppId[]).find(
    (id) => PROJECT_APPS[id] === projectName
  );

type ShowcaseProps = {
  onOpen: (id: AppId) => void;
};

/**
 * The portfolio as a windowed app: a sidebar of five sections on the left and
 * one page at a time on the right. All of it is the same content as /site,
 * read from lib/content.ts.
 */
export function Showcase({ onOpen }: ShowcaseProps) {
  const [page, setPage] = useState<Page>("home");
  const scroller = useRef<HTMLDivElement>(null);

  const go = (next: Page) => {
    setPage(next);
    scroller.current?.scrollTo({ top: 0 });
  };

  return (
    <div className="os-showcase">
      <nav className="os-side" aria-label="Showcase sections">
        <p className="os-side-name">
          Mutasim
          <br />
          Abbas
        </p>
        <p className="os-side-sub">Showcase &rsquo;26</p>
        <ul>
          {PAGES.map((name) => (
            <li key={name}>
              <button
                type="button"
                aria-current={page === name ? "page" : undefined}
                onClick={() => go(name)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div ref={scroller} className="os-page">
        {page === "home" && (
          <div className="os-doc os-home">
            <p className="os-eyebrow">Software Engineering Student</p>
            <h1 className="os-welcome">Mutasim Abbas</h1>
            <p>{INTRO}</p>
            <p className="os-row" style={{ justifyContent: "center" }}>
              {PAGES.slice(1).map((name) => (
                <button
                  key={name}
                  type="button"
                  className="os-btn"
                  onClick={() => go(name)}
                >
                  {name}
                </button>
              ))}
            </p>
          </div>
        )}

        {page === "about" && (
          <article className="os-doc">
            <h1 className="os-welcome">Welcome</h1>
            <h2>I&rsquo;m Mutasim Abbas</h2>
            <p>{ABOUT_LEAD}</p>
            <p>
              Thanks for sitting down at my desk. Everything on this screen is
              real and clickable — open a project, or type{" "}
              <code>help</code> in the terminal.
            </p>

            <div className="os-callout">
              <Github aria-hidden />
              <div>
                <strong>Looking for my code?</strong>
                <a href={LINKS.github} target="_blank" rel="noopener noreferrer">
                  It is all on GitHub.
                </a>
              </div>
            </div>

            <h3>About me</h3>
            {ABOUT_REST.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}

            <figure className="os-figure" style={{ maxWidth: "22em" }}>
              <img
                src={withBase("/portrait.jpg")}
                alt="Portrait of Mutasim Abbas in a dark suit and tie"
                loading="lazy"
              />
              <figcaption>Me, 2026.</figcaption>
            </figure>
          </article>
        )}

        {page === "skills" && (
          <article className="os-doc">
            <p className="os-eyebrow">What I work with</p>
            <h2>Skills</h2>
            {SKILL_GROUPS.map((group) => (
              <section key={group.label}>
                <h3>{group.label.toLowerCase()}</h3>
                <ul className="os-list">
                  {group.items.map((item) => (
                    <li key={item.name}>
                      <span className="os-glyph">{item.glyph}</span>
                      <span>{item.name}</span>
                      <span>{item.level ?? "built with"}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <section>
              <h3>spoken</h3>
              <ul className="os-list">
                {SPOKEN_LANGUAGES.map((language) => (
                  <li key={language.name}>
                    <span className="os-glyph">Aa</span>
                    <span>{language.name}</span>
                    <span>{language.level}</span>
                  </li>
                ))}
              </ul>
            </section>
          </article>
        )}

        {page === "projects" && (
          <article className="os-doc">
            <p className="os-eyebrow">Things I have built</p>
            <h2>Projects</h2>
            {STAR_PROJECTS.map((project) => {
              const app = appFor(project.name);
              return (
                <section key={project.name} className="os-card">
                  <p className="os-eyebrow">
                    {project.index} — {project.category}
                  </p>
                  <h4>{project.name}</h4>
                  <p>{project.pitch}</p>
                  <dl className="os-stats">
                    {project.metrics.map((metric) => (
                      <div key={metric.label}>
                        <dt>{metric.value}</dt>
                        <dd>{metric.label}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="os-row">
                    {app && (
                      <button
                        type="button"
                        className="os-btn"
                        onClick={() => onOpen(app)}
                      >
                        Open window
                      </button>
                    )}
                    {project.liveUrl && (
                      <a
                        className="os-btn"
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live <ArrowUpRight aria-hidden />
                      </a>
                    )}
                    <a
                      className="os-btn"
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github aria-hidden /> Source
                    </a>
                  </p>
                </section>
              );
            })}

            <h3>Smaller, with a team</h3>
            <ul className="os-list">
              {SMALL_PROJECTS.map((project) => (
                <li key={project.title} style={{ gridTemplateColumns: "1fr" }}>
                  <span>
                    <strong>{project.title}.</strong> {project.description}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        )}

        {page === "contact" && (
          <article className="os-doc">
            <p className="os-eyebrow">Say hello</p>
            <h2>Contact</h2>
            <p>
              The fastest way to reach me is email. I am open to internships,
              junior roles and interesting projects.
            </p>
            <div className="os-callout">
              <Mail aria-hidden />
              <div>
                <strong>Write to me</strong>
                <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
              </div>
            </div>
            <p className="os-row">
              <a
                className="os-btn"
                href={LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github aria-hidden /> GitHub
              </a>
              <a
                className="os-btn"
                href={LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Linkedin aria-hidden /> LinkedIn
              </a>
              <a
                className="os-btn"
                href={LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram aria-hidden /> Instagram
              </a>
            </p>
          </article>
        )}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import {
  Apple,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  FileText,
  IdCard,
  LogOut,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import { Credits } from "@/components/desktop/Credits";
import { ProjectApp } from "@/components/desktop/ProjectApp";
import { Showcase } from "@/components/desktop/Showcase";
import { Terminal } from "@/components/desktop/Terminal";
import { Window } from "@/components/desktop/Window";
import { STAR_PROJECTS } from "@/lib/content";
import {
  activeWindow,
  APP_BY_ID,
  APPS,
  desktopReducer,
  INITIAL_DESKTOP,
  PROJECT_APPS,
  type AppId,
} from "@/lib/desktop";
import { PLAIN_SITE_PATH, STAND_MESSAGE } from "@/lib/entrance";
import { useClock } from "@/lib/useClock";

const ICONS: Record<AppId, LucideIcon> = {
  showcase: IdCard,
  vissort: BarChart3,
  modus: Apple,
  lumina: BookOpen,
  terminal: SquareTerminal,
  credits: FileText,
};

/**
 * The desktop on the monitor (§14): icons down the left, windows in the
 * middle, a taskbar along the bottom. It is an ordinary page at /desktop; the
 * 3D entrance frames it, and it also works opened on its own.
 */
export function Desktop() {
  const [windows, dispatch] = useReducer(desktopReducer, INITIAL_DESKTOP);
  const [menuOpen, setMenuOpen] = useState(false);
  // Only offer "stand up" when there is a room around this page to stand in.
  const [framed, setFramed] = useState(false);
  const time = useClock();
  const active = activeWindow(windows);

  useEffect(() => setFramed(window.parent !== window), []);

  const open = useCallback((id: AppId) => {
    dispatch({ type: "open", id });
    setMenuOpen(false);
  }, []);

  const standUp = () => {
    setMenuOpen(false);
    window.parent.postMessage(STAND_MESSAGE, window.location.origin);
  };

  const render = (id: AppId) => {
    if (id === "showcase") return <Showcase onOpen={open} />;
    if (id === "terminal") return <Terminal onOpen={open} />;
    if (id === "credits") return <Credits />;
    const project = STAR_PROJECTS.find((p) => p.name === PROJECT_APPS[id]);
    return project ? <ProjectApp project={project} /> : null;
  };

  return (
    <div className="os-root">
      <main className="os-area" onPointerDown={() => setMenuOpen(false)}>
        <ul className="os-icons">
          {APPS.map((app) => {
            const Icon = ICONS[app.id];
            return (
              <li key={app.id}>
                <button
                  type="button"
                  className="os-icon"
                  onClick={() => open(app.id)}
                >
                  <span className="os-icon-tile">
                    <Icon aria-hidden />
                  </span>
                  <span className="os-icon-label">{app.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {windows.map((state, index) => (
          <Window
            key={state.id}
            app={APP_BY_ID[state.id]}
            state={state}
            active={state.id === active}
            zIndex={10 + index}
            dispatch={dispatch}
          >
            {render(state.id)}
          </Window>
        ))}
      </main>

      <footer className="os-taskbar">
        {menuOpen && (
          <div className="os-menu">
            {APPS.map((app) => {
              const Icon = ICONS[app.id];
              return (
                <button key={app.id} type="button" onClick={() => open(app.id)}>
                  <Icon aria-hidden /> {app.label}
                </button>
              );
            })}
            <hr />
            <a href={PLAIN_SITE_PATH} target="_top">
              <ArrowUpRight aria-hidden /> Plain site
            </a>
            {framed && (
              <button type="button" onClick={standUp}>
                <LogOut aria-hidden /> Stand up
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          className="os-key os-start"
          aria-expanded={menuOpen}
          aria-haspopup="true"
          onClick={() => setMenuOpen((value) => !value)}
        >
          MA<b>.</b> Menu
        </button>

        <div className="os-tasks">
          {/* Taskbar order follows the app list, not the stacking order, so
              the buttons do not shuffle every time a window is focused. */}
          {APPS.filter((app) => windows.some((w) => w.id === app.id)).map(
            (app) => (
              <button
                key={app.id}
                type="button"
                className={`os-key${app.id === active ? " is-active" : ""}`}
                onClick={() =>
                  app.id === active
                    ? dispatch({ type: "minimize", id: app.id })
                    : open(app.id)
                }
              >
                {app.label}
              </button>
            )
          )}
        </div>

        {time && <time className="os-clock">{time}</time>}
      </footer>
    </div>
  );
}

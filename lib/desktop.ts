/**
 * The desktop shown on the monitor of the 3D entrance: which apps exist, and
 * the state of their windows. Spec: docs/DESIGN.md §14.
 */
import { withBase } from "@/lib/content";

export const DESKTOP_PATH = withBase("/desktop");

export type AppId =
  | "showcase"
  | "vissort"
  | "modus"
  | "lumina"
  | "terminal"
  | "credits";

export type AppMeta = {
  id: AppId;
  /** Shown in the title bar. */
  title: string;
  /** Shown under the desktop icon and on the taskbar. */
  label: string;
  /** Default position and size, in percent of the desktop area. */
  x: number;
  y: number;
  w: number;
  h: number;
};

export const APPS: AppMeta[] = [
  { id: "showcase", title: "Mutasim Abbas — Showcase 2026", label: "Showcase", x: 10, y: 3, w: 84, h: 90 },
  { id: "vissort", title: "VisSort", label: "VisSort", x: 20, y: 8, w: 60, h: 80 },
  { id: "modus", title: "Modus", label: "Modus", x: 24, y: 11, w: 60, h: 80 },
  { id: "lumina", title: "Lumina Study", label: "Lumina", x: 28, y: 14, w: 60, h: 80 },
  { id: "terminal", title: "Terminal — mutasim@portfolio", label: "Terminal", x: 34, y: 18, w: 48, h: 60 },
  { id: "credits", title: "Credits", label: "Credits", x: 40, y: 12, w: 42, h: 70 },
];

export const APP_BY_ID = Object.fromEntries(
  APPS.map((app) => [app.id, app])
) as Record<AppId, AppMeta>;

/** Which window shows which star project, by the name used in lib/content.ts. */
export const PROJECT_APPS: Partial<Record<AppId, string>> = {
  vissort: "VisSort",
  modus: "Modus",
  lumina: "Lumina Study",
};

export type WindowState = {
  id: AppId;
  minimized: boolean;
  maximized: boolean;
  /** Top-left corner, in percent of the desktop area. */
  x: number;
  y: number;
};

/** Open windows, back to front: the last one is on top. */
export type DesktopState = WindowState[];

export type DesktopAction =
  | { type: "open"; id: AppId }
  | { type: "close"; id: AppId }
  | { type: "focus"; id: AppId }
  | { type: "minimize"; id: AppId }
  | { type: "toggleMaximize"; id: AppId }
  | { type: "move"; id: AppId; x: number; y: number };

/** The showcase is already open when the visitor sits down. */
export const INITIAL_DESKTOP: DesktopState = [
  { id: "showcase", minimized: false, maximized: false, x: 10, y: 3 },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** Moves one window to the front, applying `patch` to it on the way. */
function raise(
  state: DesktopState,
  id: AppId,
  patch: Partial<WindowState> = {}
): DesktopState {
  const found = state.find((w) => w.id === id);
  if (!found) return state;
  return [...state.filter((w) => w.id !== id), { ...found, ...patch }];
}

export function desktopReducer(
  state: DesktopState,
  action: DesktopAction
): DesktopState {
  switch (action.type) {
    case "open": {
      if (state.some((w) => w.id === action.id)) {
        return raise(state, action.id, { minimized: false });
      }
      const { x, y } = APP_BY_ID[action.id];
      return [
        ...state,
        { id: action.id, minimized: false, maximized: false, x, y },
      ];
    }
    case "close":
      return state.filter((w) => w.id !== action.id);
    case "focus":
      return raise(state, action.id);
    case "minimize":
      return state.map((w) =>
        w.id === action.id ? { ...w, minimized: true } : w
      );
    case "toggleMaximize": {
      const current = state.find((w) => w.id === action.id);
      return raise(state, action.id, { maximized: !current?.maximized });
    }
    case "move": {
      // Keep at least a strip of the title bar on screen so a window can
      // always be grabbed again.
      const { w } = APP_BY_ID[action.id];
      return state.map((win) =>
        win.id === action.id
          ? {
              ...win,
              x: clamp(action.x, 12 - w, 92),
              y: clamp(action.y, 0, 90),
            }
          : win
      );
    }
  }
}

/** The window that has focus: the front-most one that is not minimised. */
export function activeWindow(state: DesktopState): AppId | null {
  for (let i = state.length - 1; i >= 0; i--) {
    if (!state[i].minimized) return state[i].id;
  }
  return null;
}

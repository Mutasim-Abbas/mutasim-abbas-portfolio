"use client";

import { useRef } from "react";
import type { Dispatch, PointerEvent, ReactNode } from "react";
import type { AppMeta, DesktopAction, WindowState } from "@/lib/desktop";

type WindowProps = {
  app: AppMeta;
  state: WindowState;
  /** Whether this is the focused window. */
  active: boolean;
  zIndex: number;
  dispatch: Dispatch<DesktopAction>;
  children: ReactNode;
};

/**
 * One window: a title bar that drags, three controls, and a scrolling body.
 * Position and size are percentages of the desktop area, so windows keep their
 * place when the frame is a different size.
 */
export function Window({
  app,
  state,
  active,
  zIndex,
  dispatch,
  children,
}: WindowProps) {
  const drag = useRef<{
    pointerX: number;
    pointerY: number;
    x: number;
    y: number;
    areaWidth: number;
    areaHeight: number;
  } | null>(null);

  const startDrag = (event: PointerEvent<HTMLElement>) => {
    if (state.maximized) return;
    if ((event.target as HTMLElement).closest("button")) return;
    const area = event.currentTarget.closest(".os-area");
    if (!area) return;
    const { width, height } = area.getBoundingClientRect();
    drag.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      x: state.x,
      y: state.y,
      areaWidth: width,
      areaHeight: height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    dispatch({
      type: "move",
      id: app.id,
      x: d.x + ((event.clientX - d.pointerX) / d.areaWidth) * 100,
      y: d.y + ((event.clientY - d.pointerY) / d.areaHeight) * 100,
    });
  };

  const endDrag = () => {
    drag.current = null;
  };

  return (
    <section
      className={`os-window${active ? " is-active" : ""}${
        state.maximized ? " is-max" : ""
      }`}
      style={
        state.maximized
          ? { zIndex }
          : {
              left: `${state.x}%`,
              top: `${state.y}%`,
              width: `${app.w}%`,
              height: `${app.h}%`,
              zIndex,
            }
      }
      aria-label={app.title}
      // Minimised windows stay mounted so they keep their page and scroll.
      hidden={state.minimized}
      onPointerDownCapture={() => {
        if (!active) dispatch({ type: "focus", id: app.id });
      }}
    >
      <header
        className="os-titlebar"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={() => dispatch({ type: "toggleMaximize", id: app.id })}
      >
        <span className="os-title">{app.title}</span>
        <span className="os-controls">
          <button
            type="button"
            aria-label={`Minimise ${app.label}`}
            onClick={() => dispatch({ type: "minimize", id: app.id })}
          >
            _
          </button>
          <button
            type="button"
            aria-label={`${state.maximized ? "Restore" : "Maximise"} ${app.label}`}
            onClick={() => dispatch({ type: "toggleMaximize", id: app.id })}
          >
            {state.maximized ? "❐" : "□"}
          </button>
          <button
            type="button"
            aria-label={`Close ${app.label}`}
            onClick={() => dispatch({ type: "close", id: app.id })}
          >
            ×
          </button>
        </span>
      </header>
      <div className="os-body">{children}</div>
    </section>
  );
}

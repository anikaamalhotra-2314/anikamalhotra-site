"use client";

import { useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";

// Generic props bag, not typed against this file's own internals, so
// WordDoc/PhotoBooth/ClockWidget (which each define their own title bar
// markup) can just spread it onto whichever element should be the drag
// handle without importing anything drag-specific themselves.
export type DragHandleProps = {
  onPointerDown: (e: ReactPointerEvent) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerUp: (e: ReactPointerEvent) => void;
  onPointerCancel: (e: ReactPointerEvent) => void;
  style: CSSProperties;
  // Browsers make <img> elements natively draggable (the browser's own
  // drag-to-save/drag-to-a-new-tab gesture), which fights our pointer-based
  // dragging for exactly the elements most likely to need it. Harmless on
  // the title-bar <div> handles, which aren't natively draggable anyway.
  draggable: false;
};

// Bounds are captured once, at pointer-down, as a clamp range on the offset
// itself (not on the raw screen rect) — that keeps onPointerMove a single
// cheap clamp instead of a getBoundingClientRect() + arithmetic pass on
// every pointer event.
type DragStart = {
  x: number;
  y: number;
  ox: number;
  oy: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), Math.max(min, max));

// Wraps one home-page element to make it click-and-drag repositionable.
// The handle is deliberately NOT the whole element: for the fake app
// windows (WordDoc, PhotoBooth, ClockWidget) it's just their title bar,
// the same place a real OS window gets dragged from — attaching drag
// listeners to the whole card would intercept clicks meant for WordDoc's
// text/toolbar, PhotoBooth's shutter button, etc. Plain images pass the
// same handle props straight onto themselves since they have no interior
// controls to protect.
//
// Drag-in-progress state lives in useState, not a ref: the handle props
// get threaded through a render-prop call (children(...)), and a closure
// that reads a ref's .current can't be verified safe to only run outside
// render — plain state keeps every handler's closure just reading normal
// render-scoped values instead.
export default function Draggable({
  className,
  children,
}: {
  className?: string;
  children: (handleProps: DragHandleProps, dragging: boolean) => ReactNode;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<DragStart | null>(null);

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = elRef.current;
    // rect already reflects the current offset (it's a live measurement of
    // the transformed element), so it anchors the clamp range to exactly
    // where the element is right now, not to its untransformed layout
    // position.
    const rect = el?.getBoundingClientRect();
    // Clamp on the *offset*, derived from where the element currently sits:
    // screenLeft = rect.left + (nextOffsetX - offset.x), and we want
    // screenLeft to stay within [0, innerWidth - rect.width] — solved for
    // nextOffsetX. Kept to fully on-screen, not just partially: the drag
    // handle (e.g. WordDoc's title bar) is only ever part of this rect, not
    // centered in it, so letting any of the rect go off-screen risks pushing
    // the one grabbable part out of reach with the rest of the card still
    // visible below/beside it.
    const minX = rect ? offset.x - rect.left : -Infinity;
    const maxX = rect
      ? offset.x + (window.innerWidth - rect.left - rect.width)
      : Infinity;
    const minY = rect ? offset.y - rect.top : -Infinity;
    const maxY = rect
      ? offset.y + (window.innerHeight - rect.top - rect.height)
      : Infinity;
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
      minX,
      maxX,
      minY,
      maxY,
    });
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!dragStart) return;
    setOffset({
      x: clamp(
        dragStart.ox + (e.clientX - dragStart.x),
        dragStart.minX,
        dragStart.maxX
      ),
      y: clamp(
        dragStart.oy + (e.clientY - dragStart.y),
        dragStart.minY,
        dragStart.maxY
      ),
    });
  };

  const endDrag = () => setDragStart(null);
  const dragging = dragStart !== null;

  return (
    <div
      ref={elRef}
      className={className}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        zIndex: dragging ? 50 : undefined,
      }}
    >
      {children(
        {
          onPointerDown,
          onPointerMove,
          onPointerUp: endDrag,
          onPointerCancel: endDrag,
          style: {
            // touch-action: none stops the browser from also trying to
            // scroll/pan the page with the same touch that's dragging.
            touchAction: "none",
            // A plain inline style, not a cursor-* class: the site overrides
            // any class matching [class*="cursor-"] back to the custom dot
            // cursor (globals.css) precisely so it stays consistent
            // everywhere else, but inline styles aren't caught by that
            // selector at all and win the cascade regardless, which is
            // exactly what a deliberate exception like this one needs.
            cursor: dragging ? "grabbing" : "grab",
          },
          draggable: false,
        },
        dragging
      )}
    </div>
  );
}

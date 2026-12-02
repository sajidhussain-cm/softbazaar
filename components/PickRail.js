"use client";
import { useRef } from "react";

// Featured "Pick Rail" (owner pick F2, 2026-12-02): one horizontal
// scroll-snap rail of rich vertical cards in place of the old
// two-column row panel — the shelf costs no vertical scroll at all.
// The cards are server-rendered children (they carry the shared tile,
// badge and gateway-button logic); this shell owns only the section
// frame, the prev/next arrows, and mouse drag-to-scroll. Touch and
// trackpad use the rail's native overflow; the scrollbar is hidden.
export default function PickRail({ count, children }) {
  const railRef = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);

  const scrollBy = (dir) => {
    railRef.current?.scrollBy({ left: dir * 516, behavior: "smooth" });
  };

  // Mouse drag-to-scroll. Past a small movement threshold the gesture
  // counts as a drag, and the click it ends with is swallowed (capture
  // phase) so a card never opens mid-drag.
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: railRef.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) d.moved = true;
    if (d.moved) railRef.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    if (drag.current?.moved) suppressClick.current = true;
    drag.current = null;
  };
  const onClickCapture = (e) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <section className="shelf wrap" id="featured">
      <div className="shelf-head">
        <h2>Featured</h2>
        <span className="count">
          {count} {count === 1 ? "title" : "titles"}
        </span>
        <span className="rail-nav">
          <button
            type="button"
            className="rail-arrow"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll featured back"
          >
            ‹
          </button>
          <button
            type="button"
            className="rail-arrow"
            onClick={() => scrollBy(1)}
            aria-label="Scroll featured forward"
          >
            ›
          </button>
        </span>
      </div>
      <div className="rail-zone">
        <div
          className="rail"
          ref={railRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={onClickCapture}
          onDragStart={(e) => e.preventDefault()}
        >
          {children}
        </div>
        <span className="rail-fade l" aria-hidden="true" />
        <span className="rail-fade r" aria-hidden="true" />
      </div>
    </section>
  );
}

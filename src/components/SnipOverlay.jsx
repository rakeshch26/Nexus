import { useEffect, useState } from "react";
import styled from "styled-components";

// Transparent overlay — user sees live content beneath while drawing a selection.
// The Selection's box-shadow dims everything outside the chosen area.
const Cover = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  cursor: crosshair;
  user-select: none;
`;

const Selection = styled.div`
  position: absolute;
  border: 2px solid #E8C36B;
  box-shadow: 0 0 0 10000px rgba(0, 0, 0, 0.5);
  pointer-events: none;
`;

const SizeLabel = styled.span`
  position: absolute;
  bottom: calc(100% + 6px);
  left: 0;
  padding: 2px 8px;
  background: rgba(13, 14, 17, 0.92);
  border-radius: 4px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  color: #E8C36B;
  white-space: nowrap;
`;

const Hint = styled.div`
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 16px;
  background: rgba(13, 14, 17, 0.92);
  border: 1px solid #262A33;
  border-radius: 8px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12px;
  color: #9AA0AD;
  pointer-events: none;
  white-space: nowrap;
`;

export default function SnipOverlay({ onCapture, onCancel, hint = "Drag to select an area · Esc to cancel" }) {
  const [drag, setDrag] = useState(null);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCancel]);

  function getRect(d) {
    return {
      left: Math.min(d.x1, d.x2),
      top: Math.min(d.y1, d.y2),
      width: Math.abs(d.x2 - d.x1),
      height: Math.abs(d.y2 - d.y1),
    };
  }

  function onMouseDown(e) {
    setDrag({ x1: e.clientX, y1: e.clientY, x2: e.clientX, y2: e.clientY });
  }
  function onMouseMove(e) {
    if (!drag) return;
    setDrag((d) => ({ ...d, x2: e.clientX, y2: e.clientY }));
  }
  function onMouseUp() {
    if (!drag) return;
    const rect = getRect(drag);
    setDrag(null); // clear selection so user can draw another immediately
    if (rect.width < 8 || rect.height < 8) return;
    onCapture(rect);
  }

  const rect = drag ? getRect(drag) : null;

  return (
    <Cover onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}>
      {rect && rect.width > 2 && rect.height > 2 && (
        <Selection style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}>
          <SizeLabel>{Math.round(rect.width)} × {Math.round(rect.height)}</SizeLabel>
        </Selection>
      )}
      <Hint>{hint}</Hint>
    </Cover>
  );
}

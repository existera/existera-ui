import type { MentionTarget, PopupPosition } from "../types/ExMentionType";

const WIDTH = 280;
const LIST_HEIGHT = 256;
const GAP = 8;
const EDGE = 8;

const COPIED_STYLES = [
  "direction",
  "font-family",
  "font-size",
  "font-stretch",
  "font-style",
  "font-variant",
  "font-weight",
  "letter-spacing",
  "line-height",
  "overflow-wrap",
  "padding-bottom",
  "padding-left",
  "padding-right",
  "padding-top",
  "tab-size",
  "text-align",
  "text-indent",
  "text-transform",
  "word-break",
  "word-spacing",
];

/** Where the text cursor is in the window. Browsers do not tell, so a hidden copy of the field is measured. */
function caretRect(element: MentionTarget, index: number) {
  const field = element.getBoundingClientRect();
  const multiline = element instanceof HTMLTextAreaElement;
  const styles = getComputedStyle(element);
  const mirror = document.createElement("div");
  for (const name of COPIED_STYLES) mirror.style.setProperty(name, styles.getPropertyValue(name));
  Object.assign(mirror.style, {
    position: "fixed",
    top: "0",
    left: "0",
    visibility: "hidden",
    boxSizing: "border-box",
    // Without the scrollbar, which takes room from the text.
    width: `${element.clientWidth}px`,
    whiteSpace: multiline ? "pre-wrap" : "pre",
  });

  // The text after the cursor counts too: it decides where the line wraps.
  const rest = element.value.slice(index);
  const marker = document.createElement("span");
  marker.textContent = /^\S/.test(rest) ? rest : `.${rest}`;
  mirror.append(element.value.slice(0, index), marker);
  document.body.append(mirror);
  const caret = marker.getClientRects()[0];
  mirror.remove();

  const within = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
  const left = within(field.left + element.clientLeft + caret.left - element.scrollLeft, field.left, field.right);
  // A single line is as tall as its field.
  if (!multiline) return { left, top: field.top, bottom: field.bottom };

  const offset = field.top + element.clientTop - element.scrollTop;
  return {
    left,
    top: within(offset + caret.top, field.top, field.bottom),
    bottom: within(offset + caret.bottom, field.top, field.bottom),
  };
}

/** Right above the text cursor, or below it where only that side has the room. */
export function popupPosition(element: MentionTarget, index: number): PopupPosition {
  const caret = caretRect(element, index);
  const { clientWidth, clientHeight } = document.documentElement;
  const width = Math.min(WIDTH, clientWidth - EDGE * 2);
  const roomAbove = caret.top - GAP - EDGE;
  const roomBelow = clientHeight - caret.bottom - GAP - EDGE;
  const above = roomAbove >= LIST_HEIGHT || roomAbove >= roomBelow;

  return {
    left: Math.max(EDGE, Math.min(caret.left, clientWidth - width - EDGE)),
    width,
    maxHeight: Math.min(LIST_HEIGHT, above ? roomAbove : roomBelow),
    // Held at the side of the cursor, so a short list stays next to it.
    ...(above ? { bottom: clientHeight - caret.top + GAP } : { top: caret.bottom + GAP }),
  };
}

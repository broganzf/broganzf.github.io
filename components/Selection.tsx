"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./selection.module.css";

type Box = { top: number; left: number; width: number; height: number };

/**
 * Replaces the native text highlight with design-tool chrome: one blue band per
 * selected line, plus start/end handles. Driven by `selectionchange`, the same
 * way the original does it — hovering alone does nothing.
 */
export function Selection() {
  const layerRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);

  useEffect(() => {
    const layer = layerRef.current;
    const column = layer?.parentElement;
    if (!layer || !column) return;

    let frame = 0;
    const marked = new Set<HTMLElement>();

    // Re-run the letter decode on whatever the selection just swept over. New
    // letters flash; letters that leave the selection go back to normal.
    const flashLetters = (range: Range) => {
      const hits = new Set<HTMLElement>();
      for (const letter of column.querySelectorAll<HTMLElement>("[data-glitch-word] > span")) {
        if (range.intersectsNode(letter)) hits.add(letter);
      }

      const fresh = [...hits].filter((letter) => !marked.has(letter));
      const step = fresh.length ? Math.min(12, 320 / fresh.length) : 0;

      fresh.forEach((letter, i) => {
        letter.style.setProperty("--s", `${Math.round(i * step)}ms`);
        letter.dataset.sel = "";
      });

      for (const letter of marked) {
        if (hits.has(letter)) continue;
        delete letter.dataset.sel;
        letter.style.removeProperty("--s");
      }

      marked.clear();
      hits.forEach((letter) => marked.add(letter));
    };

    const clear = () => {
      cancelAnimationFrame(frame);
      column.removeAttribute("data-selection");
      for (const letter of marked) {
        delete letter.dataset.sel;
        letter.style.removeProperty("--s");
      }
      marked.clear();
      setBoxes((previous) => (previous.length === 0 ? previous : []));
    };

    const update = () => {
      const selection = window.getSelection();

      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        clear();
        return;
      }

      const range = selection.getRangeAt(0);
      if (!column.contains(range.commonAncestorContainer)) {
        clear();
        return;
      }

      const host = column.getBoundingClientRect();

      // Collect text boxes only. `range.getClientRects()` also returns the
      // border box of the block element, which would stretch one band across
      // the whole column, so walk the text nodes instead.
      const fragment = range.cloneRange();
      const raw: DOMRect[] = [];
      const walker = document.createTreeWalker(
        fragment.commonAncestorContainer,
        NodeFilter.SHOW_TEXT,
      );

      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!fragment.intersectsNode(node)) continue;

        // Skip the visually-hidden copy of each string: it is a 1px clipped box
        // whose nowrap text still reports its full width from getClientRects().
        if ((node.parentElement?.closest(".sr-only") ?? null) !== null) continue;

        const text = node as Text;
        const start = node === fragment.startContainer ? fragment.startOffset : 0;
        const end =
          node === fragment.endContainer ? fragment.endOffset : text.textContent?.length ?? 0;
        if (end <= start) continue;

        const piece = document.createRange();
        piece.setStart(text, start);
        piece.setEnd(text, end);

        for (const rect of Array.from(piece.getClientRects())) {
          if (rect.width > 1 && rect.height > 1 && rect.width <= host.width) raw.push(rect);
        }
      }

      // The copy is split into one span per letter, so a line arrives as many
      // glyph rects. Merge rects sharing a line into one band per line.
      const lines: Box[] = [];

      for (const rect of raw) {
        const top = rect.top - host.top;
        const left = rect.left - host.left;
        const right = left + rect.width;
        const line = lines.find((candidate) => Math.abs(candidate.top - top) < 4);

        if (line) {
          const lineRight = Math.max(line.left + line.width, right);
          line.left = Math.min(line.left, left);
          line.width = lineRight - line.left;
          line.height = Math.max(line.height, rect.height);
        } else {
          lines.push({ top, left, width: rect.width, height: rect.height });
        }
      }

      lines.sort((a, b) => a.top - b.top);

      if (lines.length === 0) {
        clear();
        return;
      }

      column.setAttribute("data-selection", "");
      flashLetters(fragment);
      setBoxes(lines);
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    document.addEventListener("selectionchange", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      for (const letter of marked) {
        delete letter.dataset.sel;
        letter.style.removeProperty("--s");
      }
      marked.clear();
      document.removeEventListener("selectionchange", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      column.removeAttribute("data-selection");
    };
  }, []);

  const first = boxes[0];
  const last = boxes[boxes.length - 1];

  return (
    <div ref={layerRef} aria-hidden="true" className={styles.layer}>
      {boxes.map((box, i) => (
        <span
          key={i}
          className={styles.band}
          style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
        />
      ))}

      {first ? (
        <>
          <span
            className={`${styles.handle} ${styles.start}`}
            style={{ top: first.top, left: first.left, height: first.height }}
          />
          <span
            className={`${styles.handle} ${styles.end}`}
            style={{ top: last.top, left: last.left + last.width, height: last.height }}
          />
        </>
      ) : null}
    </div>
  );
}

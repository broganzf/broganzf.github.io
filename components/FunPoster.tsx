"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  INLINE,
  STICKERS,
  STRIP,
  TOKENS,
  type StickerId,
  type StripItem,
} from "@/app/fun/poster";
import { Selection } from "./Selection";
import styles from "./funposter.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number) => Math.round(n * 100) / 100;
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function stickerVars(
  id: StickerId,
  x: string,
  y: string,
  r: number,
  w: number,
  i: number,
): CSSProperties {
  const [nw, nh] = STICKERS[id];
  return {
    "--x": x,
    "--y": y,
    "--r": `${r}deg`,
    "--w": w,
    "--h": +(w * (nh / nw)).toFixed(3),
    "--i": i,
  } as CSSProperties;
}

function Float({
  id,
  x,
  y,
  r,
  w,
  i,
}: {
  id: StickerId;
  x: number;
  y: number;
  r: number;
  w: number;
  i: number;
}) {
  const [nw, nh] = STICKERS[id];
  return (
    <span
      data-k="f"
      data-id={id}
      data-x={x}
      data-y={y}
      data-r={r}
      data-w={w}
      className={styles.anchor}
      contentEditable={false}
    >
      <span
        data-sticker=""
        className={styles.sticker}
        style={stickerVars(id, `${x}em`, `${y}em`, r, w, i)}
      >
        <img
          src={`/fun/${id}.webp`}
          width={nw}
          height={nh}
          alt=""
          draggable={false}
          decoding="sync"
        />
      </span>
    </span>
  );
}

function Inline({ id, h, r, l, i }: { id: StickerId; h: number; r: number; l?: string; i: number }) {
  const [nw, nh] = STICKERS[id];
  return (
    <img
      data-k="i"
      data-id={id}
      data-h={h}
      data-r={r}
      className={styles.inline}
      src={`/fun/${id}.webp`}
      width={nw}
      height={nh}
      alt={l ?? ""}
      draggable={false}
      decoding="sync"
      style={{ "--h": h, "--r": `${r}deg`, "--i": i } as CSSProperties}
    />
  );
}

function Strip({ item, i }: { item: StripItem; i: number }) {
  const [nw, nh] = STICKERS[item.id];
  return (
    <span
      data-sticker=""
      data-k="p"
      data-id={item.id}
      className={styles.sticker}
      style={stickerVars(item.id, item.x, `${item.y}em`, item.r, item.w, i)}
    >
      <img src={`/fun/${item.id}.webp`} width={nw} height={nh} alt="" draggable={false} decoding="sync" />
    </span>
  );
}

type Unit = {
  top: number;
  bottom: number;
  right: number;
  line: number;
  el: HTMLElement | null;
  parts: number;
  space: boolean;
};

type Measured = {
  units: Unit[];
  lines: { top: number; bottom: number; start: number; end: number }[];
  cuts: { el: HTMLElement; start: number; parts: number }[];
  fontSize: number;
  docTop: number;
  width: number;
  height: number;
};

function measure(p: HTMLParagraphElement): Measured {
  // Everything is measured relative to the paragraph's own box: the reveal
  // rectangle and the caret live in page coordinates and must not care where
  // the page happens to be scrolled to.
  const box = p.getBoundingClientRect();
  const docTop = box.top + window.scrollY;
  const fontSize = parseFloat(getComputedStyle(p).fontSize);
  const units: Unit[] = [];
  const cuts: Measured["cuts"] = [];
  const range = document.createRange();

  const pushCut = (el: HTMLElement, parts: number) => {
    const r = el.getBoundingClientRect();
    cuts.push({ el, start: units.length, parts });
    for (let i = 0; i < parts; i += 1) {
      units.push({
        top: r.top - box.top,
        bottom: r.bottom - box.top,
        right: (parts === 1 ? r.right : r.left + ((i + 1) / parts) * r.width) - box.left,
        line: 0,
        el,
        parts,
        space: false,
      });
    }
  };

  const walk = (node: Node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) {
        const tn = child as Text;
        for (let i = 0; i < tn.length; i += 1) {
          range.setStart(tn, i);
          range.setEnd(tn, i + 1);
          const r = range.getBoundingClientRect();
          units.push({
            top: r.top - box.top,
            bottom: r.bottom - box.top,
            right: r.right - box.left,
            line: 0,
            el: null,
            parts: 1,
            space: /\s/.test(tn.data[i]),
          });
        }
        return;
      }
      if (child.nodeType !== 1) return;
      const el = child as HTMLElement;
      const k = el.dataset.k;
      if (k === "i" && el.tagName === "IMG") {
        const r = el.getBoundingClientRect();
        pushCut(el, Math.max(1, Math.round(r.width / (0.5 * fontSize))));
        return;
      }
      if (k === "f") {
        pushCut(el, 1);
        return;
      }
      if (k === "s") {
        el.querySelectorAll<HTMLElement>("[data-sticker]").forEach((s) => pushCut(s, 1));
        return;
      }
      walk(el);
    });
  };

  walk(p);

  // Lines are defined by where the glyphs sit, not by the cut-outs: an object
  // standing 1.2em tall reaches above its own line and would otherwise read as
  // a line of its own.
  const glyphs: { top: number; bottom: number }[] = [];
  for (const u of units) {
    if (u.el || u.right === 0) continue;
    let line = glyphs.find((l) => Math.abs(l.top - u.top) < fontSize * 0.5);
    if (!line) {
      line = { top: u.top, bottom: u.top };
      glyphs.push(line);
    }
    line.bottom = Math.max(line.bottom, u.bottom);
  }
  glyphs.sort((a, b) => a.top - b.top);

  // Then hang every unit (text, object, anchor) on the line whose middle it is
  // nearest, and split the gap between lines in half so the reveal rectangle
  // covers the glyphs above the caret without a seam.
  const lines: Measured["lines"] = glyphs.map((g, i) => ({
    top: i === 0 ? 0 : (glyphs[i - 1].top + g.top) / 2,
    bottom: i === glyphs.length - 1 ? p.clientHeight : (g.top + glyphs[i + 1].top) / 2,
    start: units.length,
    end: 0,
  }));

  const raw = glyphs.length ? glyphs.map((g) => g.top) : [0];
  units.forEach((u, index) => {
    const centre = u.el ? (u.top + u.bottom) / 2 : u.top + fontSize * 0.5;
    let best = 0;
    let bestDistance = Infinity;
    raw.forEach((top, i) => {
      const distance = Math.abs(centre - (top + fontSize * 0.5));
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    u.line = best;
    if (!lines[best]) return;
    lines[best].start = Math.min(lines[best].start, index);
    lines[best].end = Math.max(lines[best].end, index + 1);
  });

  lines.forEach((l) => {
    if (l.end < l.start) l.start = l.end = 0;
  });

  return { units, lines, cuts, fontSize, docTop, width: p.clientWidth, height: p.clientHeight };
}


export function FunPoster() {
  const pageRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const typerRef = useRef<HTMLSpanElement>(null);
  const api = useRef<{ remeasure: () => void; reflow: () => void }>({
    remeasure: () => {},
    reflow: () => {},
  });

  useEffect(() => {
    const page = pageRef.current;
    const p = textRef.current;
    const typer = typerRef.current;
    if (!page || !p || !typer) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let m = measure(p);
    let current = 0;
    let target = 0;
    let frame = 0;
    let lastTime = 0;
    let lastK = -1;

    const apply = (k: number) => {
      const { units, lines, cuts, fontSize } = m;

      const shown = clamp(k, 0, units.length);
      for (const cut of cuts) {
        const ratio = clamp((shown - cut.start) / cut.parts, 0, 1);
        cut.el.style.setProperty("--shown", String(ratio));
        cut.el.style.visibility = ratio > 0 ? "" : "hidden";
      }

      let done = 0;
      let x = 0;
      let h = 0;
      let caretX = 0;
      let caretY = lines[0]?.top ?? 0;

      if (shown >= units.length) {
        done = m.height;
        x = m.width;
        h = 1;
        let last = units.length - 1;
        while (last > 0 && units[last].space) last -= 1;
        if (units[last]) {
          caretX = units[last].right;
          caretY = lines[units[last].line]?.top ?? 0;
        }
      } else if (shown > 0) {
        let last = shown - 1;
        while (last > 0 && units[last].space) last -= 1;
        const unit = units[last];
        const line = lines[unit.line];
        done = line.top;
        h = line.bottom - line.top;
        x = unit.right;
        caretX = unit.right;
        caretY = line.top;
      }

      page.style.setProperty("--t-done", `${done}px`);
      page.style.setProperty("--t-x", `${x}px`);
      page.style.setProperty("--t-h", `${h}px`);

      const bar = Math.max(2, 0.028 * fontSize);
      typer.style.width = `${bar}px`;
      typer.style.height = `${1.02 * fontSize}px`;
      typer.style.translate = `${caretX - bar / 2}px ${caretY}px`;

      if (current >= target) typer.dataset.idle = "";
      else delete typer.dataset.idle;
    };

    const targetFromScroll = () => {
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const y = clamp(window.scrollY, 0, Math.max(0, max));
      if (max <= 1 || y >= max - 1) return m.units.length;
      const near = Math.min(1, y / (0.6 * vh), (max - y) / (0.6 * vh));
      const edge = y + vh * (1 - 0.22 * near) - m.docTop;
      let typed = 0;
      for (const line of m.lines) {
        if (edge >= line.bottom) {
          typed = line.end;
          continue;
        }
        if (edge > line.top) {
          typed = line.start + Math.floor(((edge - line.top) / (line.bottom - line.top)) * (line.end - line.start));
        }
        break;
      }
      return clamp(typed, 0, m.units.length);
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0;
      lastTime = now;
      const diff = target - current;
      if (diff !== 0) {
        const step = Math.max(45, Math.abs(diff) / 0.22) * dt;
        current = Math.abs(diff) <= step ? target : current + Math.sign(diff) * step;
      }
      const k = clamp(Math.floor(current + 1e-6), 0, m.units.length);
      if (k !== lastK) {
        lastK = k;
        apply(k);
      }
      if (Math.abs(target - current) > 0.001) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        lastTime = 0;
        apply(target);
      }
    };

    const run = () => {
      if (frame) return;
      lastTime = 0;
      frame = requestAnimationFrame(tick);
    };

    const refresh = () => {
      m = measure(p);
      lastK = -1;
      apply(clamp(Math.floor(current), 0, m.units.length));
      api.current.reflow();
    };

    const onScroll = () => {
      if (!typing) return;
      target = targetFromScroll();
      run();
    };

    const onResize = () => {
      if (!typing) return;
      refresh();
      target = targetFromScroll();
      run();
    };

    const onInput = () => {
      m = measure(p);
      current = Math.min(current, m.units.length);
      target = targetFromScroll();
      lastK = -1;
      apply(clamp(Math.floor(current), 0, m.units.length));
      run();
    };

    api.current.remeasure = () => {
      if (!typing) return;
      refresh();
      target = targetFromScroll();
      run();
    };

    api.current.reflow = () => {
      const pageRect = page.getBoundingClientRect();
      const pad = Math.min(12, 0.012 * pageRect.width);
      const stickers = Array.from(p.querySelectorAll<HTMLElement>("[data-sticker]"));
      stickers.forEach((s) => {
        s.style.setProperty("--fx", "0px");
        s.style.setProperty("--fy", "0px");
      });
      const rects = stickers.map((s) => s.getBoundingClientRect());
      stickers.forEach((s, i) => {
        const r = rects[i];
        let shift = 0;
        if (r.right > pageRect.width - pad) shift = pageRect.width - pad - r.right;
        if (r.left + shift < pad) shift = pad - r.left;
        if (shift) s.style.setProperty("--fx", `${Math.round(shift)}px`);
        if (r.top < pad) s.style.setProperty("--fy", `${Math.round(pad - r.top)}px`);
      });
    };

    // The entrance: every word is wrapped in a span and thrown in from a
    // random direction (the reference picks one of four effects per load),
    // then the paragraph goes transparent and types itself from the start.
    const wrapWords = () => {
      const spans: HTMLSpanElement[] = [];
      const nodes: Text[] = [];
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node as Text;
        if (!text.data.trim()) continue;
        if (text.parentElement?.closest("[data-k='f'], [data-k='s'], [data-k='a']")) continue;
        nodes.push(text);
      }
      for (const node of nodes) {
        const frag = document.createDocumentFragment();
        for (const part of node.data.split(/(\s+)/)) {
          if (!part) continue;
          if (!part.trim()) {
            frag.append(part);
            continue;
          }
          const span = document.createElement("span");
          span.style.position = "relative";
          span.textContent = part;
          frag.append(span);
          spans.push(span);
        }
        node.replaceWith(frag);
      }
      return spans;
    };

    const unwrapWords = (spans: HTMLSpanElement[]) => {
      for (const span of spans) span.replaceWith(...Array.from(span.childNodes));
      p.normalize();
    };

    const animateIn = (spans: HTMLSpanElement[]) => {
      const box = p.getBoundingClientRect();
      const lineHeight = m.fontSize * 1.06;
      const effect = pick(["scatter", "rain", "sides"]);
      const running: Promise<Animation>[] = [];

      spans.forEach((span, index) => {
        const r = span.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const line = Math.round((r.top - box.top) / lineHeight);

        if (effect === "rain") {
          running.push(
            span.animate(
              [{ top: `${-(box.bottom + rand(100, 500))}px` }, { top: "0px" }],
              {
                duration: rand(650, 950),
                delay: 75 * line + rand(0, 200),
                easing: "cubic-bezier(.3,1.35,.5,1)",
                fill: "backwards",
              },
            ).finished,
          );
          return;
        }

        if (effect === "sides") {
          const side = line % 2 ? 1 : -1;
          running.push(
            span.animate(
              [{ left: `${side * window.innerWidth * rand(0.8, 1.2)}px` }, { left: "0px" }],
              {
                duration: rand(600, 800),
                delay: 65 * line + rand(0, 80),
                easing: "cubic-bezier(.15,1.2,.3,1)",
                fill: "backwards",
              },
            ).finished,
          );
          return;
        }

        running.push(
          span.animate(
            [
              {
                left: `${rand(-0.8, 0.8) * window.innerWidth}px`,
                top: `${rand(-0.8, 0.8) * window.innerHeight}px`,
                opacity: 0,
                filter: "blur(12px)",
              },
              { left: "0px", top: "0px", opacity: 1, filter: "blur(0px)" },
            ],
            {
              duration: rand(650, 950),
              delay: 60 + 8 * index + rand(0, 140),
              easing: "cubic-bezier(.2,1.2,.3,1)",
              fill: "backwards",
            },
          ).finished,
        );
      });

      return running;
    };

    let disposed = false;
    let typing = false;

    if (reduced) {
      typing = true;
      current = m.units.length;
      target = current;
      apply(current);
      typer.dataset.on = "";
      typer.dataset.idle = "";
      api.current.reflow();
    } else {
      const start = async () => {
        await Promise.race([
          document.fonts?.ready ?? Promise.resolve(),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
        if (disposed) return;
        m = measure(p);
        const spans = wrapWords();
        const running = animateIn(spans);
        await new Promise<void>((resolve) => {
          Promise.allSettled(running).then(() => resolve());
          window.setTimeout(resolve, 2600);
        });
        if (disposed) return;
        unwrapWords(spans);
        page.removeAttribute("data-intro");
        m = measure(p);
        page.setAttribute("data-typing", "");
        typing = true;
        typer.dataset.on = "";
        target = targetFromScroll();
        current = 0;
        lastK = -1;
        apply(0);
        api.current.reflow();
        run();
      };
      start();

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      p.addEventListener("input", onInput);
      p.addEventListener("keydown", (event) => {
        if (event.key === "Enter") event.preventDefault();
      });
      p.addEventListener("paste", (event) => {
        event.preventDefault();
        const plain = event.clipboardData?.getData("text/plain").replace(/\s+/g, " ") ?? "";
        if (plain) document.execCommand("insertText", false, plain);
      });

      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        p.removeEventListener("input", onInput);
      };
    }
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    const p = textRef.current;
    if (!page || !p) return;

    let pending: { x: number; y: number; el: HTMLElement; id: StickerId; from: string } | null = null;
    let drag: {
      id: StickerId;
      from: string;
      fs: number;
      s: number;
      inlineH: number;
      inlineR: number;
      floatW: number;
      floatH: number;
      ghost: HTMLDivElement;
      gap: HTMLImageElement;
      x: number;
      y: number;
      alt: boolean;
    } | null = null;

    const insertAt = (node: Node, point: { node: Node; offset: number } | null) => {
      node.parentNode?.removeChild(node);
      if (!point) {
        p.appendChild(node);
        return;
      }
      const range = document.createRange();
      range.setStart(point.node, point.offset);
      range.collapse(true);
      range.insertNode(node);
    };

    const pointAt = (x: number, y: number) => {
      const range = document.caretRangeFromPoint?.(x, y);
      if (!range || !p.contains(range.startContainer)) return null;
      const el =
        range.startContainer.nodeType === 1
          ? (range.startContainer as Element)
          : range.startContainer.parentElement;
      if (el?.closest("[data-k='s']")) return null;
      return { node: range.startContainer, offset: range.startOffset };
    };

    const begin = (from: string, el: HTMLElement, id: StickerId, x: number, y: number) => {
      const cs = getComputedStyle(p);
      const fs = parseFloat(cs.fontSize);
      const s = parseFloat(cs.getPropertyValue("--s")) || 1;
      const [nw, nh] = STICKERS[id];
      const inlineH = el.dataset.k === "i" ? Number(el.dataset.h) : INLINE;
      const inlineR = clamp(Number(el.dataset.r) || 0, -30, 30);
      const floatW = el.dataset.k === "p" ? 1 : Number(el.dataset.w) || 1;
      const floatH = (floatW * nh) / nw;

      p.querySelectorAll(`[data-id="${id}"]`).forEach((node) => {
        const n = node as HTMLElement;
        if (n.dataset.k === "p") n.style.visibility = "hidden";
        else n.remove();
      });

      const ghost = document.createElement("div");
      ghost.className = styles.ghost;
      const gi = document.createElement("img");
      gi.src = `/fun/${id}.webp`;
      gi.alt = "";
      ghost.append(gi);
      document.body.append(ghost);

      const gap = document.createElement("img");
      gap.src = `/fun/${id}.webp`;
      gap.alt = "";
      gap.className = `${styles.inline} ${styles.gapGhost}`;
      gap.dataset.k = "ph";
      gap.style.setProperty("--h", String(inlineH));
      gap.style.setProperty("--r", `${inlineR}deg`);
      insertAt(gap, pointAt(x, y));

      page.setAttribute("data-dragging", "");
      drag = {
        id,
        from,
        fs,
        s,
        inlineH,
        inlineR,
        floatW,
        floatH,
        ghost,
        gap,
        x,
        y,
        alt: false,
      };
      api.current.remeasure();
    };

    const place = () => {
      if (!drag) return;
      const { ghost, fs, inlineH, inlineR, floatW, floatH, id, x, y, alt } = drag;
      const [nw, nh] = STICKERS[id];
      const w = alt ? floatW * drag.s * fs : inlineH * fs * (nw / nh);
      const h = alt ? floatH * drag.s * fs : inlineH * fs;
      const r = alt ? inlineR : inlineR;
      ghost.style.width = `${w}px`;
      ghost.style.height = `${h}px`;
      ghost.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${r}deg)`;
      insertAt(drag.gap, pointAt(x, y));
    };

    const finish = (x: number, y: number, alt: boolean) => {
      if (!drag) return;
      const d = drag;
      d.x = x;
      d.y = y;
      d.alt = alt;
      place();
      d.ghost.remove();
      page.removeAttribute("data-dragging");
      drag = null;

      if (alt) {
        const point = pointAt(x, y);
        const anchor = document.createElement("span");
        anchor.className = styles.anchor;
        anchor.contentEditable = "false";
        Object.assign(anchor.dataset, { k: "f", id: d.id, x: 0, y: 0, r: d.inlineR });
        const sticker = document.createElement("span");
        sticker.dataset.sticker = "";
        sticker.className = styles.sticker;
        const [nw, nh] = STICKERS[d.id];
        const img = document.createElement("img");
        img.src = `/fun/${d.id}.webp`;
        img.width = nw;
        img.height = nh;
        img.alt = "";
        img.draggable = false;
        sticker.append(img);
        anchor.append(sticker);
        insertAt(anchor, point);

        const ar = anchor.getBoundingClientRect();
        const px = round((x - ar.left) / d.fs);
        const py = round((y - ar.top) / d.fs - 0.6);
        anchor.dataset.x = String(px);
        anchor.dataset.y = String(py);
        anchor.dataset.w = String(d.floatW);
        sticker.style.setProperty("--x", `${px}em`);
        sticker.style.setProperty("--y", `${py}em`);
        sticker.style.setProperty("--r", `${d.inlineR}deg`);
        sticker.style.setProperty("--w", String(d.floatW));
        sticker.style.setProperty("--h", String(round((d.floatW * nh) / nw)));
        d.gap.remove();
      } else {
        if (!d.gap.isConnected) p.appendChild(d.gap);
        d.gap.className = styles.inline;
        d.gap.dataset.k = "i";
        d.gap.dataset.id = d.id;
        d.gap.dataset.h = String(d.inlineH);
        d.gap.dataset.r = String(d.inlineR);
        d.gap.style.setProperty("--h", String(d.inlineH));
        d.gap.style.setProperty("--r", `${d.inlineR}deg`);
      }

      p.querySelectorAll(`[data-k="p"][data-id="${d.id}"]`).forEach((n) => n.remove());
      api.current.remeasure();
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType === "touch" || drag) return;
      const el = (event.target as Element | null)?.closest<HTMLElement>("[data-k]");
      if (!el || !p.contains(el)) return;
      const k = el.dataset.k;
      if (k !== "i" && k !== "f" && k !== "p") return;
      if (el.closest("[data-hidden]")) return;
      const id = el.dataset.id as StickerId | undefined;
      if (!id || !(id in STICKERS)) return;
      event.preventDefault();
      pending = { x: event.clientX, y: event.clientY, el, id, from: k };
    };

    const onMove = (event: PointerEvent) => {
      if (!pending && !drag) return;
      if (!drag) {
        if (Math.hypot(event.clientX - pending!.x, event.clientY - pending!.y) < 5) return;
        begin(pending!.from, pending!.el, pending!.id, event.clientX, event.clientY);
        pending = null;
        if (!drag) return;
      }
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.alt = event.altKey;
      place();
    };

    const onUp = (event: PointerEvent) => {
      pending = null;
      if (!drag) return;
      finish(event.clientX, event.clientY, event.altKey);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const d = drag;
      if (!d) return;
      if (event.key === "Escape") {
        d.ghost.remove();
        d.gap.remove();
        page.removeAttribute("data-dragging");
        drag = null;
        api.current.remeasure();
      }
      if (event.key === "Alt" && !d.alt) {
        d.alt = true;
        place();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (drag && event.key === "Alt") {
        drag.alt = false;
        place();
      }
    };

    page.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      page.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  let cut = 0;

  return (
    <main ref={pageRef} className={styles.page} data-intro="">
      <h1 className="sr-only">Brogan, visual designer and developer</h1>

      <p
        ref={textRef}
        data-text=""
        className={styles.text}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        translate="no"
      >
        {TOKENS.map((token, index) => {
          if (token.t === "text") return token.s;
          if (token.t === "word") {
            return (
              <span key={index} className={styles.word}>
                {token.s}
              </span>
            );
          }
          if (token.t === "link") {
            return (
              <a key={index} data-k="a" data-href={token.href} href={token.href} contentEditable={false}>
                {token.s}
              </a>
            );
          }
          if (token.t === "strip") {
            return (
              <span key={index} data-k="s" className={styles.gap} contentEditable={false}>
                {STRIP.map((item) => (
                  <Strip key={item.id} item={item} i={cut++} />
                ))}
              </span>
            );
          }
          if (token.k === "f") {
            return (
              <Float
                key={index}
                id={token.id}
                x={token.x}
                y={token.y}
                r={token.r}
                w={token.w}
                i={cut++}
              />
            );
          }
          return <Inline key={index} id={token.id} h={token.h} r={token.r} l={token.l} i={cut++} />;
        })}
      </p>

      <Selection />
      <span ref={typerRef} data-typer="" aria-hidden="true" className={styles.typer} />
    </main>
  );
}

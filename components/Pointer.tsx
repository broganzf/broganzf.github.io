"use client";

import { useEffect } from "react";

/**
 * Faithful port of the reference site's pointer module.
 *
 * - A spring-driven 18px dot that tracks the pointer with near-zero lag
 *   (pointer delta is fed forward, the spring removes the residual).
 * - Over a link/button it morphs into a translucent rounded rect around that
 *   element, gently pulled toward the pointer (magnetic offset).
 * - Shrinks slightly while pressed, fades out over native-cursor elements,
 *   over the window edge, while dragging and on context menu.
 * - Mounted only on fine pointers; the rAF loop parks itself at rest.
 */

type Spring = { v: number; s: number };

const spring = (v: number): Spring => ({ v, s: 0 });
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round2 = (n: number) => Math.round(n * 100) / 100;
const atRest = (a: Spring, target: number) =>
  Math.abs(target - a.v) < 0.01 && Math.abs(a.s) < 0.05;
const critical = ([k]: number[]) => [k, 2 * Math.sqrt(k)];

// [stiffness, damping]
const TRACE = [560, 38]; // dot position
const SIZE = [480, 32]; // dot size / highlight size
const FADE = [800, 40]; // visibility
const MAGNET = [4, 2]; // magnetic pull range, x / y
const STEP = 1 / 240;

const HOVER_SELECTOR =
  'a[href], button:not(:disabled), [role="button"], summary, label[for], [data-pointer]';

type Mode = "hidden" | "dot" | "highlight";

export function Pointer() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    const traceCfg = reduce ? critical(TRACE) : TRACE;
    const hlCfg = reduce ? critical(SIZE) : SIZE; // highlight size + dot opacity
    const dotSizeCfg = critical(SIZE); // dot size is always critically damped
    const fadeCfg = reduce ? critical(FADE) : FADE;

    const el = document.createElement("div");
    el.className = "site-pointer";
    el.setAttribute("aria-hidden", "true");
    document.body.append(el);

    // spring state
    const px = spring(0);
    const py = spring(0);
    const sw = spring(18);
    const sh = spring(18);
    const sr = spring(9);
    const so = spring(0.5);
    const vis = spring(0);

    let mode: Mode = "hidden";
    let hovered: Element | null = null;

    let cursorCache = new WeakMap<Element, boolean>();
    let on = false; // pointer module active / native cursor hidden
    let inside = false;
    let pressed = false;
    let wasHidden = false;
    let dirty = false;
    let x = 0;
    let y = 0;
    let last: [number, number] = [0, 0];
    let raf = 0;
    let lastStamp = 0;

    // elements currently being nudged (magnetic pull), keyed by element
    const magnets = new Map<
      Element,
      { x: Spring; y: Spring; at: [number, number] }
    >();
    const written: Record<string, string> = {};

    const setStyle = (prop: string, value: string) => {
      if (written[prop] !== value) {
        written[prop] = value;
        el.style.setProperty(prop, value);
      }
    };


    const hide = () => {
      inside = false;
      dirty = true;
      kick();
    };

    const reset = () => {
      root.classList.remove("on");
      on = false;
      hide();
    };

    const resolve = () => {
      hovered = null;

      const node =
        inside && x < root.clientWidth && y < root.clientHeight
          ? document.elementFromPoint(x, y)
          : null;

      if (!node) {
        mode = "hidden";
        return;
      }

      // An element that asks for a native cursor keeps it: the dot steps aside.
      let wantsNative = cursorCache.get(node);
      if (wantsNative === undefined) {
        wantsNative = getComputedStyle(node).cursor !== "none";
        cursorCache.set(node, wantsNative);
      }

      if ((pressed && wasHidden) || wantsNative) {
        mode = "hidden";
        return;
      }

      const target = node.closest(HOVER_SELECTOR) as HTMLElement | null;
      if (target && target.dataset.pointer !== "dot") {
        mode = "highlight";
        hovered = target;
      } else {
        mode = "dot";
      }
    };

    const frame = (now: number) => {
      const seconds = lastStamp ? Math.min((now - lastStamp) / 1000, 0.05) : 1 / 60;
      lastStamp = now;

      if (dirty || (hovered && !hovered.isConnected)) {
        dirty = false;
        resolve();
      }

      const dx = x - last[0];
      const dy = y - last[1];
      last = [x, y];

      // [x, y, width, height, radius, opacity]
      const t: number[] = [x, y, 18, 18, 9, 0.5];
      let pull: [number, number] | null = null;

      if (mode === "highlight" && hovered) {
        const box = hovered.getBoundingClientRect();
        let m = magnets.get(hovered);
        if (!m) {
          m = { x: spring(0), y: spring(0), at: [0, 0] };
          magnets.set(hovered, m);
        }

        const cx = box.left + box.width / 2 - m.at[0];
        const cy = box.top + box.height / 2 - m.at[1];
        const isCircle = (hovered as HTMLElement).dataset.pointer === "circle";
        const range = isCircle ? [2, 2] : MAGNET;
        const mx = reduce
          ? 0
          : clamp((x - cx) / (box.width / 2 || 1), -1, 1) * range[0];
        const my = reduce
          ? 0
          : clamp((y - cy) / (box.height / 2 || 1), -1, 1) * range[1];

        if (isCircle) {
          const size = Math.max(box.width, box.height) + 12;
          t[0] = cx + mx;
          t[1] = cy + my;
          t[2] = size;
          t[3] = size;
          t[4] = size / 2;
          t[5] = 0.12;
        } else {
          const size = box.height + 4;
          t[0] = cx + mx;
          t[1] = cy + my;
          t[2] = box.width + 16;
          t[3] = size;
          t[4] = Math.min(0.3 * size, 12);
          t[5] = 0.12;
        }

        pull = [0.5 * mx, 0.5 * my];
      } else {
        // Feed the pointer delta forward so the dot keeps up exactly, then let
        // the spring resolve whatever lag is left.
        px.v += dx;
        py.v += dy;
      }

      if (pressed && (mode === "dot" || mode === "highlight")) {
        t[2] -= Math.min(0.15 * t[2], 6);
        t[3] -= Math.min(0.15 * t[3], 6);
        t[5] += 0.06;
      }

      const targetVis = mode === "hidden" ? 0 : 1;

      if (targetVis === 0 && vis.v < 0.02) {
        for (const [s, v] of [
          [px, x],
          [py, y],
          [sw, 18],
          [sh, 18],
          [sr, 9],
          [so, 0.5],
          [vis, 0],
        ] as [Spring, number][]) {
          s.v = v;
          s.s = 0;
        }
      }

      const sizeCfg = mode === "highlight" ? hlCfg : dotSizeCfg;
      const steps = Math.ceil(seconds / STEP);

      for (let i = 0; i < steps; i++) {
        const sub = seconds / steps;
        step(px, t[0], traceCfg, sub);
        step(py, t[1], traceCfg, sub);
        step(sw, t[2], sizeCfg, sub);
        step(sh, t[3], sizeCfg, sub);
        step(sr, t[4], sizeCfg, sub);
        step(so, t[5], hlCfg, sub);
        step(vis, targetVis, fadeCfg, sub);

        for (const [node, m] of magnets) {
          const offset = node === hovered ? pull : null;
          step(m.x, offset ? offset[0] : 0, traceCfg, sub);
          step(m.y, offset ? offset[1] : 0, traceCfg, sub);
        }
      }

      const w = Math.max(0, sw.v);
      const h = Math.max(0, sh.v);

      setStyle(
        "transform",
        `translate3d(${round2(px.v - w / 2)}px, ${round2(py.v - h / 2)}px, 0) scale(${round2(Math.max(0, vis.v))})`
      );
      setStyle("width", `${round2(w)}px`);
      setStyle("height", `${round2(h)}px`);
      setStyle("border-radius", `${round2(Math.max(0, sr.v))}px`);
      setStyle("opacity", `${round2(clamp(so.v, 0, 1))}`);

      for (const [node, m] of magnets) {
        if (node !== hovered && atRest(m.x, 0) && atRest(m.y, 0)) {
          (node as HTMLElement).style.translate = "";
          magnets.delete(node);
          continue;
        }
        const next: [number, number] = [round2(m.x.v), round2(m.y.v)];
        if (next[0] !== m.at[0] || next[1] !== m.at[1]) {
          (node as HTMLElement).style.translate = `${next[0]}px ${next[1]}px`;
          m.at = next;
        }
      }

      const settled =
        mode !== "highlight" &&
        magnets.size === 0 &&
        atRest(px, t[0]) &&
        atRest(py, t[1]) &&
        atRest(sw, t[2]) &&
        atRest(sh, t[3]) &&
        atRest(sr, t[4]) &&
        atRest(so, t[5]) &&
        atRest(vis, targetVis);

      if (settled) {
        lastStamp = 0;
        raf = 0;
      } else {
        raf = requestAnimationFrame(frame);
      }
    };

    function step(s: Spring, target: number, cfg: number[], dt: number) {
      s.s += (cfg[0] * (target - s.v) - cfg[1] * s.s) * dt;
      s.v += s.s * dt;
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return reset();

      if (!on) {
        on = true;
        cursorCache = new WeakMap();
        root.classList.add("on");
      }

      x = event.clientX;
      y = event.clientY;
      inside = true;
      dirty = true;
      kick();
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return reset();
      if (event.button !== 0) return;
      pressed = true;
      wasHidden = mode === "hidden";
      dirty = true;
      kick();
    };

    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      wasHidden = false;
      dirty = true;
      kick();
    };

    const onOut = (event: PointerEvent) => {
      if (!event.relatedTarget) hide();
    };

    const onActivity = () => {
      dirty = true;
      kick();
    };

    const listenerOptions = { capture: true, passive: true } as const;

    window.addEventListener("pointermove", onMove, listenerOptions);
    window.addEventListener("pointerdown", onDown, listenerOptions);
    window.addEventListener("pointerup", onUp, listenerOptions);
    window.addEventListener("pointercancel", onUp, listenerOptions);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("dragstart", hide);
    document.addEventListener("contextmenu", hide);
    document.addEventListener("click", onActivity);
    window.addEventListener("scroll", onActivity, listenerOptions);
    window.addEventListener("resize", onActivity);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove, listenerOptions);
      window.removeEventListener("pointerdown", onDown, listenerOptions);
      window.removeEventListener("pointerup", onUp, listenerOptions);
      window.removeEventListener("pointercancel", onUp, listenerOptions);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("dragstart", hide);
      document.removeEventListener("contextmenu", hide);
      document.removeEventListener("click", onActivity);
      window.removeEventListener("scroll", onActivity, listenerOptions);
      window.removeEventListener("resize", onActivity);
      for (const node of magnets.keys()) {
        (node as HTMLElement).style.translate = "";
      }
      root.classList.remove("on");
      el.remove();
    };
  }, []);

  return null;
}

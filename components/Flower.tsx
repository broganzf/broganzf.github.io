"use client";

import { useEffect, useRef } from "react";
import styles from "./flower.module.css";

const PETALS = 12;

/**
 * The blue plastic flower. The reference draws it on a canvas so the petals can
 * catch light as it turns; this paints the same thing with per-petal gradients
 * and lets you throw it around with a drag.
 */
export function Flower() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let angle = -0.35;
    let velocity = reduced ? 0 : 0.06;
    let dragging = false;
    let lastX = 0;
    let frame = 0;
    let previous = performance.now();
    let painted = 0;
    let elapsed = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (dt: number) => {
      if (!dragging) {
        angle += velocity * dt;
        velocity += (0.06 - velocity) * 0.02;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const r = Math.min(width, height) / 2;

      for (let i = 0; i < PETALS; i += 1) {
        const a = angle + (i * Math.PI * 2) / PETALS;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);

        const petalX = r * 0.58;
        const petalY = r * 0.2;
        const petalRX = r * 0.44;

        const fill = ctx.createLinearGradient(petalX, -petalY, petalX, petalY);
        fill.addColorStop(0, "#a7d8ff");
        fill.addColorStop(0.4, "#2e92f4");
        fill.addColorStop(1, "#0a4ca6");

        ctx.beginPath();
        ctx.ellipse(petalX, 0, petalRX, petalY, 0, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(petalX, -petalY * 0.32, petalRX * 0.6, petalY * 0.26, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
        ctx.fill();

        ctx.restore();
      }

      const core = ctx.createRadialGradient(
        cx - r * 0.1,
        cy - r * 0.13,
        r * 0.02,
        cx,
        cy,
        r * 0.34,
      );
      core.addColorStop(0, "#84c6ff");
      core.addColorStop(0.52, "#1d6fd0");
      core.addColorStop(1, "#0a2f63");

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = core;
      ctx.fill();
    };

    let visible = true;

    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      elapsed += dt;

      // The idle turn is 3.4°/s; 30 paints a second is already smoother than
      // the eye can track at the petal tips, and it halves the idle CPU.
      // Dragging always paints at the full frame rate.
      if (dragging || now - painted >= 32) {
        painted = now;
        draw(elapsed);
        elapsed = 0;
      }

      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    // stop painting while the corner is scrolled out of view
    const observerVisibility = new IntersectionObserver(([entry]) => {
      const next = entry.isIntersecting;
      if (next === visible) return;
      visible = next;
      if (visible && !frame) {
        previous = performance.now();
        painted = 0;
        frame = requestAnimationFrame(tick);
      }
    });
    observerVisibility.observe(canvas);

    const onDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      canvas.setPointerCapture(event.pointerId);
    };

    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      angle += dx * 0.012;
      velocity = dx * 1.2;
    };

    const onUp = (event: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    };

    resize();
    draw(0);
    painted = performance.now();
    frame = requestAnimationFrame(tick);

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      observerVisibility.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div aria-hidden="true" className={styles.clip}>
      <canvas ref={ref} className={styles.canvas} />
    </div>
  );
}

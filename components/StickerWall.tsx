"use client";

import { useCallback, useRef, useState } from "react";
import styles from "./stickerwall.module.css";

const LIBRARY = [
  { src: "/fun/cherry.webp", name: "cherry" },
  { src: "/fun/dice.webp", name: "dice" },
  { src: "/fun/gummy.webp", name: "gummy" },
];

type Sticker = {
  id: number;
  src: string;
  name: string;
  x: number;
  y: number;
  rot: number;
  size: number;
  z: number;
};

const SEED: Sticker[] = [
  { id: 1, src: LIBRARY[0].src, name: "cherry", x: 18, y: 26, rot: -9, size: 68, z: 1 },
  { id: 2, src: LIBRARY[1].src, name: "dice", x: 72, y: 18, rot: 12, size: 58, z: 2 },
  { id: 3, src: LIBRARY[2].src, name: "gummy", x: 46, y: 52, rot: 7, size: 74, z: 3 },
  { id: 4, src: LIBRARY[1].src, name: "dice", x: 84, y: 62, rot: -14, size: 62, z: 4 },
  { id: 5, src: LIBRARY[2].src, name: "gummy", x: 26, y: 74, rot: 18, size: 54, z: 5 },
  { id: 6, src: LIBRARY[0].src, name: "cherry", x: 60, y: 82, rot: -6, size: 60, z: 6 },
];

export function StickerWall() {
  const [stickers, setStickers] = useState<Sticker[]>(SEED);
  const [open, setOpen] = useState(true);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const nextId = useRef(SEED.length + 1);
  const topZ = useRef(SEED.length);

  const bringToFront = useCallback((id: number) => {
    topZ.current += 1;
    const z = topZ.current;
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, z } : s)));
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>, sticker: Sticker) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const rect = board.current?.getBoundingClientRect();
    if (!rect) return;

    drag.current = {
      id: sticker.id,
      dx: event.clientX - (rect.left + (sticker.x / 100) * rect.width),
      dy: event.clientY - (rect.top + (sticker.y / 100) * rect.height),
    };
    bringToFront(sticker.id);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    const rect = board.current?.getBoundingClientRect();
    if (!current || !rect) return;

    const x = ((event.clientX - current.dx - rect.left) / rect.width) * 100;
    const y = ((event.clientY - current.dy - rect.top) / rect.height) * 100;

    setStickers((prev) =>
      prev.map((s) => (s.id === current.id ? { ...s, x, y } : s)),
    );
  };

  const endDrag = () => {
    drag.current = null;
  };

  const remove = (id: number) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
  };

  const add = (item: (typeof LIBRARY)[number]) => {
    const id = nextId.current++;
    topZ.current += 1;

    setStickers((prev) => [
      ...prev,
      {
        id,
        src: item.src,
        name: item.name,
        x: 40 + Math.random() * 20,
        y: 40 + Math.random() * 20,
        rot: Math.round(Math.random() * 30 - 15),
        size: 54 + Math.round(Math.random() * 24),
        z: topZ.current,
      },
    ]);
  };

  return (
    <div className={styles.wall}>
      <div className={styles.board} ref={board}>
        <div className={styles.copy}>
          <h1 className={styles.title}>Stickers.</h1>
          <p className={styles.hint}>
            Drag them anywhere. Double-click one to bin it.
          </p>
        </div>

        {stickers.map((sticker) => (
          <button
            key={sticker.id}
            type="button"
            className={styles.sticker}
            style={
              {
                left: `${sticker.x}%`,
                top: `${sticker.y}%`,
                width: sticker.size,
                height: sticker.size,
                zIndex: sticker.z,
                "--rot": `${sticker.rot}deg`,
              } as React.CSSProperties
            }
            onPointerDown={(event) => onPointerDown(event, sticker)}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDoubleClick={() => remove(sticker.id)}
            aria-label={`${sticker.name} sticker`}
          >
            <img src={sticker.src} alt="" width={96} height={96} draggable={false} />
          </button>
        ))}
      </div>

      <div className={styles.panel} data-open={open || undefined}>
        <div className={styles.panelHead}>
          <span className={styles.count}>{stickers.length} on the wall</span>
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
          >
            {open ? "hide" : "stickers"}
          </button>
        </div>

        {open ? (
          <>
            <div className={styles.grid}>
              {LIBRARY.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className={styles.thumb}
                  onClick={() => add(item)}
                  aria-label={`Add ${item.name}`}
                >
                  <img src={item.src} alt="" width={96} height={96} draggable={false} />
                </button>
              ))}
            </div>
            <button
              type="button"
              className={styles.clear}
              onClick={() => setStickers([])}
            >
              clear the wall
            </button>
          </>
        ) : null}
      </div>

      <a href="/" className={styles.back}>
        ← brogan
      </a>
    </div>
  );
}

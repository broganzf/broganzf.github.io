/**
 * The "I'm bored" exit: flash, shake, throw the page apart, scatter the poster
 * cut-outs over the screen, shout, wipe, and land on /fun.
 *
 * The sequence mirrors the reference: press → flash and shake → the page's
 * leaves fall away while the cut-outs pop in on a grid → the word scales in
 * letter by letter -> tiles wipe the screen → the cut-outs fly off to the
 * middle and the next page loads.
 */

import { STICKERS, type StickerId } from "@/app/fun/poster";

const PHRASES = [
  ["I'm", "SoOo", "BoReD", "Go", "CRaZY"],
  ["oK", "LeT's", "GeT", "WeiRD"],
  ["3", "2", "1", "FuN"],
  ["BoReD?", "SaY", "No", "MoRe"],
  ["ByE", "BoRiNg", "HeLLo", "FuN"],
];

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function box(styles: Partial<CSSStyleDeclaration>): HTMLDivElement {
  const el = document.createElement("div");
  Object.assign(el.style, styles);
  return el;
}

/** Load the cut-outs the takeover will use and return their ids. */
export function prepareTakeover(): StickerId[] {
  const ids = shuffle(Object.keys(STICKERS) as StickerId[]).slice(0, 26);
  for (const id of ids) new Image().src = `/fun/${id}.webp`;
  return ids;
}

type Cutout = { el: HTMLImageElement; cx: number; cy: number; r: number; w: number };

export function goBored({
  x,
  y,
  names,
}: {
  x: number;
  y: number;
  names: StickerId[];
}) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.location.assign("/fun");
    return;
  }

  const main = document.querySelector("main");
  const layer = box({
    position: "fixed",
    inset: "0",
    zIndex: "2147483000",
    overflow: "hidden",
    cursor: "progress",
  });
  document.body.append(layer);

  const flash = box({
    position: "absolute",
    inset: "0",
    zIndex: "3",
    background: "#1590ff",
    pointerEvents: "none",
  });
  layer.append(flash);
  flash
    .animate({ opacity: [0, 0.5, 0] }, { duration: 260, easing: "ease-out" })
    .finished.then(() => flash.remove());

  if (main) {
    main.style.overflow = "clip";
    const shake: Keyframe[] = [];
    for (let i = 0; i < 8; i += 1) {
      shake.push({ transform: `translate(${rand(-8, 8)}px, ${rand(-6, 6)}px) rotate(${rand(-0.7, 0.7)}deg)` });
    }
    shake.push({ transform: "none" });
    main.animate(shake, { duration: 320 });
  }

  // Every leaf on the page (a canvas, an image, or a run of text) is thrown
  // off-screen. Big blocks are skipped so a wrapper cannot take the whole page.
  const leaves: { el: Element; r: DOMRect }[] = [];
  const collect = (node: Element) => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName;
      const isLeaf =
        /^(CANVAS|SVG|IMG|VIDEO|PICTURE)$/i.test(tag) ||
        (!child.children.length && (child.textContent ?? "").trim().length > 0);
      if (isLeaf) {
        const r = child.getBoundingClientRect();
        if (
          r.width > 1 &&
          r.height > 1 &&
          r.bottom > 0 &&
          r.top < innerHeight &&
          r.right > 0 &&
          r.left < innerWidth
        ) {
          leaves.push({ el: child, r });
        }
      } else {
        collect(child);
      }
    }
  };
  if (main) collect(main);

  const vw = innerWidth;
  const vh = innerHeight;
  const effect = pick(["fall", "blast", "suck"]);

  for (const { el, r } of leaves) {
    const dx = r.left + r.width / 2 - x;
    const dy = r.top + r.height / 2 - y;
    const distance = Math.hypot(dx, dy) || 1;

    if (effect === "blast") {
      const push = (Math.max(vw, vh) * rand(0.8, 1.3)) / distance;
      el.animate(
        [
          { transform: "none" },
          {
            transform: `translate(${dx * push}px, ${dy * push}px) rotate(${rand(-720, 720)}deg) scale(${rand(1.3, 2.6)})`,
          },
        ],
        { duration: rand(650, 1000), delay: distance / 3.5 + rand(0, 60), easing: "cubic-bezier(.1,.75,.3,1)", fill: "both" },
      );
    } else if (effect === "suck") {
      el.animate(
        [
          { transform: "none", easing: "cubic-bezier(.3,0,.3,1)" },
          {
            transform: `translate(${dx * 0.15}px, ${dy * 0.15}px) rotate(${rand(-25, 25)}deg)`,
            offset: 0.35,
            easing: "cubic-bezier(.75,0,.95,.4)",
          },
          { transform: `translate(${-dx}px, ${-dy}px) rotate(${rand(-900, 900)}deg) scale(0)` },
        ],
        { duration: rand(700, 1000), delay: rand(0, 220) + distance / 7, fill: "both" },
      );
    } else {
      const swing = rand(-180, 180);
      const spin = rand(-600, 600);
      el.animate(
        [
          { transform: "none", easing: "cubic-bezier(.2,.7,.4,1)" },
          {
            transform: `translate(${swing * 0.25}px, ${-rand(30, 150)}px) rotate(${spin * 0.12}deg)`,
            offset: 0.22,
            easing: "cubic-bezier(.55,0,.9,.55)",
          },
          { transform: `translate(${swing}px, ${vh - r.top + rand(100, 300)}px) rotate(${spin}deg)` },
        ],
        { duration: rand(950, 1400), delay: distance / 2.3 + rand(0, 90), fill: "both" },
      );
    }
  }

  // Cut-outs on a shuffled grid, each popping in with its own rotation.
  const total = names.length;
  const cell = Math.sqrt((vw * vh) / total);
  const cols = Math.max(2, Math.round(vw / cell));
  const rows = Math.ceil(total / cols);
  const order = shuffle([...Array(cols * rows).keys()]);
  const cutouts: Cutout[] = [];

  names.forEach((id, index) => {
    const [nw, nh] = STICKERS[id];
    const ratio = Math.sqrt(nw / nh);
    const slot = order[index];
    const cx = ((slot % cols) + 0.5 + rand(-0.35, 0.35)) * (vw / cols);
    const cy = (Math.floor(slot / cols) + 0.5 + rand(-0.35, 0.35)) * (vh / rows);
    const size = cell * rand(0.85, 1.35);
    const width = size * ratio;
    const height = size / ratio;
    const r = rand(-28, 28);

    const img = new Image();
    img.src = `/fun/${id}.webp`;
    img.alt = "";
    img.draggable = false;
    Object.assign(img.style, {
      position: "absolute",
      left: `${cx - width / 2}px`,
      top: `${cy - height / 2}px`,
      width: `${width}px`,
      height: `${height}px`,
      maxWidth: "none",
      zIndex: "2",
      transform: `rotate(${r}deg)`,
      pointerEvents: "none",
    });
    layer.append(img);
    img.animate(
      [
        { transform: `rotate(${r + rand(-70, 70)}deg) scale(0)` },
        { transform: `rotate(${r - 4}deg) scale(1.18)`, offset: 0.55 },
        { transform: `rotate(${r}deg) scale(1)` },
      ],
      {
        duration: 380,
        delay: 240 + 910 * Math.sqrt((index + Math.random()) / total),
        easing: "cubic-bezier(.2,.8,.3,1)",
        fill: "backwards",
      },
    );
    cutouts.push({ el: img, cx, cy, r, w: width });
  });

  // The word, set in difference so it reads over both paper and cut-outs.
  const word = box({
    position: "fixed",
    inset: "0",
    zIndex: "2147483001",
    display: "grid",
    placeItems: "center",
    pointerEvents: "none",
    mixBlendMode: "difference",
    color: "#fff",
    fontFamily: "var(--font-inter), Inter, system-ui, sans-serif",
    fontWeight: "560",
    letterSpacing: "-0.06em",
    lineHeight: "1",
    whiteSpace: "nowrap",
  });
  document.body.append(word);

  const phrase = pick(PHRASES);
  phrase.forEach((wordPart, index) => {
    setTimeout(() => {
      if (!word.isConnected) return;
      const span = document.createElement("span");
      span.textContent = wordPart;
      span.style.fontSize = "100px";
      word.replaceChildren(span);
      const { width, height } = span.getBoundingClientRect();
      span.style.fontSize = `${100 * Math.min((0.94 * innerWidth) / width, (0.8 * innerHeight) / height)}px`;
      span.animate(
        [
          { transform: `scale(${rand(1.3, 1.7)}) rotate(${rand(-8, 8)}deg)`, opacity: 0.2 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 140, easing: "cubic-bezier(.2,.9,.3,1)" },
      );
    }, 560 + 165 * index);
  });

  const wordDone = 560 + 165 * phrase.length;

  // White tiles close over the page, then everything leaves.
  const tileCols = vw > 700 ? 6 : 4;
  const tile = vw / tileCols;
  const tileRows = tileCols * Math.ceil(vh / tile);
  const tileOrder = shuffle([...Array(tileRows).keys()]);
  tileOrder.forEach((slotIndex, index) => {
    const t = box({
      position: "absolute",
      background: "#fff",
      zIndex: "1",
      left: `${(slotIndex % tileCols) * tile - 1}px`,
      top: `${Math.floor(slotIndex / tileCols) * tile - 1}px`,
      width: `${tile + 2}px`,
      height: `${tile + 2}px`,
    });
    layer.append(t);
    t.animate(
      { transform: [`scale(0) rotate(${rand(-120, 120)}deg)`, "none"] },
      {
        duration: 260,
        delay: 980 + (420 * index) / tileRows,
        easing: "cubic-bezier(.2,.9,.3,1.15)",
        fill: "both",
      },
    );
  });

  const end = Math.max(1660, wordDone + 200);

  setTimeout(() => {
    for (const cut of cutouts) {
      const dx = cut.cx - vw / 2;
      const dy = cut.cy - vh / 2;
      const push = (1.2 * Math.max(vw, vh)) / (Math.hypot(dx, dy) || 1);
      cut.el
        .animate(
          [
            { transform: `rotate(${cut.r}deg)` },
            { transform: `translate(${dx * push}px, ${dy * push}px) rotate(${cut.r + rand(-400, 400)}deg) scale(0.7)` },
          ],
          { duration: rand(420, 620), delay: rand(0, 140), easing: "cubic-bezier(.55,0,.85,.45)", fill: "forwards" },
        )
        .finished.then(() => cut.el.remove());
    }
    word.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "scale(2.4)", opacity: 0 },
      ],
      { duration: 380, easing: "cubic-bezier(.4,0,.9,.5)", fill: "forwards" },
    );
  }, end);

  setTimeout(() => window.location.assign("/fun"), end + 560);
}

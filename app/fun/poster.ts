/**
 * The /fun poster: one long justified paragraph of text with cut-out objects
 * dropped inline between the letters, plus floating stickers pinned to points
 * in the copy.
 *
 * Layout/behaviour mirrors the reference; the words and the artwork are ours.
 */

export const STICKERS = {
  hand: [289, 380],
  crown: [380, 291],
  palette: [380, 250],
  sunglasses: [380, 136],
  paintbrush: [92, 380],
  pin: [184, 322],
  screw: [224, 380],
  cactus: [209, 380],
  bulb: [245, 380],
  camera: [380, 283],
  bagel: [380, 337],
  cassette: [380, 230],
  arm: [160, 380],
  orange: [314, 380],
  toycar: [380, 178],
  duck: [336, 380],
  strawberry: [272, 380],
  snail: [380, 254],
  sunflower: [361, 380],
  hardhat: [380, 303],
  ear: [256, 380],
  sax: [141, 380],
  tomato: [348, 380],
  dice: [377, 380],
  tulip: [171, 380],
  gummy: [318, 380],
  sneaker: [380, 182],
  cherry: [380, 351],
  key: [158, 380],
  popsicle2: [141, 380],
  cupcake: [232, 380],
  cursor: [343, 380],
  cone: [317, 380],
  banana: [380, 284],
  scissors: [218, 380],
  avocado: [380, 380],
  fish: [380, 126],
  tennis: [352, 380],
} as const;

export type StickerId = keyof typeof STICKERS;

export type Token =
  | { t: "text"; s: string }
  | { t: "word"; s: string }
  | { t: "cut"; id: StickerId; k: "i"; h: number; r: number; l?: string }
  | { t: "cut"; id: StickerId; k: "f"; x: number; y: number; r: number; w: number }
  | { t: "link"; s: string; href: string }
  | { t: "strip" };

export type StripItem = {
  id: StickerId;
  x: string;
  y: number;
  r: number;
  w: number;
};

/** how tall an inline object sits in the line, as a fraction of 1em */
export const INLINE = 0.84;

export const STRIP: StripItem[] = [
  { id: "banana", x: "6%", y: 0.1, r: -12, w: 1.5 },
  { id: "scissors", x: "18%", y: 0, r: 14, w: 0.75 },
  { id: "avocado", x: "30%", y: 0.05, r: -8, w: 1.1 },
  { id: "fish", x: "43%", y: 0, r: 9, w: 1.35 },
  { id: "tennis", x: "55%", y: 0.05, r: 10, w: 0.78 },
  { id: "pin", x: "68%", y: 0.05, r: -12, w: 0.7 },
  { id: "screw", x: "81%", y: 0.1, r: 8, w: 0.8 },
  { id: "cone", x: "93%", y: 0, r: -4, w: 1 },
];

const text = (s: string): Token => ({ t: "text", s });
/** a word the line may not break in half */
const word = (s: string): Token => ({ t: "word", s });
const inline = (id: StickerId, h: number, r: number, l?: string): Token => ({
  t: "cut",
  id,
  k: "i",
  h,
  r,
  ...(l ? { l } : {}),
});
const float = (id: StickerId, x: number, y: number, r: number, w: number): Token => ({
  t: "cut",
  id,
  k: "f",
  x,
  y,
  r,
  w,
});

export const TOKENS: Token[] = [
  text("Heeeeeeeey! "),
  inline("hand", 1.15, -10),
  text(" I'm "),
  float("crown", 0.95, -0.66, -10, 1.04),
  word("BrOgan,"),
  text(" a "),
  float("screw", 1.4, -0.62, -86, 0.59),
  text("ViSuaL "),
  inline("palette", 0.95, -8),
  text(" DeSiGner & "),
  float("paintbrush", 0.15, -0.62, 36, 0.34),
  text("DeVeL"),
  inline("sunglasses", 0.5, -6),
  text("oPer "),
  float("pin", 0.4, 0.55, -18, 0.3),
  text("frOm HuN"),
  inline("dice", INLINE, 0, "o"),
  text("tington, "),
  inline("cactus", 1.05, -4),
  text(" "),
  float("cone", 0.6, -0.6, -8, 1.15),
  text("NeW YoRk. "),
  inline("sunflower", 1.2, 10),
  text(" I TuRn "),
  inline("bulb", 1.1, -12),
  text(" IdeAs "),
  inline("camera", 1.1, -8),
  text(" InTo ReaL Pr"),
  inline("bagel", INLINE, 0, "o"),
  text("DucTs "),
  inline("cassette", 0.9, -10),
  text(" ThaT "),
  float("sneaker", 0.3, 0.62, -10, 1.77),
  text("AcTuaLLy WoRk"),
  inline("arm", 1.25, -10),
  text(". RigHt N"),
  inline("orange", INLINE, 0, "o"),
  text("w "),
  inline("snail", 0.75, 4),
  text(" I'm RuNning "),
  inline("toycar", 0.8, -6),
  text(" "),
  float("duck", 0.4, -0.6, -8, 0.88),
  text("HaLcyOn, a StuDi"),
  inline("tomato", INLINE, 0, "o"),
  text(" "),
  inline("hardhat", 0.95, -8),
  text("MaKing "),
  float("strawberry", 0.2, -0.62, -12, 0.65),
  text("WebSites "),
  inline("ear", 1.05, 8),
  text(" WiTh The HaLcyOn "),
  inline("sax", 1.1, -18),
  text(" EffEct. G"),
  inline("dice", INLINE, 0, "o"),
  text("T "),
  inline("dice", 0.9, 12),
  text(" aN IdeA? "),
  inline("tulip", 1.05, -8),
  text(" "),
  inline("gummy", 1.05, 8),
  text(" SaY Hi aT "),
  { t: "link", s: "hi@broganzf.com", href: "mailto:hi@broganzf.com" },
  float("cursor", -0.3, 0.62, -4, 0.86),
  text(" "),
  inline("cherry", 0.95, 8),
  text(" "),
  { t: "strip" },
  text(" fUn. "),
  float("key", -1.4, 0.05, -34, 0.42),
  { t: "link", s: "broganzf.com", href: "/" },
  float("popsicle2", -1.5, 0, 18, 0.44),
  float("cupcake", -0.4, 0.05, -8, 0.6),
];

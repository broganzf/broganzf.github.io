/**
 * Every string the page renders lives here.
 *
 * The layout is a structural port of a personal one-pager; the copy below is
 * deliberately generic placeholder text. Replace it with your own before
 * shipping — nothing else in the code needs to change.
 */

export type BioSegment =
  | { type: "text"; text: string }
  | { type: "link"; text: string; href: string; logo?: "triangle" | "mark" };

export type Row = {
  title: string;
  what?: string;
  when?: string;
  href?: string;
  icon?: "sparkle" | "frame" | "doc";
};

export type ElsewhereIcon = "x" | "instagram" | "linkedin" | "email";

export type Elsewhere = {
  label: string;
  href: string;
  icon: ElsewhereIcon;
  /** resting rotation in degrees, so the icons sit slightly askew */
  tilt: number;
};

export const site = {
  name: "Brogan",

  bio: [
    {
      type: "text",
      text: "I'm a designer and developer building web products end to end — the interface, the front end, and the unglamorous parts that hold them together. That's why I started ",
    },
    {
      type: "link",
      text: "Halcyon",
      href: "https://example.com",
      logo: "triangle",
    },
    {
      type: "text",
      text: ", a small studio shipping sites for early-stage teams. Before that I worked at ",
    },
    {
      type: "link",
      text: "Northwind",
      href: "https://example.com",
      logo: "mark",
    },
    {
      type: "text",
      text: ". In my spare time I make tools for content, and write about whatever I'm learning. ",
    },
  ] satisfies BioSegment[],

  work: [
    { title: "Halcyon", what: "Founder", when: "2024 – Present", href: "https://example.com" },
    { title: "Northwind", what: "Design engineer", when: "2023", href: "https://example.com" },
    { title: "Independent", what: "Product designer", when: "2021 – 2023", href: "https://example.com" },
  ] satisfies Row[],

  products: [
    {
      title: "tools",
      what: "utilities for content",
      href: "https://example.com",
      icon: "sparkle",
    },
    {
      title: "canvas",
      what: "design surface",
      href: "https://example.com",
      icon: "frame",
    },
    {
      title: "clip",
      what: "repo to video",
      href: "https://example.com",
      icon: "doc",
    },
    {
      title: "lumen",
      when: "soon",
    },
  ] satisfies Row[],

  elsewhere: [
    { label: "X", href: "https://example.com", icon: "x", tilt: -9 },
    { label: "Instagram", href: "https://example.com", icon: "instagram", tilt: 7 },
    { label: "LinkedIn", href: "https://example.com", icon: "linkedin", tilt: -6 },
    { label: "Email", href: "mailto:hello@example.com", icon: "email", tilt: 8 },
  ] satisfies Elsewhere[],

  // Eastern Time. The clock shows the zone, never the place.
  timeZone: "America/New_York",
} as const;

import type { Metadata } from "next";
import { FunPoster } from "@/components/FunPoster";

export const metadata: Metadata = {
  title: "brogan | fun",
  description: "A poster you can type on, scroll through, and redecorate.",
  robots: { index: false, follow: false },
};

export default function FunPage() {
  return <FunPoster />;
}

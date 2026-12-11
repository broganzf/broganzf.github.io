import type { Metadata } from "next";
import { StickerWall } from "@/components/StickerWall";

export const metadata: Metadata = {
  title: "fun | brogan",
  description: "A wall of stickers you can drag around.",
};

export default function FunPage() {
  return (
    <main>
      <StickerWall />
    </main>
  );
}

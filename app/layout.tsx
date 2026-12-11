import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Pointer } from "@/components/Pointer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "brogan",
  description: "Designer and developer building web products end to end.",
  metadataBase: new URL("https://broganzf.github.io"),
  openGraph: {
    title: "brogan",
    description: "Designer and developer building web products end to end.",
    url: "https://broganzf.com",
    siteName: "brogan",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "brogan",
    description: "Designer and developer building web products end to end.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e1e1e",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body>
        {children}
        <Pointer />
      </body>
    </html>
  );
}

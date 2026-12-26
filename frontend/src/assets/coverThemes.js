export const COVER_THEMES = [
  {
    id: "coastal-gold",
    image: "/images/cover-art-1.jpg",
    overlay: "linear-gradient(180deg, rgba(20, 28, 56, 0.18) 0%, rgba(16, 22, 46, 0.86) 100%)",
    accent: "#fbbf24",
    text: "#ffffff",
    muted: "rgba(255, 255, 255, 0.84)",
    editionLabel: "COLLECTOR'S EDITION",
  },
  {
    id: "botanical-twilight",
    image: "/images/cover-art-2.jpg",
    overlay: "linear-gradient(180deg, rgba(17, 36, 39, 0.18) 0%, rgba(13, 27, 34, 0.88) 100%)",
    accent: "#f59e0b",
    text: "#fffdf7",
    muted: "rgba(255, 253, 247, 0.84)",
    editionLabel: "BOTANICAL SERIES",
  },
  {
    id: "arch-cosmos",
    image: "/images/cover-art-3.jpg",
    overlay: "linear-gradient(180deg, rgba(46, 21, 45, 0.16) 0%, rgba(33, 15, 39, 0.88) 100%)",
    accent: "#fcd34d",
    text: "#fff9f5",
    muted: "rgba(255, 249, 245, 0.85)",
    editionLabel: "SIGNATURE PRESS",
  },
  {
    id: "indigo-coral",
    image: "/images/cover-art-1.jpg",
    overlay: "linear-gradient(180deg, rgba(30, 36, 72, 0.28) 0%, rgba(30, 36, 72, 0.9) 100%)",
    accent: "#fb7185",
    text: "#ffffff",
    muted: "rgba(255, 255, 255, 0.84)",
    editionLabel: "MODERN CLASSICS",
  },
  {
    id: "emerald-amber",
    image: "/images/cover-art-2.jpg",
    overlay: "linear-gradient(180deg, rgba(13, 72, 68, 0.24) 0%, rgba(10, 46, 44, 0.9) 100%)",
    accent: "#fde68a",
    text: "#f8fffd",
    muted: "rgba(248, 255, 253, 0.85)",
    editionLabel: "FIRST EDITION",
  },
  {
    id: "plum-gold",
    image: "/images/cover-art-3.jpg",
    overlay: "linear-gradient(180deg, rgba(88, 28, 55, 0.22) 0%, rgba(56, 16, 36, 0.9) 100%)",
    accent: "#fbbf24",
    text: "#fffaf5",
    muted: "rgba(255, 250, 245, 0.85)",
    editionLabel: "PREMIER PRINT",
  },
];

export function getBookCoverTheme(seed = "") {
  const value = String(seed || "readnest");
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return COVER_THEMES[hash % COVER_THEMES.length];
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hallo",
    short_name: "Hallo",
    description: "Buy international eSIMs and virtual numbers in Nigeria.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A0F0E",
    theme_color: "#0A0F0E",
    orientation: "portrait",
    categories: ["shopping", "travel", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

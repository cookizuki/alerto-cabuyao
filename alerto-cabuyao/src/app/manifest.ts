import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Alerto-Cabuyao",
    short_name: "Alerto",
    description: "Community hazard reporting for the City of Cabuyao.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#D31135",
    icons: [
      { src: "/assets/favicons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/assets/favicons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

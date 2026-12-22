import type { MetadataRoute } from "next";

/** Lets a browser install PayTrack. It opens on the dashboard, which sends anyone logged out to the login page. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/dashboard",
    name: "PayTrack",
    short_name: "PayTrack",
    description: "See what's safe to spend.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#eceff5",
    theme_color: "#eceff5",
    categories: ["finance"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Add transaction", url: "/dashboard/add", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}

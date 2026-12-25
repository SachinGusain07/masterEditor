import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Master Editor",
    short_name: "Master Editor",
    start_url: "/",
    display: "standalone",
    theme_color: "#374ff4",
    background_color: "#ffffff",
    icons: [192, 512].map((n) => ({
      src: "/master-editor-" + n + ".png",
      sizes: n + "x" + n,
      type: "image/png",
    })),
  };
}

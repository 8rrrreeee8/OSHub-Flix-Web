import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OSHub Flix",
    short_name: "OSHub Flix",
    description:
      "OSHub Flix — فیلم و سریال فارسی، تم مشکی و طلایی، بدون نیاز به تلگرام.",
    id: "/",
    start_url: "/",
    scope: "/",
    lang: "fa",
    dir: "rtl",
    background_color: "#000000",
    theme_color: "#D4AF37",
    display: "standalone",
    categories: ["entertainment"],
    icons: [
      ...([192, 512] as const).map((size) => ({
        src: "/icon-" + size + ".png",
        sizes: size + "x" + size,
        type: "image/png",
        purpose: "any" as const,
      })),
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable" as const,
      },
    ],
  };
}

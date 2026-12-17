import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Krishna Tiffin Centre | कृष्णा टिफिन सेंटर",
    short_name: "Krishna Tiffin",
    description: "100% Pure Vegetarian Homemade Tiffin & Dinner Subscriptions",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8E7",
    theme_color: "#E65100",
    orientation: "portrait",
    icons: [
      {
        src: "/images/hero-tiffin.jpg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}

import { setupCarousel } from "../src/carousel.js";
import { readFileSync } from "node:fs";
export const carouselSource = setupCarousel.toString();
// Keep sample artwork portable when the section is downloaded.
export const demoIcons = new Map(
  ["shipping", "returns", "banner-atelier", "banner-studio"].map((name) => [
    "/liquidforge-demo/" + name + ".svg",
    "data:image/svg+xml;base64," +
      readFileSync(
        new URL("../samples/" + name + ".svg", import.meta.url),
        "base64",
      ),
  ]),
);

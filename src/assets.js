import source from "./carousel.js?raw";
export const carouselSource = source.replace("export function", "function");
import shipping from "../samples/shipping.svg?raw";
import returns from "../samples/returns.svg?raw";
import atelier from "../samples/banner-atelier.svg?raw";
import studio from "../samples/banner-studio.svg?raw";

export const demoIcons = new Map(
  Object.entries({ shipping, returns, "banner-atelier": atelier, "banner-studio": studio }).map(([name, svg]) => [
    "/liquidforge-demo/" + name + ".svg",
    "data:image/svg+xml;base64," + btoa(svg),
  ]),
);

import { productName, version } from "../package.json";
export const appConfig = {
  /** Change it with `node scripts/app-name.mjs "New Name"`. */
  name: productName,
  tagline: "Learn to make games, one lesson at a time.",
  version,
  logo: import.meta.env.BASE_URL + "gdl-logo.svg",
  hero: import.meta.env.BASE_URL + "gdl-hero.svg",
  icon: "",
};

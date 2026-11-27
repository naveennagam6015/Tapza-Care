
import { LayoutConfig } from "../types";
import { normalConfig } from "./normalConfig";

export const festivalConfig: LayoutConfig = {
  ...normalConfig,

  version: 2,

  festival: {
    name: "Diwali",
    greeting: "Wishing you a healthy and happy Diwali!",
    bannerImageUrl: "",
  },

  theme: {
    primary: "#9C4B16",
    secondary: "#FCE8C7",
    background: "#FFF9F0",
    surface: "#FFFFFF",
    textPrimary: "#49260F",
    textSecondary: "#8A684F",
    accent: "#E9A32B",
border: "#E8C99E",
  },

  sections: [
    {
      id: "festival-hero",
      type: "hero_banner",
      background: { kind: "gradient", value: "festival" },
      title: "Happy Diwali!",
      items: [
        {
          greeting: "Celebrate health and happiness",
          subtitle: "Special care for you and your family",
          buttonText: "Explore Services",
        },
      ],
    },
    normalConfig.sections[1],
    normalConfig.sections[3],
    normalConfig.sections[2],
    normalConfig.sections[4],
    {
      id: "festival-offer",
      type: "offer_strip",
      background: { kind: "color", value: "#FCE8C7" },
      title: "Diwali Health Special",
      items: [
        { message: "Give your family the gift of good health!" },
      ],
    },
  ],
};

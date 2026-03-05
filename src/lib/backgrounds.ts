import type { BackgroundConfig } from "./renderer";

export interface BackgroundPreset {
  id: string;
  name: string;
  config: BackgroundConfig;
  preview: string; // CSS gradient string for the swatch
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: "midnight",
    name: "Midnight",
    config: {
      type: "gradient",
      gradientFrom: "#0f0c29",
      gradientTo: "#302b63",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #0f0c29, #302b63)",
  },
  {
    id: "aurora",
    name: "Aurora",
    config: {
      type: "gradient",
      gradientFrom: "#00c3ff",
      gradientTo: "#0070b8",
      gradientAngle: 145,
    },
    preview: "linear-gradient(145deg, #00c3ff, #0070b8)",
  },
  {
    id: "sunset",
    name: "Sunset",
    config: {
      type: "gradient",
      gradientFrom: "#fc5c7d",
      gradientTo: "#6a3093",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #fc5c7d, #6a3093)",
  },
  {
    id: "forest",
    name: "Forest",
    config: {
      type: "gradient",
      gradientFrom: "#134e5e",
      gradientTo: "#71b280",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #134e5e, #71b280)",
  },
  {
    id: "coral",
    name: "Coral",
    config: {
      type: "gradient",
      gradientFrom: "#ff9966",
      gradientTo: "#ff5e62",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #ff9966, #ff5e62)",
  },
  {
    id: "lavender",
    name: "Lavender",
    config: {
      type: "gradient",
      gradientFrom: "#834d9b",
      gradientTo: "#d04ed6",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #834d9b, #d04ed6)",
  },
  {
    id: "gold",
    name: "Gold",
    config: {
      type: "gradient",
      gradientFrom: "#373B44",
      gradientTo: "#4286f4",
      gradientAngle: 145,
    },
    preview: "linear-gradient(145deg, #373B44, #4286f4)",
  },
  {
    id: "charcoal",
    name: "Charcoal",
    config: {
      type: "gradient",
      gradientFrom: "#232526",
      gradientTo: "#414345",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #232526, #414345)",
  },
  {
    id: "mint",
    name: "Mint",
    config: {
      type: "gradient",
      gradientFrom: "#00b09b",
      gradientTo: "#96c93d",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #00b09b, #96c93d)",
  },
  {
    id: "rose",
    name: "Rose",
    config: {
      type: "gradient",
      gradientFrom: "#f8cdda",
      gradientTo: "#1d2b64",
      gradientAngle: 135,
    },
    preview: "linear-gradient(135deg, #f8cdda, #1d2b64)",
  },
  {
    id: "pure-black",
    name: "Black",
    config: {
      type: "solid",
      solidColor: "#000000",
    },
    preview: "#000000",
  },
  {
    id: "pure-white",
    name: "White",
    config: {
      type: "solid",
      solidColor: "#ffffff",
    },
    preview: "#ffffff",
  },
  {
    id: "transparent",
    name: "None",
    config: {
      type: "transparent",
    },
    preview:
      "repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%) 0 0 / 12px 12px",
  },
];

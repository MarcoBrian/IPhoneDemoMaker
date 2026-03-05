export interface GradientStop {
  stop: number;
  color: string;
}

export interface DynamicIsland {
  width: number;
  height: number;
  topMargin: number;
  radius: number;
}

export interface DeviceVariant {
  id: string;
  name: string;
  label: string; // Short display label
  frameGradient: GradientStop[]; // Left-to-right gradient for frame
  frameGradientAngle?: number; // degrees
  buttonColor: string;
  swatch: string; // Color for the UI swatch picker
}

export interface DeviceSpec {
  id: string;
  name: string;
  shortName: string;
  // Screen dimensions (user content area)
  screenWidth: number;
  screenHeight: number;
  // Bezels around screen
  topBezel: number;
  bottomBezel: number;
  leftBezel: number;
  rightBezel: number;
  // Corner radii
  bodyRadius: number;
  screenRadius: number;
  // Features
  dynamicIsland?: DynamicIsland;
  // Inner bezel highlight
  innerBezelWidth: number;
  // Variants
  variants: DeviceVariant[];
  defaultVariant: string;
}

// ─── iPhone 16 Pro ──────────────────────────────────────────────────────────
const iphone16ProVariants: DeviceVariant[] = [
  {
    id: "natural-titanium",
    name: "Natural Titanium",
    label: "Natural",
    swatch: "#B0ADA0",
    buttonColor: "#A8A598",
    frameGradient: [
      { stop: 0.0, color: "#C8C5B8" },
      { stop: 0.15, color: "#B5B2A5" },
      { stop: 0.4, color: "#A8A598" },
      { stop: 0.6, color: "#B0ADA0" },
      { stop: 0.85, color: "#C5C2B5" },
      { stop: 1.0, color: "#B8B5A8" },
    ],
  },
  {
    id: "black-titanium",
    name: "Black Titanium",
    label: "Black",
    swatch: "#3A3A3C",
    buttonColor: "#2E2E30",
    frameGradient: [
      { stop: 0.0, color: "#525254" },
      { stop: 0.2, color: "#3E3E40" },
      { stop: 0.45, color: "#2E2E30" },
      { stop: 0.65, color: "#3A3A3C" },
      { stop: 0.85, color: "#505052" },
      { stop: 1.0, color: "#424244" },
    ],
  },
  {
    id: "white-titanium",
    name: "White Titanium",
    label: "White",
    swatch: "#E0E0DC",
    buttonColor: "#D5D5D0",
    frameGradient: [
      { stop: 0.0, color: "#F0F0EC" },
      { stop: 0.2, color: "#E2E2DE" },
      { stop: 0.45, color: "#D8D8D4" },
      { stop: 0.65, color: "#E0E0DC" },
      { stop: 0.85, color: "#EBEBEA" },
      { stop: 1.0, color: "#E4E4E0" },
    ],
  },
  {
    id: "desert-titanium",
    name: "Desert Titanium",
    label: "Desert",
    swatch: "#C4A882",
    buttonColor: "#B89870",
    frameGradient: [
      { stop: 0.0, color: "#D8BC96" },
      { stop: 0.2, color: "#C8AB82" },
      { stop: 0.45, color: "#B89870" },
      { stop: 0.65, color: "#C4A882" },
      { stop: 0.85, color: "#D5BA90" },
      { stop: 1.0, color: "#CAB088" },
    ],
  },
];

export const IPHONE_16_PRO: DeviceSpec = {
  id: "iphone-16-pro",
  name: "iPhone 16 Pro",
  shortName: "16 Pro",
  screenWidth: 393,
  screenHeight: 852,
  topBezel: 14,
  bottomBezel: 14,
  leftBezel: 14,
  rightBezel: 14,
  bodyRadius: 52,
  screenRadius: 44,
  innerBezelWidth: 1.5,
  dynamicIsland: {
    width: 126,
    height: 37,
    topMargin: 13,
    radius: 20,
  },
  variants: iphone16ProVariants,
  defaultVariant: "natural-titanium",
};

// ─── iPhone 16 Pro Max ──────────────────────────────────────────────────────
export const IPHONE_16_PRO_MAX: DeviceSpec = {
  ...IPHONE_16_PRO,
  id: "iphone-16-pro-max",
  name: "iPhone 16 Pro Max",
  shortName: "16 Pro Max",
  screenWidth: 430,
  screenHeight: 932,
  bodyRadius: 55,
  screenRadius: 47,
  dynamicIsland: {
    width: 132,
    height: 39,
    topMargin: 14,
    radius: 21,
  },
};

// ─── iPhone 16 ──────────────────────────────────────────────────────────────
const iphone16Variants: DeviceVariant[] = [
  {
    id: "black",
    name: "Black",
    label: "Black",
    swatch: "#1A1A1C",
    buttonColor: "#252528",
    frameGradient: [
      { stop: 0.0, color: "#353538" },
      { stop: 0.3, color: "#1F1F22" },
      { stop: 0.6, color: "#161618" },
      { stop: 1.0, color: "#2E2E32" },
    ],
  },
  {
    id: "white",
    name: "White",
    label: "White",
    swatch: "#F2F2EE",
    buttonColor: "#E8E8E4",
    frameGradient: [
      { stop: 0.0, color: "#FEFEF8" },
      { stop: 0.3, color: "#F2F2EE" },
      { stop: 0.6, color: "#E8E8E2" },
      { stop: 1.0, color: "#F5F5F1" },
    ],
  },
  {
    id: "ultramarine",
    name: "Ultramarine",
    label: "Ultramarine",
    swatch: "#3D5EA8",
    buttonColor: "#2E4E98",
    frameGradient: [
      { stop: 0.0, color: "#5070BC" },
      { stop: 0.3, color: "#3D5EA8" },
      { stop: 0.6, color: "#2E4E98" },
      { stop: 1.0, color: "#4868B5" },
    ],
  },
  {
    id: "teal",
    name: "Teal",
    label: "Teal",
    swatch: "#5E9B8E",
    buttonColor: "#4E8B7E",
    frameGradient: [
      { stop: 0.0, color: "#72AFA2" },
      { stop: 0.3, color: "#5E9B8E" },
      { stop: 0.6, color: "#4E8B7E" },
      { stop: 1.0, color: "#68A898" },
    ],
  },
  {
    id: "pink",
    name: "Pink",
    label: "Pink",
    swatch: "#F0B8C8",
    buttonColor: "#E8A8B8",
    frameGradient: [
      { stop: 0.0, color: "#F8CCE0" },
      { stop: 0.3, color: "#F0B8C8" },
      { stop: 0.6, color: "#E8A8B8" },
      { stop: 1.0, color: "#F4C2D0" },
    ],
  },
];

export const IPHONE_16: DeviceSpec = {
  id: "iphone-16",
  name: "iPhone 16",
  shortName: "16",
  screenWidth: 390,
  screenHeight: 844,
  topBezel: 14,
  bottomBezel: 14,
  leftBezel: 14,
  rightBezel: 14,
  bodyRadius: 50,
  screenRadius: 43,
  innerBezelWidth: 1.5,
  dynamicIsland: {
    width: 126,
    height: 37,
    topMargin: 13,
    radius: 20,
  },
  variants: iphone16Variants,
  defaultVariant: "black",
};

// ─── iPhone 16 Plus ─────────────────────────────────────────────────────────
export const IPHONE_16_PLUS: DeviceSpec = {
  ...IPHONE_16,
  id: "iphone-16-plus",
  name: "iPhone 16 Plus",
  shortName: "16 Plus",
  screenWidth: 430,
  screenHeight: 932,
  bodyRadius: 53,
  screenRadius: 46,
  dynamicIsland: {
    width: 130,
    height: 38,
    topMargin: 14,
    radius: 20,
  },
};

// ─── iPhone 15 Pro ──────────────────────────────────────────────────────────
const iphone15ProVariants: DeviceVariant[] = [
  {
    id: "natural-titanium",
    name: "Natural Titanium",
    label: "Natural",
    swatch: "#B0ADA0",
    buttonColor: "#A8A598",
    frameGradient: IPHONE_16_PRO.variants[0].frameGradient,
  },
  {
    id: "black-titanium",
    name: "Black Titanium",
    label: "Black",
    swatch: "#3A3A3C",
    buttonColor: "#2E2E30",
    frameGradient: IPHONE_16_PRO.variants[1].frameGradient,
  },
  {
    id: "white-titanium",
    name: "White Titanium",
    label: "White",
    swatch: "#E0E0DC",
    buttonColor: "#D5D5D0",
    frameGradient: IPHONE_16_PRO.variants[2].frameGradient,
  },
  {
    id: "blue-titanium",
    name: "Blue Titanium",
    label: "Blue",
    swatch: "#6E7E9E",
    buttonColor: "#5E6E8E",
    frameGradient: [
      { stop: 0.0, color: "#8090B0" },
      { stop: 0.2, color: "#6E7E9E" },
      { stop: 0.45, color: "#5E6E8E" },
      { stop: 0.65, color: "#6A7A9A" },
      { stop: 0.85, color: "#7E8EAE" },
      { stop: 1.0, color: "#7280A4" },
    ],
  },
];

export const IPHONE_15_PRO: DeviceSpec = {
  id: "iphone-15-pro",
  name: "iPhone 15 Pro",
  shortName: "15 Pro",
  screenWidth: 393,
  screenHeight: 852,
  topBezel: 14,
  bottomBezel: 14,
  leftBezel: 14,
  rightBezel: 14,
  bodyRadius: 50,
  screenRadius: 43,
  innerBezelWidth: 1.5,
  dynamicIsland: {
    width: 126,
    height: 37,
    topMargin: 13,
    radius: 20,
  },
  variants: iphone15ProVariants,
  defaultVariant: "natural-titanium",
};

// ─── All Devices ─────────────────────────────────────────────────────────────
export const ALL_DEVICES: DeviceSpec[] = [
  IPHONE_16_PRO,
  IPHONE_16_PRO_MAX,
  IPHONE_16,
  IPHONE_16_PLUS,
  IPHONE_15_PRO,
];

export function getDevice(id: string): DeviceSpec {
  return ALL_DEVICES.find((d) => d.id === id) ?? IPHONE_16_PRO;
}

export function getVariant(device: DeviceSpec, variantId: string): DeviceVariant {
  return device.variants.find((v) => v.id === variantId) ?? device.variants[0];
}

// Total device dimensions (frame + screen)
export function deviceTotalWidth(spec: DeviceSpec): number {
  return spec.leftBezel + spec.screenWidth + spec.rightBezel;
}

export function deviceTotalHeight(spec: DeviceSpec): number {
  return spec.topBezel + spec.screenHeight + spec.bottomBezel;
}

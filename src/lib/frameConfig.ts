/**
 * Describes where the screen area sits inside the device PNG frame,
 * in absolute pixels at the PNG's natural (1x) resolution.
 *
 * PNG: /public/devices/iphone-17.png  450 × 920 px
 */
export interface FrameConfig {
  /** Path under /public */
  imagePath: string;
  /** Display name */
  name: string;
  /** Screen rect within the PNG at natural 1× size */
  screen: {
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
  };
  /** Dynamic Island within the PNG at natural 1× size (drawn on top of user content) */
  dynamicIsland?: {
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
  };
}

/**
 * iPhone 17 — 450 × 920 PNG
 *
 * Pixel-accurate values measured from the PNG transparency data:
 *   - Screen transparent area: x=24→425, y=23→911
 *   - Corner radius: ~65px (fitted from corner pixel profile)
 *   - Dynamic Island pill: centered at x=225, top at y=37, 127×36 px
 *
 * NOTE: The PNG already has a transparent screen area — no punch needed.
 */
export const IPHONE_17_CONFIG: FrameConfig = {
  imagePath: "/devices/iphone-17.png",
  name: "iPhone 17",
  screen: {
    x: 24,
    y: 23,
    width: 401,   // 425 - 24
    height: 888,  // 911 - 23
    radius: 65,   // fitted from corner pixel profile
  },
  dynamicIsland: {
    x: 162,  // (225 - 127/2) = 161.5 ≈ 162
    y: 37,
    width: 127,
    height: 36,
    radius: 18,
  },
};

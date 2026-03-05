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
  /** Device body silhouette (used for drop shadow), in natural PNG pixels. */
  body?: {
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
  };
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
 *   - Screen transparent area core: x=25→424, y=24→895
 *   - Corner radius: ~65px (fitted from corner pixel profile)
 *
 * NOTE: This frame includes the notch/camera details already.
 */
export const IPHONE_17_CONFIG: FrameConfig = {
  imagePath: "/devices/iphone-17.png",
  name: "iPhone 17",
  body: {
    x: 9,
    y: 8,
    width: 432,
    height: 904,
    radius: 81,
  },
  screen: {
    x: 25,
    y: 24,
    width: 400,   // 424 - 25 + 1
    height: 872,  // 895 - 24 + 1
    radius: 65,   // fitted from corner pixel profile
  },
};

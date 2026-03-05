# 60fps Mockup (iPhone Demo Maker)

Wrap your screenshots and demo videos in a realistic iPhone frame, with cinematic backgrounds and export‑ready images or looping videos. This project is a small, focused tool for making App Store screenshots, landing page hero images, and social media demos fast.

---

## Features

- **iPhone frame renderer**
  - Pixel‑accurate iPhone 17 frame with configurable screen area and body outline (see `src/lib/frameConfig.ts`).
  - High‑quality canvas rendering with anti‑aliased bezels and device shadow.

- **Screenshot & video support**
  - Upload a **static image** (PNG/JPG) or a **video** (MP4/MOV/WebM).
  - Videos are previewed inline with custom controls (play/pause, scrub, time display).
  - Export as a still image or a looping video mockup.

- **Background presets & custom backgrounds**
  - Curated set of gradient and solid backgrounds (see `src/lib/backgrounds.ts`).
  - Dedicated UI for:
    - Switching between presets.
    - Solid color background.
    - Gradient background (from/to colors + angle).
  - Optional fully transparent background for compositing elsewhere.

- **Layout & framing controls**
  - Control over:
    - **Image fit**: cover / contain / fill.
    - **Padding** around the device.
    - **Zoom** of the phone inside the canvas.
    - **Shadow intensity** for the device.
  - Responsive preview that auto‑scales to available viewport size.

- **Status bar & device details**
  - Optional **status bar** overlay with:
    - Time, battery, Wi‑Fi, and signal indicators.
    - Light / dark theme toggle.
  - Dynamic Island & screen geometry driven by `FrameConfig`.

- **Branding / logo overlay**
  - Upload a logo image and place it around the device:
    - Supported corners: bottom‑right, bottom‑left, top‑right, top‑left.
  - Adjustable **size** and **opacity**.

- **Export**
  - Image export via canvas (PNG).
  - Video export in **WebM** or **MP4** (dependent on browser support and encoder path inside `renderer.ts`).
  - Configurable **export scale** (2x / 3x) for crisp output.

- **Modern, minimal UI**
  - Built with Tailwind CSS, dark theme, and custom scrollbar/range UI.
  - Fully client‑side interaction; no sign‑up, no backend required.

---

## Tech Stack

- **Framework**: Next.js **15** (App Router, `src/app` directory)
- **Language**: TypeScript
- **UI**: React **19**, Tailwind CSS **3**
- **Rendering**: HTML Canvas 2D API for device, background, logo, and media composition

Key files:

- `package.json` – scripts and dependencies.
- `src/app/layout.tsx` – global layout, metadata, and root `<body>`.
- `src/app/page.tsx` – renders the `MockupEditor`.
- `src/components/MockupEditor.tsx` – main editor UI and state management.
- `src/lib/renderer.ts` – low‑level canvas rendering and export helpers.
- `src/lib/frameConfig.ts` – device frame configuration (iPhone 17).
- `src/lib/backgrounds.ts` – curated background presets.
- `src/lib/devices.ts` – device specs/variants for more advanced frame rendering.
- `src/app/globals.css` – global styles + range/scrollbar customisation.
- `tailwind.config.ts` – Tailwind setup and theme extension.

---

## Prerequisites

- **Node.js**: v20+ recommended (works well with Next 15 & React 19).
- **Package manager**: `npm` (default), but `pnpm`/`yarn` would also work with minimal changes.
- A modern browser with good Canvas and WebM/MP4 support (Chrome or Edge recommended for video export).

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the development server

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser.

### 3. Build for production

```bash
npm run build
npm start
```

This runs a production build and starts the Next.js server.

---

## Usage Guide

1. **Open the editor**
   - Visit the root page (`/`). You should see the iPhone mockup editor.

2. **Upload a screenshot or video**
   - Use the **upload zone** on the left:
     - Drag & drop an image/video file, or
     - Click the zone to open the file picker.
   - Supported types:
     - Images: PNG, JPG, etc.
     - Video: MP4, MOV, WebM (depends on browser support).

3. **Adjust background**
   - Pick from built‑in **background presets** (gradients/solids).
   - Or switch to **custom**:
     - **Solid**: choose a single color.
     - **Gradient**: choose from/to colors and adjust the angle.
   - Optionally set **transparent** background to export only the device and content.

4. **Tune framing & appearance**
   - **Image Fit**:
     - `cover`: fill the screen, potentially cropping the edges.
     - `contain`: keep the whole image visible (may show letterbox bars).
     - `fill`: stretch to fit the screen exactly.
   - **Padding**: increase/decrease whitespace around the phone.
   - **Zoom**: make the device appear larger or smaller inside the canvas.
   - **Shadow Intensity**: adjust how strong the device drop shadow appears.

5. **Status bar & details**
   - Toggle the **status bar** on/off.
   - Switch between **light** and **dark** status bar themes.

6. **Branding / logo**
   - Upload a logo file (PNG with transparency recommended).
   - Choose the **corner** where the logo appears.
   - Adjust **size** and **opacity** to fit your layout without overpowering the mockup.

7. **Export**
   - Choose **export scale** (2x or 3x) for higher‑resolution output.
   - Choose export **format**:
     - **Image**: still PNG (via `exportMockup`).
     - **Video**: WebM or MP4 (via `exportVideoMockup`).
   - Click the export button; progress and any errors are surfaced in the UI.

---

## Project Structure (High Level)

```text
src/
  app/
    layout.tsx        # Root layout + metadata
    page.tsx          # Home page → MockupEditor
    globals.css       # Global styles
  components/
    MockupEditor.tsx  # Main editor UI and state
  lib/
    renderer.ts       # Canvas rendering + export helpers
    frameConfig.ts    # iPhone 17 frame definition
    backgrounds.ts    # Background presets
    devices.ts        # Device specs (16/16 Pro/etc.)
tailwind.config.ts    # Tailwind configuration
package.json          # Scripts, deps, project metadata
```

---

## Rendering Pipeline (Conceptual)

At a high level, `MockupEditor` orchestrates rendering via `renderer.ts`:

1. **Preprocess frame**
   - Load the iPhone PNG and create an off‑screen canvas with a pre‑punched transparent screen hole (`preprocessFrame`).
2. **Compose on main canvas**
   - Compute canvas dimensions from:
     - Device native size,
     - Zoom,
     - Padding.
   - Draw **background** (solid/gradient/transparent).
   - Draw the **user media** (image or video) into the screen region, respecting the chosen `ImageFit`.
   - Optionally draw the **status bar** and **dynamic island** overlay.
   - Draw **device shadow** and the phone frame on top.
   - Optionally draw the **logo** card outside the device bounds.
3. **Export**
   - For images, the composed canvas is converted to a PNG.
   - For videos, frames are rendered over time and encoded using browser‑level APIs (see `exportVideoMockup`).

All of this happens client‑side; no server rendering is required for the mockup output.

---

## Assets

- The default frame configuration expects a device PNG at:
  - `public/devices/iphone-17.png`
  - Make sure this file exists when you deploy or run locally; otherwise you will see a console warning from `MockupEditor` and the frame will not load.

You can extend the app by:

- Adding more PNG frames under `public/devices/*`.
- Creating additional `FrameConfig` entries and swapping between them from the UI.

---

## Development Notes

- This project uses the **App Router** with `src/app`. There is no `pages` directory.
- Tailwind scans `src/app/**/*`, `src/components/**/*`, and `src/pages/**/*` (even though you may not use `src/pages`).
- Because this is a React 19 + Next 15 app, use a recent Node version (Node 20+) and keep an eye on relevant release notes for breaking changes.

---

## License

This repository currently does not declare a license. If you plan to make it public or share it more broadly, consider adding an explicit `LICENSE` file (MIT, Apache‑2.0, etc.) that matches how you want others to use this project.


import { FrameConfig } from "./frameConfig";

// ─── Types ───────────────────────────────────────────────────────────────────

export type BackgroundType = "gradient" | "solid" | "transparent";

export interface BackgroundConfig {
  type: BackgroundType;
  solidColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngle?: number;
}

export type ImageFit = "cover" | "contain" | "fill";

export type LogoCorner = "bottomRight" | "bottomLeft" | "topRight" | "topLeft";
export type VideoExportFormat = "webm" | "mp4";

export interface RenderOptions {
  background: BackgroundConfig;
  /** Processed frame canvas (from preprocessFrame). Null = no frame shown. */
  processedFrame: HTMLCanvasElement | null;
  /** Original frame image — needed only for dimensions when processedFrame isn't ready. */
  frameImage: HTMLImageElement | null;
  frameConfig: FrameConfig;
  image: HTMLImageElement | HTMLVideoElement | null;
  imageFit: ImageFit;
  padding: number;
  /** 0.5 | 0.75 | 0.9 | 1.0 — scales device within canvas */
  zoom: number;
  showStatusBar: boolean;
  statusBarTheme: "light" | "dark";
  /** 0–1 shadow intensity. Default 0.8 */
  shadowIntensity?: number;
  /** Optional watermark / brand logo drawn in a corner of the canvas */
  logoImage?: HTMLImageElement | null;
  /** Size of the logo (height in canvas px at renderScale=1). Default 80. */
  logoSize?: number;
  /** Corner to place logo. Default "bottomRight". */
  logoCorner?: LogoCorner;
  /** 0–1 logo opacity. Default 1. */
  logoOpacity?: number;
}

// ─── Path Helper ──────────────────────────────────────────────────────────────

export function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): Path2D {
  const path = new Path2D();
  const cr = Math.min(r, w / 2, h / 2);
  path.moveTo(x + cr, y);
  path.lineTo(x + w - cr, y);
  path.arcTo(x + w, y, x + w, y + cr, cr);
  path.lineTo(x + w, y + h - cr);
  path.arcTo(x + w, y + h, x + w - cr, y + h, cr);
  path.lineTo(x + cr, y + h);
  path.arcTo(x, y + h, x, y + h - cr, cr);
  path.lineTo(x, y + cr);
  path.arcTo(x, y, x + cr, y, cr);
  path.closePath();
  return path;
}

// ─── Pre-process Frame ────────────────────────────────────────────────────────

/**
 * Creates an offscreen canvas copy of the device PNG.
 * The PNG already has a transparent screen area, so no destination-out punch
 * is needed (and would actually harm the anti-aliased bezel edges).
 */
export function preprocessFrame(
  frameImage: HTMLImageElement,
  _config: FrameConfig
): HTMLCanvasElement {
  const { naturalWidth: w, naturalHeight: h } = frameImage;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(frameImage, 0, 0);
  return canvas;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function drawBackground(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  bg: BackgroundConfig
) {
  if (bg.type === "transparent") return;
  if (bg.type === "solid") {
    ctx.fillStyle = bg.solidColor ?? "#000";
    ctx.fillRect(0, 0, canvasW, canvasH);
    return;
  }
  const from = bg.gradientFrom ?? "#1a1a2e";
  const to = bg.gradientTo ?? "#16213e";
  const angleDeg = bg.gradientAngle ?? 135;
  const rad = (angleDeg * Math.PI) / 180;
  const cx = canvasW / 2;
  const cy = canvasH / 2;
  const r = Math.sqrt(canvasW ** 2 + canvasH ** 2) / 2;
  const grad = ctx.createLinearGradient(
    cx - Math.cos(rad) * r,
    cy - Math.sin(rad) * r,
    cx + Math.cos(rad) * r,
    cy + Math.sin(rad) * r
  );
  grad.addColorStop(0, from);
  grad.addColorStop(1, to);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasW, canvasH);
}

function drawFittedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: ImageFit
) {
  const srcW = img instanceof HTMLVideoElement ? img.videoWidth : img.naturalWidth;
  const srcH = img instanceof HTMLVideoElement ? img.videoHeight : img.naturalHeight;
  if (!srcW || !srcH) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const sa = srcW / srcH;
  const da = w / h;

  if (fit === "fill") {
    ctx.drawImage(img, x, y, w, h);
    return;
  }

  let dw: number, dh: number, dx: number, dy: number;
  if (fit === "cover") {
    if (sa > da) {
      dh = h; dw = h * sa; dx = x + (w - dw) / 2; dy = y;
    } else {
      dw = w; dh = w / sa; dx = x; dy = y + (h - dh) / 2;
    }
  } else {
    if (sa > da) {
      dw = w; dh = w / sa; dx = x; dy = y + (h - dh) / 2;
    } else {
      dh = h; dw = h * sa; dx = x + (w - dw) / 2; dy = y;
    }
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawStatusBar(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  screenW: number,
  screenH: number,
  diY: number,
  diH: number,
  scale: number,
  theme: "light" | "dark"
) {
  const color = theme === "dark" ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.92)";
  const fontSize = 15 * scale;
  const barMidY = screenY + (diY - screenY + diH) / 2;
  const pad = 20 * scale;
  const lw = 1.5 * scale;

  ctx.save();
  ctx.font = `600 ${fontSize}px -apple-system, "SF Pro Display", "Helvetica Neue", sans-serif`;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";

  ctx.textAlign = "left";
  ctx.fillText("9:41", screenX + pad, barMidY);

  const rightX = screenX + screenW - pad;
  const batW = 25 * scale, batH = 13 * scale;
  const batCapW = 2.5 * scale, batCapH = 6 * scale;
  const batX = rightX - batW - batCapW;
  const batY = barMidY - batH / 2;
  ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.strokeRect(batX, batY, batW, batH);
  ctx.fillRect(batX + batW, barMidY - batCapH / 2, batCapW, batCapH);
  ctx.fillRect(batX + lw * 2, batY + lw * 2, batW * 0.8 - lw * 2, batH - lw * 4);

  const iconGap = 7 * scale;
  const wifiX = batX - iconGap - 18 * scale;
  const wCX = wifiX + 9 * scale, wCY = barMidY + 3 * scale;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(wCX, wCY, (5 + i * 5) * scale, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.lineWidth = (1.5 + i * 0.3) * scale; ctx.strokeStyle = color; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(wCX, wCY, 1.5 * scale, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();

  const sigX = wifiX - iconGap - 18 * scale;
  for (let i = 0; i < 4; i++) {
    const bw = 3 * scale, bh = (4 + i * 3.5) * scale;
    ctx.fillRect(sigX + i * (bw + 2 * scale), barMidY + 6.5 * scale - bh, bw, bh);
  }
  ctx.restore();
}

function drawLogo(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  size: number,
  corner: LogoCorner,
  opacity: number,
  scale: number,
  padding: number,
  deviceX: number,
  deviceY: number,
  deviceW: number,
  deviceH: number
) {
  const desiredH = size * scale;
  const legacyPad = Math.max(padding * scale * 0.35, 12 * scale);
  const edgePad = Math.max(10 * scale, 4 * scale);
  const deviceGap = Math.max(8 * scale, 4 * scale);
  const minVisibleH = 8 * scale;
  const rawAspect = logo.naturalHeight > 0 ? logo.naturalWidth / logo.naturalHeight : 1;
  const aspect = Math.max(0.2, Math.min(rawAspect, 3)); // cap width at 3x height

  const fitHeight = (maxW: number, maxH: number): number => {
    if (maxW <= 0 || maxH <= 0) return 0;
    return Math.min(desiredH, maxH, maxW / aspect);
  };

  let logoH = desiredH;
  let logoW = desiredH * aspect;

  let x: number, y: number;
  if (corner === "bottomRight") {
    const deviceRight = deviceX + deviceW;
    const deviceBottom = deviceY + deviceH;

    // Prefer the bottom strip under the device (still bottom-right aligned).
    let h = fitHeight(canvasW - edgePad * 2, canvasH - (deviceBottom + deviceGap) - edgePad);
    if (h >= minVisibleH) {
      logoH = h;
      logoW = h * aspect;
      x = canvasW - edgePad - logoW;
      y = canvasH - edgePad - logoH;
    } else {
      // Fallback to the right strip if bottom strip is too shallow.
      h = fitHeight(canvasW - (deviceRight + deviceGap) - edgePad, canvasH - edgePad * 2);
      if (h < minVisibleH) return; // No space outside device without overlap.
      logoH = h;
      logoW = h * aspect;
      x = canvasW - edgePad - logoW;
      y = canvasH - edgePad - logoH;
    }
  } else if (corner === "bottomLeft") {
    x = legacyPad;
    y = canvasH - logoH - legacyPad;
  } else if (corner === "topRight") {
    x = canvasW - logoW - legacyPad;
    y = legacyPad;
  } else {
    x = legacyPad;
    y = legacyPad;
  }

  ctx.save();
  const radius = Math.min(logoW, logoH) * 0.22;
  const logoPath = roundedRectPath(x, y, logoW, logoH, radius);

  // Soft drop shadow for logo card.
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 10 * scale;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4 * scale;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fill(logoPath);

  ctx.shadowColor = "rgba(0,0,0,0)";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.clip(logoPath);
  ctx.globalAlpha = opacity;
  ctx.drawImage(logo, x, y, logoW, logoH);
  ctx.restore();
}

// ─── Main Render ──────────────────────────────────────────────────────────────

export function renderMockup(
  canvas: HTMLCanvasElement,
  options: RenderOptions,
  renderScale: number = 1
) {
  const {
    background,
    processedFrame,
    frameImage,
    frameConfig,
    image,
    imageFit,
    padding,
    zoom,
    showStatusBar,
    statusBarTheme,
    shadowIntensity = 0.8,
    logoImage,
    logoSize = 80,
    logoCorner = "bottomRight",
    logoOpacity = 1,
  } = options;

  const frameSource = processedFrame ?? frameImage;
  if (!frameSource) return;

  const natW = frameImage ? frameImage.naturalWidth : (frameSource as HTMLCanvasElement).width;
  const natH = frameImage ? frameImage.naturalHeight : (frameSource as HTMLCanvasElement).height;

  const s = renderScale;
  const frameW = natW * zoom * s;
  const frameH = natH * zoom * s;

  const pad = padding * s;
  const canvasW = frameW + pad * 2;
  const canvasH = frameH + pad * 2;

  canvas.width = canvasW;
  canvas.height = canvasH;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, canvasW, canvasH);

  // ── Background ──
  drawBackground(ctx, canvasW, canvasH, background);

  const frameX = pad;
  const frameY = pad;

  const sc = frameConfig.screen;
  const scaleF = zoom * s;
  const screenX = frameX + sc.x * scaleF;
  const screenY = frameY + sc.y * scaleF;
  const screenW = sc.width * scaleF;
  const screenH = sc.height * scaleF;
  const screenR = sc.radius * scaleF;
  const screenBleed = 2 * scaleF;
  const body = frameConfig.body;
  const deviceX = frameX + (body?.x ?? 0) * scaleF;
  const deviceY = frameY + (body?.y ?? 0) * scaleF;
  const deviceW = (body?.width ?? natW) * scaleF;
  const deviceH = (body?.height ?? natH) * scaleF;
  const deviceR = (body?.radius ?? sc.radius + 24) * scaleF;

  // ── Shadow around device ──
  const si = Math.max(0, Math.min(1, shadowIntensity));
  if (si > 0) {
    // Strong, slider-driven drop shadow that clearly hugs the phone borders.
    const blur = (12 + 120 * si) * zoom * s;
    const offsetY = (4 + 24 * si) * zoom * s;
    const alpha = 0.15 + 0.7 * si;
    const shadowPath = roundedRectPath(
      deviceX,
      deviceY,
      deviceW,
      deviceH,
      deviceR
    );

    // Render shadow on a temporary layer, then remove the source fill from that
    // layer so anti-aliased frame pixels don't pick up a visible dark border.
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = canvasW;
    shadowCanvas.height = canvasH;
    const shadowCtx = shadowCanvas.getContext("2d");

    if (shadowCtx) {
      shadowCtx.save();
      shadowCtx.shadowColor = `rgba(0,0,0,${alpha})`;
      shadowCtx.shadowBlur = blur;
      shadowCtx.shadowOffsetX = 0;
      shadowCtx.shadowOffsetY = offsetY;
      shadowCtx.fillStyle = "#000";
      shadowCtx.fill(shadowPath);

      shadowCtx.shadowColor = "rgba(0,0,0,0)";
      shadowCtx.shadowBlur = 0;
      shadowCtx.shadowOffsetX = 0;
      shadowCtx.shadowOffsetY = 0;
      shadowCtx.globalCompositeOperation = "destination-out";
      shadowCtx.fill(shadowPath);
      shadowCtx.restore();

      ctx.drawImage(shadowCanvas, 0, 0);
    }
  }

  // ── Screen content ──
  // Clip to screen rect so content stays inside. The frame PNG drawn on top
  // already has a transparent screen hole that perfectly masks the edges.
  ctx.save();
  const screenPath = roundedRectPath(
    screenX - screenBleed,
    screenY - screenBleed,
    screenW + screenBleed * 2,
    screenH + screenBleed * 2,
    screenR + screenBleed
  );
  ctx.clip(screenPath);
  ctx.fillStyle = image ? "#000" : "#111113";
  ctx.fill(screenPath);
  if (image) {
    drawFittedImage(
      ctx,
      image,
      screenX - screenBleed,
      screenY - screenBleed,
      screenW + screenBleed * 2,
      screenH + screenBleed * 2,
      imageFit
    );
  } else {
    const pg = ctx.createLinearGradient(screenX, screenY, screenX, screenY + screenH);
    pg.addColorStop(0, "#1a1a2e");
    pg.addColorStop(1, "#0d0d1a");
    ctx.fillStyle = pg;
    ctx.fill(screenPath);
  }
  ctx.restore();

  // ── Frame PNG (screen already transparent — drawn on top to mask edges) ──
  if (processedFrame) {
    ctx.drawImage(processedFrame, frameX, frameY, frameW, frameH);
  } else if (frameImage) {
    ctx.drawImage(frameImage, frameX, frameY, frameW, frameH);
  }

  // ── Dynamic Island ──
  const di = frameConfig.dynamicIsland;
  if (di) {
    const diX = frameX + di.x * scaleF;
    const diY = frameY + di.y * scaleF;
    const diW = di.width * scaleF;
    const diH = di.height * scaleF;
    const diR = di.radius * scaleF;
    const diPath = roundedRectPath(diX, diY, diW, diH, diR);
    ctx.save();
    ctx.fillStyle = "#000";
    ctx.fill(diPath);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = scaleF;
    ctx.stroke(diPath);
    ctx.restore();

    if (showStatusBar) {
      drawStatusBar(ctx, screenX, screenY, screenW, screenH, diY, diH, scaleF, statusBarTheme);
    }
  } else if (showStatusBar) {
    drawStatusBar(ctx, screenX, screenY, screenW, screenH, screenY + 6 * scaleF, 44 * scaleF, scaleF, statusBarTheme);
  }

  // ── Logo / Watermark ──
  if (logoImage) {
    drawLogo(
      ctx,
      logoImage,
      canvasW,
      canvasH,
      logoSize,
      logoCorner,
      logoOpacity,
      s,
      padding,
      deviceX,
      deviceY,
      deviceW,
      deviceH
    );
  }
}

// ─── Export PNG ───────────────────────────────────────────────────────────────

export async function exportMockup(
  options: RenderOptions,
  exportScale: number = 3
): Promise<Blob> {
  const offscreen = document.createElement("canvas");
  renderMockup(offscreen, options, exportScale);
  return new Promise((resolve, reject) => {
    offscreen.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))),
      "image/png",
      1.0
    );
  });
}

// ─── Export Video (WebM) ──────────────────────────────────────────────────────

export async function exportVideoMockup(
  options: RenderOptions,
  videoEl: HTMLVideoElement,
  exportScale: number = 2,
  onProgress?: (progress: number) => void,
  format: VideoExportFormat = "webm"
): Promise<Blob> {
  return new Promise(async (resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Video export is only available in the browser."));
      return;
    }
    if (typeof (window as any).MediaRecorder === "undefined") {
      reject(
        new Error(
          "This browser does not support MediaRecorder. Try Chrome or Edge for video export."
        )
      );
      return;
    }

    const sourceUrl = videoEl.currentSrc || videoEl.src;
    if (!sourceUrl) {
      reject(new Error("Video source is missing."));
      return;
    }

    const exportVideo = document.createElement("video");
    exportVideo.src = sourceUrl;
    exportVideo.muted = true;
    exportVideo.loop = false;
    exportVideo.playsInline = true;
    exportVideo.preload = "auto";
    exportVideo.playbackRate = 1;
    if (videoEl.crossOrigin) exportVideo.crossOrigin = videoEl.crossOrigin;

    await new Promise<void>((res, rej) => {
      const onLoaded = () => {
        cleanup();
        res();
      };
      const onError = () => {
        cleanup();
        rej(new Error("Failed to load video for export."));
      };
      const timeout = window.setTimeout(() => {
        cleanup();
        rej(new Error("Timed out while preparing video export."));
      }, 5000);
      const cleanup = () => {
        clearTimeout(timeout);
        exportVideo.removeEventListener("loadedmetadata", onLoaded);
        exportVideo.removeEventListener("error", onError);
      };
      exportVideo.addEventListener("loadedmetadata", onLoaded, { once: true });
      exportVideo.addEventListener("error", onError, { once: true });
      exportVideo.load();
    });

    if (!isFinite(exportVideo.duration) || exportVideo.duration <= 0) {
      reject(new Error("Cannot export this video because duration is unavailable."));
      return;
    }

    exportVideo.currentTime = 0;
    await new Promise<void>((res) => {
      const onSeeked = () => {
        exportVideo.removeEventListener("seeked", onSeeked);
        res();
      };
      exportVideo.addEventListener("seeked", onSeeked);
      setTimeout(() => {
        exportVideo.removeEventListener("seeked", onSeeked);
        res();
      }, 1500);
    });

    const canvas = document.createElement("canvas");
    const renderOpts: RenderOptions = { ...options, image: exportVideo };
    renderMockup(canvas, renderOpts, exportScale);

    let mimeType = "video/webm";
    try {
      const candidates =
        format === "mp4"
          ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4"]
          : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
      const MR: typeof MediaRecorder = (window as any).MediaRecorder;
      mimeType =
        candidates.find((t) => typeof MR.isTypeSupported === "function" && MR.isTypeSupported(t)) ??
        "";

      if (!mimeType) {
        reject(
          new Error(
            format === "mp4"
              ? "MP4 export is not supported by this browser. Try WebM, or use Safari for better MP4 support."
              : "WebM export is not supported by this browser."
          )
        );
        return;
      }
    } catch {
      // Fallback to default mime type; recorder will throw if unsupported.
      mimeType = format === "mp4" ? "video/mp4" : "video/webm";
    }

    let stream: MediaStream;
    try {
      const cs = (canvas as any).captureStream;
      if (typeof cs !== "function") {
        throw new Error("captureStream not supported in this browser");
      }
      stream = cs.call(canvas, 60);
    } catch (err) {
      reject(
        err instanceof Error
          ? err
          : new Error("captureStream not supported in this browser")
      );
      return;
    }

    const recorder = new (window as any).MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: Math.max(
        8_000_000,
        Math.min(32_000_000, Math.round(10_000_000 * ((canvas.width * canvas.height) / (1920 * 1080))))
      ),
    });

    const chunks: Blob[] = [];
    let animId = 0;
    let settled = false;
    const cleanup = () => {
      cancelAnimationFrame(animId);
      exportVideo.pause();
      stream.getTracks().forEach((t) => t.stop());
    };
    const settleResolve = (blob: Blob) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(blob);
    };
    const settleReject = (err: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };

    recorder.ondataavailable = (e: BlobEvent) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      settleResolve(new Blob(chunks, { type: mimeType.split(";")[0] }));
    };
    recorder.onerror = (e: Event) => {
      const err = (e as unknown as { error?: Error }).error;
      settleReject(err ?? new Error("Unknown MediaRecorder error"));
    };

    const duration = exportVideo.duration;
    if (onProgress) onProgress(0);
    recorder.start(100);
    try {
      await exportVideo.play();
    } catch {
      if (recorder.state !== "inactive") recorder.stop();
      settleReject(new Error("Could not start export playback. Try pressing play once, then export again."));
      return;
    }

    const loop = () => {
      renderMockup(canvas, renderOpts, exportScale);
      if (onProgress && duration > 0) onProgress(Math.min(1, exportVideo.currentTime / duration));
      if (!exportVideo.ended) {
        animId = requestAnimationFrame(loop);
      } else {
        if (onProgress) onProgress(1);
        if (recorder.state !== "inactive") recorder.stop();
      }
    };
    animId = requestAnimationFrame(loop);

    exportVideo.addEventListener("ended", () => {
      cancelAnimationFrame(animId);
      if (onProgress) onProgress(1);
      if (recorder.state !== "inactive") recorder.stop();
    }, { once: true });
  });
}

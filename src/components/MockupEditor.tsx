"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { BACKGROUND_PRESETS, BackgroundPreset } from "@/lib/backgrounds";
import { IPHONE_17_CONFIG } from "@/lib/frameConfig";
import {
  BackgroundConfig,
  ImageFit,
  LogoCorner,
  RenderOptions,
  VideoExportFormat,
  exportMockup,
  exportVideoMockup,
  preprocessFrame,
  renderMockup,
} from "@/lib/renderer";

// ─── Types ───────────────────────────────────────────────────────────────────

type MediaType = "none" | "image" | "video";
type ZoomLevel = 0.5 | 0.75 | 0.9 | 1;

interface VideoStats {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
}

interface EditorState {
  backgroundPresetId: string;
  background: BackgroundConfig;
  customBgMode: "solid" | "gradient";
  customBgSolidColor: string;
  customBgFromColor: string;
  customBgToColor: string;
  customBgAngle: number;
  imageFit: ImageFit;
  padding: number;
  zoom: ZoomLevel;
  shadowIntensity: number;
  showStatusBar: boolean;
  statusBarTheme: "light" | "dark";
  exportScale: 2 | 3;
  logoSize: number;
  logoCorner: LogoCorner;
  logoOpacity: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatTime(s: number): string {
  if (!isFinite(s)) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

function buildCustomBg(
  mode: "solid" | "gradient",
  solid: string,
  from: string,
  to: string,
  angle: number
): BackgroundConfig {
  return mode === "solid"
    ? { type: "solid", solidColor: solid }
    : { type: "gradient", gradientFrom: from, gradientTo: to, gradientAngle: angle };
}

function usePreviewScale(
  containerRef: React.RefObject<HTMLDivElement | null>,
  canvasW: number,
  canvasH: number
) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      setScale(Math.min((width - 64) / canvasW, (height - 64) / canvasH, 1));
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [containerRef, canvasW, canvasH]);
  return scale;
}

// ─── Color Picker ─────────────────────────────────────────────────────────────

function ColorPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (c: string) => void;
  label?: string;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-xs text-white/40 w-8 shrink-0">{label}</span>}
      <label
        htmlFor={id}
        className="relative w-8 h-8 rounded-lg cursor-pointer ring-1 ring-white/20 hover:ring-white/40 transition-all shrink-0 overflow-hidden block"
        style={{ background: value }}
      >
        <input
          id={id}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />
      </label>
      <span className="text-xs text-white/40 font-mono uppercase">{value}</span>
    </div>
  );
}

// ─── Swatch Button ────────────────────────────────────────────────────────────

function BgSwatch({
  preset,
  selected,
  onClick,
}: {
  preset: BackgroundPreset;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={preset.name}
      className={`w-8 h-8 rounded-lg transition-all ring-offset-2 ring-offset-zinc-900 ${
        selected ? "ring-2 ring-white scale-110" : "hover:scale-105"
      }`}
      style={{ background: preset.preview }}
    />
  );
}

// ─── Upload Zone ──────────────────────────────────────────────────────────────

function UploadZone({
  onImageUpload,
  onVideoUpload,
  mediaType,
}: {
  onImageUpload: (img: HTMLImageElement) => void;
  onVideoUpload: (video: HTMLVideoElement) => void;
  mediaType: MediaType;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadFile = useCallback(
    (file: File) => {
      const url = URL.createObjectURL(file);
      if (file.type.startsWith("image/")) {
        const img = new Image();
        img.onload = () => onImageUpload(img);
        img.src = url;
      } else if (file.type.startsWith("video/")) {
        const video = document.createElement("video");
        video.src = url;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.addEventListener("loadedmetadata", () => onVideoUpload(video), { once: true });
        video.load();
      }
    },
    [onImageUpload, onVideoUpload]
  );

  const hasMedia = mediaType !== "none";

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f) loadFile(f);
      }}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition-all ${
        dragging ? "border-blue-400 bg-blue-500/10" : "border-white/20 bg-white/5 hover:border-white/30"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) loadFile(f);
          e.target.value = "";
        }}
      />
      <div className="flex flex-col items-center gap-2">
        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
          {mediaType === "video" ? (
            <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.277A1 1 0 0121 8.5v7a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          ) : hasMedia ? (
            <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-white/80">
            {hasMedia ? "Replace media" : "Upload screenshot or video"}
          </p>
          <p className="text-xs text-white/40 mt-0.5">PNG · JPG · MP4 · MOV · WebM</p>
        </div>
      </div>
    </div>
  );
}

// ─── Video Controls ───────────────────────────────────────────────────────────

function VideoControls({
  stats,
  onPlayPause,
  onSeek,
}: {
  stats: VideoStats;
  onPlayPause: () => void;
  onSeek: (t: number) => void;
}) {
  return (
    <div className="mt-2 flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
      <button
        onClick={onPlayPause}
        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
      >
        {stats.isPlaying ? (
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg className="w-3 h-3 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
      <input
        type="range"
        min={0}
        max={stats.duration || 1}
        step={0.01}
        value={stats.currentTime}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="flex-1 accent-white h-1"
      />
      <span className="text-xs text-white/40 font-mono tabular-nums shrink-0">
        {formatTime(stats.currentTime)}/{formatTime(stats.duration)}
      </span>
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

function Toggle({ checked, onChange, label }: {
  checked: boolean; onChange: (v: boolean) => void; label: string;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-white/70">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors ${checked ? "bg-blue-500" : "bg-white/20"}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-1"}`} />
      </button>
    </label>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-2">
      {children}
    </p>
  );
}

// ─── Main Editor ──────────────────────────────────────────────────────────────

export default function MockupEditor() {
  const [state, setState] = useState<EditorState>({
    backgroundPresetId: "pure-white",
    background: BACKGROUND_PRESETS.find((p) => p.id === "pure-white")?.config ?? {
      type: "solid",
      solidColor: "#ffffff",
    },
    customBgMode: "solid",
    customBgSolidColor: "#ffffff",
    customBgFromColor: "#ffffff",
    customBgToColor: "#ffffff",
    customBgAngle: 0,
    imageFit: "cover",
    padding: 80,
    zoom: 0.5,
    shadowIntensity: 0.8,
    showStatusBar: false,
    statusBarTheme: "light",
    exportScale: 3,
    logoSize: 80,
    logoCorner: "bottomRight",
    logoOpacity: 1,
  });

  const [frameImage, setFrameImage] = useState<HTMLImageElement | null>(null);
  const processedFrameRef = useRef<HTMLCanvasElement | null>(null);

  const [mediaType, setMediaType] = useState<MediaType>("none");
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoStats, setVideoStats] = useState<VideoStats>({ isPlaying: false, currentTime: 0, duration: 0 });
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const [logoFileName, setLogoFileName] = useState<string | null>(null);
  const logoUploadInputRef = useRef<HTMLInputElement>(null);
  const logoObjectUrlRef = useRef<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);
  const [videoExportFormat, setVideoExportFormat] = useState<VideoExportFormat>("webm");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const renderOptsRef = useRef<RenderOptions | null>(null);
  const previewRenderScaleRef = useRef(1);

  // ── Load frame PNG on mount ──
  useEffect(() => {
    const img = new Image();
    img.onload = () => setFrameImage(img);
    img.onerror = () => console.warn("Frame PNG not found at", IPHONE_17_CONFIG.imagePath);
    img.src = IPHONE_17_CONFIG.imagePath;
  }, []);

  // ── Pre-process frame (punch transparent screen hole) ──
  useEffect(() => {
    if (!frameImage) return;
    processedFrameRef.current = preprocessFrame(frameImage, IPHONE_17_CONFIG);
  }, [frameImage]);

  useEffect(() => {
    return () => {
      if (logoObjectUrlRef.current) {
        URL.revokeObjectURL(logoObjectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const updatePreviewRenderScale = () => {
      previewRenderScaleRef.current = Math.min(window.devicePixelRatio || 1, 3);
    };
    updatePreviewRenderScale();
    window.addEventListener("resize", updatePreviewRenderScale);
    return () => window.removeEventListener("resize", updatePreviewRenderScale);
  }, []);

  // Canvas logical dimensions
  const natW = frameImage?.naturalWidth ?? 450;
  const natH = frameImage?.naturalHeight ?? 920;
  const canvasLogicalW = natW * state.zoom + state.padding * 2;
  const canvasLogicalH = natH * state.zoom + state.padding * 2;

  const previewScale = usePreviewScale(previewContainerRef, canvasLogicalW, canvasLogicalH);

  const currentMedia = mediaType === "image" ? uploadedImage : mediaType === "video" ? videoRef.current : null;

  const renderOptions: RenderOptions = {
    background: state.background,
    processedFrame: processedFrameRef.current,
    frameImage,
    frameConfig: IPHONE_17_CONFIG,
    image: currentMedia,
    imageFit: state.imageFit,
    padding: state.padding,
    zoom: state.zoom,
    showStatusBar: state.showStatusBar,
    statusBarTheme: state.statusBarTheme,
    shadowIntensity: state.shadowIntensity,
    logoImage,
    logoSize: state.logoSize,
    logoCorner: "bottomRight",
    logoOpacity: state.logoOpacity,
  };
  renderOptsRef.current = renderOptions;

  // ── RAF render loop ──
  useEffect(() => {
    let rafId: number;
    const loop = () => {
      if (canvasRef.current && renderOptsRef.current) {
        renderMockup(canvasRef.current, renderOptsRef.current, previewRenderScaleRef.current);
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // ── Video event listeners ──
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setVideoStats((s) => ({ ...s, currentTime: video.currentTime }));
    const onPlay = () => setVideoStats((s) => ({ ...s, isPlaying: true }));
    const onPause = () => setVideoStats((s) => ({ ...s, isPlaying: false }));
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, [mediaType]);

  // ── Background helpers ──
  const setBackground = (preset: BackgroundPreset) =>
    setState((s) => ({ ...s, backgroundPresetId: preset.id, background: preset.config }));

  const setCustomBgMode = (mode: "solid" | "gradient") =>
    setState((s) => ({ ...s, customBgMode: mode, backgroundPresetId: "custom", background: buildCustomBg(mode, s.customBgSolidColor, s.customBgFromColor, s.customBgToColor, s.customBgAngle) }));
  const setCustomBgSolidColor = (c: string) =>
    setState((s) => ({ ...s, customBgSolidColor: c, backgroundPresetId: "custom", background: buildCustomBg("solid", c, s.customBgFromColor, s.customBgToColor, s.customBgAngle) }));
  const setCustomBgFromColor = (c: string) =>
    setState((s) => ({ ...s, customBgFromColor: c, backgroundPresetId: "custom", background: buildCustomBg("gradient", s.customBgSolidColor, c, s.customBgToColor, s.customBgAngle) }));
  const setCustomBgToColor = (c: string) =>
    setState((s) => ({ ...s, customBgToColor: c, backgroundPresetId: "custom", background: buildCustomBg("gradient", s.customBgSolidColor, s.customBgFromColor, c, s.customBgAngle) }));
  const setCustomBgAngle = (angle: number) =>
    setState((s) => ({ ...s, customBgAngle: angle, backgroundPresetId: "custom", background: buildCustomBg("gradient", s.customBgSolidColor, s.customBgFromColor, s.customBgToColor, angle) }));

  // ── Media handlers ──
  const handleImageUpload = useCallback((img: HTMLImageElement) => {
    if (videoRef.current) { videoRef.current.pause(); URL.revokeObjectURL(videoRef.current.src); videoRef.current = null; }
    setUploadedImage(img);
    setMediaType("image");
    setVideoStats({ isPlaying: false, currentTime: 0, duration: 0 });
  }, []);

  const handleVideoUpload = useCallback((video: HTMLVideoElement) => {
    if (videoRef.current) { videoRef.current.pause(); URL.revokeObjectURL(videoRef.current.src); }
    videoRef.current = video;
    setUploadedImage(null);
    setMediaType("video");
    setVideoStats({ isPlaying: false, currentTime: 0, duration: video.duration });
  }, []);

  const togglePlayPause = () => { const v = videoRef.current; if (v) v.paused ? v.play() : v.pause(); };
  const seekVideo = (t: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = t;
    setVideoStats((s) => ({ ...s, currentTime: t }));
  };

  const handleLogoUpload = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (logoObjectUrlRef.current) {
        URL.revokeObjectURL(logoObjectUrlRef.current);
      }
      logoObjectUrlRef.current = url;
      setLogoImage(img);
      setLogoFileName(file.name);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }, []);

  const removeLogo = useCallback(() => {
    if (logoObjectUrlRef.current) {
      URL.revokeObjectURL(logoObjectUrlRef.current);
      logoObjectUrlRef.current = null;
    }
    setLogoImage(null);
    setLogoFileName(null);
    if (logoUploadInputRef.current) logoUploadInputRef.current.value = "";
  }, []);

  // ── Exports ──
  const handleExportPng = async () => {
    setExportError(null);
    setIsExporting(true);
    try {
      const blob = await exportMockup({ ...renderOptions, image: currentMedia }, state.exportScale);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "iphone-17-mockup.png"; a.click();
      URL.revokeObjectURL(url);
    } finally { setIsExporting(false); }
  };

  const handleExportVideo = async () => {
    const video = videoRef.current;
    if (!video) return;
    setExportError(null);
    setIsExporting(true);
    setExportProgress(0);
    try {
      const blob = await exportVideoMockup(
        renderOptions,
        video,
        state.exportScale,
        (p) => setExportProgress(Math.round(p * 100)),
        videoExportFormat
      );
      const url = URL.createObjectURL(blob);
      const ext = videoExportFormat === "mp4" ? "mp4" : "webm";
      const a = document.createElement("a"); a.href = url; a.download = `iphone-17-mockup.${ext}`; a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      const message =
        err instanceof Error
          ? err.message
          : "Video export failed. Try a different browser (Chrome or Edge) and ensure it supports WebM recording.";
      setExportError(message);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const isCustomBg = state.backgroundPresetId === "custom";
  const ZOOM_LEVELS: ZoomLevel[] = [0.5, 0.75, 0.9, 1];

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-white overflow-hidden">
      {/* ── Header ── */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/8 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 24 24">
              <rect x="5" y="2" width="14" height="20" rx="3" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-semibold leading-none">60fps Mockup</h1>
            <p className="text-xs text-white/40 mt-0.5">iPhone 17 mockup generator</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            {mediaType === "video" && (
              <>
                <select
                  value={videoExportFormat}
                  onChange={(e) => setVideoExportFormat(e.target.value as VideoExportFormat)}
                  disabled={isExporting}
                  className="bg-white/10 text-white text-sm px-2 py-2 rounded-lg border border-white/20 disabled:opacity-60"
                >
                  <option value="webm">WebM</option>
                  <option value="mp4">MP4 (browser support varies)</option>
                </select>
                <button
                  onClick={handleExportVideo}
                  disabled={isExporting}
                  className="flex items-center gap-2 bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-60"
                >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.277A1 1 0 0121 8.5v7a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                {isExporting && exportProgress > 0 ? `${exportProgress}%` : `Export ${videoExportFormat.toUpperCase()}`}
                </button>
              </>
            )}
            <button
              onClick={handleExportPng}
              disabled={isExporting}
              className="flex items-center gap-2 bg-white text-black text-sm font-semibold px-4 py-2 rounded-lg hover:bg-white/90 transition-colors disabled:opacity-60"
            >
              {isExporting && exportProgress === 0 ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Exporting…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {mediaType === "video" ? "Export Frame" : "Export PNG"}
                </>
              )}
            </button>
          </div>
          {exportError && (
            <p className="text-xs text-red-400 text-right max-w-xs">
              {exportError}
            </p>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar ── */}
        <aside className="w-72 shrink-0 border-r border-white/8 overflow-y-auto p-5 flex flex-col gap-6">

          {/* Upload */}
          <section>
            <SectionLabel>{mediaType === "video" ? "Video" : "Screenshot"}</SectionLabel>
            <UploadZone
              onImageUpload={handleImageUpload}
              onVideoUpload={handleVideoUpload}
              mediaType={mediaType}
            />
            {mediaType === "video" && (
              <VideoControls stats={videoStats} onPlayPause={togglePlayPause} onSeek={seekVideo} />
            )}
            {mediaType !== "none" && (
              <div className="mt-3">
                <p className="text-xs text-white/40 mb-2">Fit</p>
                <div className="flex gap-2">
                  {(["cover", "contain", "fill"] as ImageFit[]).map((fit) => (
                    <button key={fit} onClick={() => setState((s) => ({ ...s, imageFit: fit }))}
                      className={`flex-1 text-xs py-1.5 rounded-lg capitalize transition-colors ${state.imageFit === fit ? "bg-white/15 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}
                    >
                      {fit}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Logo */}
          <section>
            <SectionLabel>Logo</SectionLabel>
            <input
              ref={logoUploadInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLogoUpload(f);
                e.target.value = "";
              }}
            />
            <div className="flex gap-2">
              <button
                onClick={() => logoUploadInputRef.current?.click()}
                className="flex-1 text-xs py-2 rounded-lg font-medium transition-colors bg-white/15 text-white hover:bg-white/20"
              >
                {logoImage ? "Replace Logo" : "Upload Logo"}
              </button>
              {logoImage && (
                <button
                  onClick={removeLogo}
                  className="text-xs px-3 py-2 rounded-lg bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-white/40 mt-2">
              {logoFileName ? `${logoFileName} · bottom-right` : "PNG, JPG, SVG. Logo is placed at bottom-right."}
            </p>
          </section>

          {/* Background */}
          <section>
            <SectionLabel>Background</SectionLabel>
            <div className="flex flex-wrap gap-2 mb-4">
              {BACKGROUND_PRESETS.map((preset) => (
                <BgSwatch key={preset.id} preset={preset} selected={state.backgroundPresetId === preset.id} onClick={() => setBackground(preset)} />
              ))}
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-white/30">Custom</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <div className="flex gap-2 mb-3">
              {(["solid", "gradient"] as const).map((m) => (
                <button key={m} onClick={() => setCustomBgMode(m)}
                  className={`flex-1 text-xs py-1.5 rounded-lg capitalize transition-colors ${isCustomBg && state.customBgMode === m ? "bg-white/15 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}
                >
                  {m}
                </button>
              ))}
            </div>

            {state.customBgMode === "solid" ? (
              <ColorPicker label="Color" value={state.customBgSolidColor} onChange={setCustomBgSolidColor} />
            ) : (
              <div className="flex flex-col gap-2.5">
                <ColorPicker label="From" value={state.customBgFromColor} onChange={setCustomBgFromColor} />
                <ColorPicker label="To" value={state.customBgToColor} onChange={setCustomBgToColor} />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/40 w-8 shrink-0">Angle</span>
                  <input type="range" min={0} max={360} step={5} value={state.customBgAngle} onChange={(e) => setCustomBgAngle(Number(e.target.value))} className="flex-1 accent-white" />
                  <span className="text-xs text-white/40 font-mono w-8 text-right">{state.customBgAngle}°</span>
                </div>
              </div>
            )}
          </section>

          {/* Zoom */}
          <section>
            <SectionLabel>Zoom</SectionLabel>
            <div className="flex gap-2">
              {ZOOM_LEVELS.map((z) => (
                <button key={z} onClick={() => setState((s) => ({ ...s, zoom: z }))}
                  className={`flex-1 text-xs py-2 rounded-lg font-medium transition-colors ${state.zoom === z ? "bg-white/15 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}
                >
                  {z}x
                </button>
              ))}
            </div>
          </section>

          {/* Padding */}
          <section>
            <SectionLabel>Padding</SectionLabel>
            <div className="flex items-center gap-3">
              <input type="range" min={0} max={160} step={8} value={state.padding} onChange={(e) => setState((s) => ({ ...s, padding: Number(e.target.value) }))} className="flex-1 accent-white" />
              <span className="text-sm text-white/60 w-8 text-right">{state.padding}</span>
            </div>
          </section>

          {/* Shadow */}
          <section>
            <SectionLabel>Shadow</SectionLabel>
            <div className="flex items-center gap-3">
              <input type="range" min={0} max={1} step={0.05} value={state.shadowIntensity} onChange={(e) => setState((s) => ({ ...s, shadowIntensity: Number(e.target.value) }))} className="flex-1 accent-white" />
              <span className="text-sm text-white/60 w-8 text-right">{Math.round(state.shadowIntensity * 100)}%</span>
            </div>
          </section>

          {/* Status Bar */}
          <section className="flex flex-col gap-3">
            <SectionLabel>Status Bar</SectionLabel>
            <Toggle checked={state.showStatusBar} onChange={(v) => setState((s) => ({ ...s, showStatusBar: v }))} label="Show status bar" />
            {state.showStatusBar && (
              <div>
                <p className="text-xs text-white/40 mb-2">Theme</p>
                <div className="flex gap-2">
                  {(["light", "dark"] as const).map((t) => (
                    <button key={t} onClick={() => setState((s) => ({ ...s, statusBarTheme: t }))}
                      className={`flex-1 text-xs py-1.5 rounded-lg capitalize transition-colors ${state.statusBarTheme === t ? "bg-white/15 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Export Resolution */}
          <section>
            <SectionLabel>Export Resolution</SectionLabel>
            <div className="flex gap-2">
              {([2, 3] as const).map((scale) => (
                <button key={scale} onClick={() => setState((s) => ({ ...s, exportScale: scale }))}
                  className={`flex-1 text-xs py-1.5 rounded-lg transition-colors ${state.exportScale === scale ? "bg-white/15 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}
                >
                  {scale}x&nbsp;<span className="opacity-60">({Math.round(canvasLogicalW * scale / 100) / 10}k)</span>
                </button>
              ))}
            </div>
          </section>

        </aside>

        {/* ── Canvas Preview ── */}
        <main
          ref={previewContainerRef}
          className="flex-1 flex items-center justify-center overflow-hidden"
          style={{ background: "radial-gradient(ellipse at center, #1a1a24 0%, #09090b 70%)" }}
        >
          <div
            style={{
              transform: `scale(${previewScale})`,
              transformOrigin: "center center",
              width: canvasLogicalW,
              height: canvasLogicalH,
            }}
          >
            <canvas
              ref={canvasRef}
              style={{ width: canvasLogicalW, height: canvasLogicalH, display: "block", borderRadius: 8 }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

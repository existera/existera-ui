import { useEffect, useRef, useState } from "react";

type Source = File | string | undefined;
type ThumbnailOptions = { kind?: "image" | "video"; fit?: "cover" | "contain" };
type Media = { element: CanvasImageSource; width: number; height: number };

/** Used when the canvas has no layout size yet. */
const FALLBACK_SIZE = 96;

/** Both loaders return a function that stops the download. */
function loadImage(url: string, onLoad: (media: Media) => void, onError: () => void) {
  const image = new Image();
  image.onload = () => onLoad({ element: image, width: image.naturalWidth, height: image.naturalHeight });
  image.onerror = onError;
  image.src = url;
  return () => {
    image.onload = image.onerror = null;
    image.removeAttribute("src");
  };
}

function loadVideoFrame(url: string, onLoad: (media: Media) => void, onError: () => void) {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "metadata";
  // Safari only decodes a frame after a seek.
  video.onloadedmetadata = () => {
    video.currentTime = Math.min(0.1, (video.duration || 0) / 2);
  };
  const onFrame = () => onLoad({ element: video, width: video.videoWidth, height: video.videoHeight });
  // "seeked" comes before the frame can be drawn, so it only serves browsers without the frame callback.
  const frameRequest = video.requestVideoFrameCallback?.(onFrame);
  if (frameRequest === undefined) video.onseeked = onFrame;
  video.onerror = onError;
  video.src = url;
  return () => {
    if (frameRequest !== undefined) video.cancelVideoFrameCallback(frameRequest);
    video.onloadedmetadata = video.onseeked = video.onerror = null;
    video.removeAttribute("src");
    video.load();
  };
}

/** Draws the media at the size the canvas has on screen. */
function draw(canvas: HTMLCanvasElement, media: Media, fit: "cover" | "contain") {
  const context = canvas.getContext("2d");
  if (!context || !media.width || !media.height) return false;
  const ratio = window.devicePixelRatio || 1;
  const across = ((canvas.clientWidth || FALLBACK_SIZE) * ratio) / media.width;
  const down = ((canvas.clientHeight || FALLBACK_SIZE) * ratio) / media.height;
  const scale = fit === "cover" ? Math.max(across, down) : Math.min(across, down);
  canvas.width = Math.max(1, Math.round(media.width * scale));
  canvas.height = Math.max(1, Math.round(media.height * scale));
  context.imageSmoothingQuality = "high";
  context.drawImage(media.element, 0, 0, canvas.width, canvas.height);
  return true;
}

/**
 * A small copy of an image, or of a video's first frame, for icons and avatars: the original is loaded once the
 * canvas comes near the screen, and released as soon as it is drawn. A canvas also accepts images from other
 * origins, which could not be read back into a file.
 */
export function useThumbnail(source: Source, { kind = "image", fit = "cover" }: ThumbnailOptions = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Kept with its source, so a new one starts over as "loading".
  const [settled, setSettled] = useState<{ source: Source; ready: boolean }>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!source || !canvas) return;
    let release: (() => void) | undefined;

    const start = () => {
      const url = typeof source === "string" ? source : URL.createObjectURL(source);
      const settle = (ready: boolean) => {
        release?.();
        setSettled({ source, ready });
      };
      const load = kind === "video" ? loadVideoFrame : loadImage;
      const stop = load(
        url,
        (media) => settle(draw(canvas, media, fit)),
        () => settle(false),
      );
      release = () => {
        release = undefined;
        stop();
        if (url !== source) URL.revokeObjectURL(url);
      };
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        start();
      },
      { rootMargin: "200px" },
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      release?.();
    };
  }, [source, kind, fit]);

  const current = settled?.source === source ? settled : undefined;
  return { canvasRef, ready: current?.ready === true, failed: current?.ready === false };
}

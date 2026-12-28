"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Download, Image, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { openUrl } from "../../utils/openUrl";
import ExButton from "../Button/ExButton";
import type { ExImageViewerProps } from "./props/ExImageViewerProps";

const MIN_SCALE = 1;
const MAX_SCALE = 5;

export default function ExImageViewer({
  name,
  alt,
  url,
  file,
  onClose,
}: ExImageViewerProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(true, dialogRef, null, undefined, onClose);
  const [transform, setTransform] = useState({
    scale: 1,
    x: 0,
    y: 0,
  });
  const dragging = useRef(false);
  const start = useRef({
    x: 0,
    y: 0,
  });
  const pointers = useRef<Map<number, PointerEvent>>(new Map());
  const lastDistance = useRef<number | null>(null);
  const [showZoom, setShowZoom] = useState(false);
  const zoomTimeout = useRef<number | null>(null);

  const showZoomIndicator = () => {
    setShowZoom(true);
    if (zoomTimeout.current) {
      window.clearTimeout(zoomTimeout.current);
    }
    zoomTimeout.current = window.setTimeout(() => {
      setShowZoom(false);
    }, 1000);
  };

  const imageUrl = useMemo(() => {
    if (url) return url;
    if (file) return URL.createObjectURL(file);
    return "";
  }, [url, file]);

  useEffect(() => {
    return () => {
      if (zoomTimeout.current) {
        window.clearTimeout(zoomTimeout.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!file) return;
    return () => {
      URL.revokeObjectURL(imageUrl);
    };
  }, [file, imageUrl]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const clampScale = (value: number) =>
    Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));

  const updateScale = (value: number) => {
    const scale = clampScale(value);
    setTransform((prev) => ({
      scale,
      x: scale === 1 ? 0 : prev.x,
      y: scale === 1 ? 0 : prev.y,
    }));
    showZoomIndicator();
  };

  const pan = (x: number, y: number) => {
    setTransform(previous => {
      const limit = 350 * (previous.scale - 1);
      return { ...previous, x: Math.max(-limit, Math.min(limit, previous.x + x)), y: Math.max(-limit, Math.min(limit, previous.y + y)) };
    });
  };
  const reset = () => {
    setTransform({
      scale: 1,
      x: 0,
      y: 0,
    });
  };

  const download = async () => {
    try {
      let blob: Blob;
      if (file) {
        blob = file;
      } else {
        const response = await fetch(imageUrl);
        blob = await response.blob();
      }
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error(error);
      openUrl(imageUrl);
    }
  };

  const getDistance = (a: PointerEvent, b: PointerEvent) => {
    const dx = a.clientX - b.clientX;
    const dy = a.clientY - b.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, e.nativeEvent);
    if (transform.scale > 1 && pointers.current.size === 1) {
      dragging.current = true;
      start.current = {
        x: e.clientX - transform.x,
        y: e.clientY - transform.y,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, e.nativeEvent);
    const events = [...pointers.current.values()];
    if (events.length === 2) {
      const distance = getDistance(events[0], events[1]);
      if (lastDistance.current === null) {
        lastDistance.current = distance;
        return;
      }
      const delta = distance - lastDistance.current;
      if (Math.abs(delta) > 1) {
        updateScale(transform.scale + delta * 0.005);
        lastDistance.current = distance;
      }
      return;
    }
    if (!dragging.current || transform.scale === 1) {
      return;
    }
    const limit = 350 * (transform.scale - 1);
    const x = Math.max(-limit, Math.min(limit, e.clientX - start.current.x));
    const y = Math.max(-limit, Math.min(limit, e.clientY - start.current.y));
    setTransform((prev) => ({
      ...prev,
      x,
      y,
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
    dragging.current = false;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) {
      lastDistance.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    updateScale(transform.scale + delta);
  };

  const handleDoubleClick = () => {
    const nextScale =
      transform.scale >= MAX_SCALE
        ? MIN_SCALE
        : Math.min(transform.scale + 0.5, MAX_SCALE);
    updateScale(nextScale);
    if (nextScale === MIN_SCALE) {
      setTransform({
        scale: MIN_SCALE,
        x: 0,
        y: 0,
      });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        className="ex-glass-blur fixed inset-0 z-999999 bg-panel-thick backdrop-blur-md"
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        exit={{
          opacity: 0,
        }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={name ? `Image viewer: ${name}` : "Image viewer"}
      >
        <div
          className="ex-glass-fill relative z-999999 flex items-center justify-between border-b border-white/10 bg-background px-4 py-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex max-w-[55%] min-w-0 items-center gap-2 font-medium">
            <Image size={20} className="shrink-0" aria-hidden="true" />
            <span className="truncate select-none">{name}</span>
          </div>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {transform.scale !== 1 && (
                <motion.div
                  key="zoom-reset"
                  initial={{
                    opacity: 0,
                    scale: 0.8,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.8,
                  }}
                >
                  <ExButton
                    variant="soft"
                    color="secondary"
                    iconOnly
                    aria-label="Reset zoom"
                    onClick={reset}
                  >
                    <RotateCcw size={16} aria-label="Reset zoom" />
                  </ExButton>
                </motion.div>
              )}
              {transform.scale !== 1 && (
                <motion.div
                  key="zoom-out"
                  initial={{
                    opacity: 0,
                    scale: 0.8,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.8,
                  }}
                >
                  <ExButton
                    variant="soft"
                    color="secondary"
                    iconOnly
                    aria-label="Zoom out"
                    onClick={() => updateScale(transform.scale - 0.25)}
                  >
                    <ZoomOut size={16} aria-label="Zoom out" />
                  </ExButton>
                </motion.div>
              )}
            </AnimatePresence>
            <ExButton
              variant="soft"
              color="secondary"
              iconOnly
              aria-label="Zoom in"
                    onClick={() => updateScale(transform.scale + 0.25)}
            >
              <ZoomIn size={16} aria-label="Zoom in" />
            </ExButton>
            <ExButton
              variant="soft"
              color="secondary"
              iconOnly
              aria-label="Download image"
                    onClick={download}
            >
              <Download size={16} aria-label="Download image" />
            </ExButton>
            <ExButton variant="soft" color="danger" iconOnly aria-label="Close image viewer" onClick={onClose}>
              <X size={16} aria-label="Close image viewer" />
            </ExButton>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Image canvas"
          aria-keyshortcuts={transform.scale > 1 ? "ArrowLeft ArrowRight ArrowUp ArrowDown" : undefined}
          onKeyDown={event => {
            if (event.target !== event.currentTarget || transform.scale <= 1) return;
            const directions: Record<string, [number, number]> = {ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]};
            const direction = directions[event.key];
            if (direction) { event.preventDefault(); pan(...direction); }
          }}
          className="relative flex h-[calc(100%-65px)] w-full items-center justify-center overflow-hidden"
          onClick={(e) => e.stopPropagation()}
          onWheel={handleWheel}
        >
          {transform.scale > 1 && <div role="group" aria-label="Pan image" className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-md border border-field-border bg-panel p-1.5">
            <ExButton size="sm" variant="text" color="secondary" iconOnly aria-label="Pan left" onClick={() => pan(40,0)}><ArrowLeft size={16} /></ExButton>
            <ExButton size="sm" variant="text" color="secondary" iconOnly aria-label="Pan right" onClick={() => pan(-40,0)}><ArrowRight size={16} /></ExButton>
            <ExButton size="sm" variant="text" color="secondary" iconOnly aria-label="Pan up" onClick={() => pan(0,40)}><ArrowUp size={16} /></ExButton>
            <ExButton size="sm" variant="text" color="secondary" iconOnly aria-label="Pan down" onClick={() => pan(0,-40)}><ArrowDown size={16} /></ExButton>
          </div>}
          <AnimatePresence>
            {showZoom && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -12,
                  scale: 0.9,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  y: -12,
                  scale: 0.9,
                }}
                transition={{
                  duration: 0.2,
                }}
                className="pointer-events-none absolute top-20 left-1/2 z-9999 -translate-x-1/2"
              >
                <div className="rounded-md bg-black/70 px-2 py-1 backdrop-blur-md">
                  <span className="text-sm font-medium text-white select-none">
                    {Math.round(transform.scale * 100)}%
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.img
            src={imageUrl}
            alt={alt ?? name}
            draggable={false}
            onDoubleClick={handleDoubleClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerUp}
            animate={{
              scale: transform.scale,
              x: transform.x,
              y: transform.y,
            }}
            transition={{
              type: "tween",
              duration: 0.08,
              ease: "easeOut",
            }}
            style={{
              touchAction: "none",
              userSelect: "none",
            }}
            className={`max-h-full max-w-full object-contain ${
              transform.scale === 1
                ? "cursor-zoom-in"
                : "cursor-grab active:cursor-grabbing"
            }`}
          />
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
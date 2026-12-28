"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { ExplorerIconShadowClass } from "./class/ExExplorerItemClass";

/** The size the symbol inside the file is drawn for; other sizes scale it along. */
const BASE_SIZE = 80;

export default function ExFileIcon({
  children,
  hexColor = "#64B5F6",
  size = BASE_SIZE,
}: {
  children?: ReactNode;
  hexColor?: string;
  size?: number;
}) {
  const shadowId = useId();

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width={size} height={size} fill="none" className={ExplorerIconShadowClass} aria-hidden="true">
        <defs>
          <filter id={shadowId} x="20" y="0" width="24" height="24" filterUnits="userSpaceOnUse">
            <feDropShadow dx="-1.5" dy="1.5" stdDeviation="1.5" floodColor="#000" floodOpacity="0.18" />
          </filter>
        </defs>
        <path d="M10 4h18l12 12v24a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4h14Z" fill={hexColor} />
        <g filter={`url(#${shadowId})`} aria-hidden="true">
          <path d="M28 4l12 12h-10a2.5 2.5 0 0 1-2.5-2.5V4Z" fill="#E3F2FD" />
        </g>
        <path d="M28 4l12 12h-10a2.5 2.5 0 0 1-2.5-2.5V4Z" fill="#fff" opacity="0.25" aria-hidden="true" />
      </svg>
      <div className="absolute inset-0 left-1 top-3.5 flex items-center justify-center text-white" style={{ zoom: size / BASE_SIZE }} role="img" aria-label="File icon">
        {children}
      </div>
    </div>
  );
}

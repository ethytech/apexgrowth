import { useId } from "react";

const STAR =
  "M100 0 C108 70 130 92 200 100 C130 108 108 130 100 200 C92 130 70 108 0 100 C70 92 92 70 100 0 Z";

export function StarGraphic({ className }: { className?: string }) {
  const id = useId();
  const body = `${id}-body`;
  const shine = `${id}-shine`;

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#8d8d94" />
          <stop offset="0.6" stopColor="#2a2a2e" />
          <stop offset="1" stopColor="#c9c9ce" />
        </linearGradient>
        <radialGradient id={shine} cx="0.35" cy="0.3" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={STAR} fill={`url(#${body})`} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.8" />
      <path d={STAR} fill={`url(#${shine})`} />
    </svg>
  );
}
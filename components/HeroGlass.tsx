"use client";

import { useEffect, useState } from "react";

function buildLensTileDataUrl(size = 28): string {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size / 2;
  const radius = size * 0.47;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dx = (x + 0.5 - half) / radius;
      const dy = (y + 0.5 - half) / radius;
      const dist = Math.hypot(dx, dy);

      let rx = 0;
      let ry = 0;

      if (dist < 1 && dist > 0.0001) {
        const dome = Math.sin(dist * Math.PI);
        const strength = -dome * 0.85;
        rx = (dx / dist) * strength;
        ry = (dy / dist) * strength;
      } else if (dist >= 1) {
        const edge = Math.max(0, 1 - (dist - 1) * 4);
        rx = (dx / (dist || 1)) * 0.14 * edge;
        ry = (dy / (dist || 1)) * 0.14 * edge;
      }

      data[idx] = Math.round(128 + rx * 120);
      data[idx + 1] = Math.round(128 + ry * 120);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

function formatJakartaTime(): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

interface HeroGlassProps {
  mode: "day" | "night";
}

export default function HeroGlass({ mode }: HeroGlassProps) {
  const [tileUrl, setTileUrl] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [sheen, setSheen] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setTileUrl(buildLensTileDataUrl(28));
      setTime(formatJakartaTime());
    });
    const id = window.setInterval(() => setTime(formatJakartaTime()), 15_000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSheen({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleLeave = () => setSheen((s) => ({ ...s, active: false }));

  return (
    <div
      className={`jm-glass ${tileUrl ? "has-refract" : ""}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={
        {
          "--sheen-x": `${sheen.x}%`,
          "--sheen-y": `${sheen.y}%`,
          "--sheen-o": sheen.active ? 1 : 0,
        } as React.CSSProperties
      }
    >
      {tileUrl && (
        <svg className="jm-glass-svg" aria-hidden="true" focusable="false">
          <defs>
            <filter
              id="jm-pebble-glass"
              x="0"
              y="0"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={tileUrl}
                x="0"
                y="0"
                width="28"
                height="28"
                result="lensTile"
                preserveAspectRatio="none"
              />
              <feTile in="lensTile" result="tiledLens" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="tiledLens"
                scale="16"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      <div className="jm-glass-backdrop" aria-hidden="true" />
      <div className="jm-glass-beads" aria-hidden="true" />
      <div className="jm-glass-scrim" aria-hidden="true" />
      <div className="jm-glass-sheen" aria-hidden="true" />

      <div className="jm-glass-content">
        <h1 className="jm-headline">
          I build things for the web
          <br className="jm-br" /> and explore what AI can do.
        </h1>

        <div className="jm-meta">
          <div className="jm-loc">
            {mode === "day" ? (
              <svg
                className="jm-weather-ic"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M7.5 18h9.25a3.75 3.75 0 0 0 .56-7.46A5.25 5.25 0 0 0 7.2 9.1 3.75 3.75 0 0 0 7.5 18Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg
                className="jm-weather-ic"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M17.5 14.5A6.5 6.5 0 0 1 9.5 6.5a6.5 6.5 0 1 0 8 8Z"
                  fill="currentColor"
                />
              </svg>
            )}
            <span className="jm-time" suppressHydrationWarning>
              {time || "--:--"}
            </span>
            <span className="jm-city">Jakarta, Indonesia</span>
          </div>

          <div className="jm-identity">
            <strong>Ezra Rahmaditya</strong>
            <span>Informatics Engineering Student</span>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./heroScene";

function formatJakartaTime(): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

function isJakartaNight(): boolean {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hourCycle: "h23" }).format(new Date())
  );
  return h >= 18 || h < 6;
}

function buildSkyMaskCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const maxW = 512;
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const w = maxW;
  const h = Math.round(maxW * aspect);

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext("2d", { willReadFrequently: true });

  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const oCtx = outCanvas.getContext("2d");

  if (!sCtx || !oCtx) return outCanvas;

  sCtx.drawImage(img, 0, 0, w, h);
  const src = sCtx.getImageData(0, 0, w, h).data;

  const refR = new Float32Array(h);
  const refG = new Float32Array(h);
  const refB = new Float32Array(h);
  const maxRefY = Math.floor(h * 0.43);

  for (let y = 0; y < maxRefY; y++) {
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let count = 0;
    for (let x = 2; x < 16; x++) {
      const i = (y * w + x) * 4;
      sr += src[i];
      sg += src[i + 1];
      sb += src[i + 2];
      count++;
      const j = (y * w + (w - 1 - x)) * 4;
      sr += src[j];
      sg += src[j + 1];
      sb += src[j + 2];
      count++;
    }
    refR[y] = sr / count;
    refG[y] = sg / count;
    refB[y] = sb / count;
  }

  const slopeR = (refR[maxRefY - 1] - refR[Math.max(0, maxRefY - 36)]) / 36;
  const slopeG = (refG[maxRefY - 1] - refG[Math.max(0, maxRefY - 36)]) / 36;
  const slopeB = (refB[maxRefY - 1] - refB[Math.max(0, maxRefY - 36)]) / 36;
  for (let y = maxRefY; y < h; y++) {
    const dy = y - (maxRefY - 1);
    refR[y] = Math.min(242, refR[maxRefY - 1] + slopeR * dy * 0.85);
    refG[y] = Math.min(244, refG[maxRefY - 1] + slopeG * dy * 0.85);
    refB[y] = Math.min(238, refB[maxRefY - 1] + slopeB * dy * 0.85);
  }

  // flood-fill sky
  const mask = new Float32Array(w * h);
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const maxSkyY = Math.floor(h * 0.65);

  const isSkyPixel = (x: number, y: number): number => {
    if (y > maxSkyY) return 0;
    const i = (y * w + x) * 4;
    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];

    const dr = r - refR[y];
    const dg = g - refG[y];
    const db = b - refB[y];
    const dist = Math.hypot(dr, dg, db);

    const warmthDiff = (r - b) - (refR[y] - refB[y]);
    if (warmthDiff > 16) return 0;

    const t = y / maxSkyY;
    const hardEdge = t < 0.62 ? 42 : 26;
    const softEdge = t < 0.62 ? 22 : 13;

    if (dist > hardEdge) return 0;
    if (dist < softEdge) return 1;
    return 1 - (dist - softEdge) / (hardEdge - softEdge);
  };

  for (let x = 0; x < w; x++) {
    const score = isSkyPixel(x, 0);
    if (score > 0.15) {
      visited[x] = 1;
      mask[x] = score;
      queue[tail++] = x;
    }
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p / w) | 0;

    const neighbors = [
      x > 0 ? p - 1 : -1,
      x < w - 1 ? p + 1 : -1,
      y > 0 ? p - w : -1,
      y < maxSkyY ? p + w : -1,
    ];

    for (let k = 0; k < 4; k++) {
      const np = neighbors[k];
      if (np < 0 || visited[np]) continue;
      visited[np] = 1;
      const nx = np % w;
      const ny = (np / w) | 0;
      const score = isSkyPixel(nx, ny);
      if (score > 0.08) {
        mask[np] = score;
        queue[tail++] = np;
      }
    }
  }

  const outImg = oCtx.createImageData(w, h);
  const out = outImg.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let cnt = 0;
      for (let oy = -1; oy <= 1; oy++) {
        const yy = y + oy;
        if (yy < 0 || yy >= h) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const xx = x + ox;
          if (xx < 0 || xx >= w) continue;
          sum += mask[yy * w + xx];
          cnt++;
        }
      }
      const val = Math.round((sum / cnt) * 255);
      const idx = (y * w + x) * 4;
      out[idx] = val;
      out[idx + 1] = val;
      out[idx + 2] = val;
      out[idx + 3] = 255;
    }
  }
  oCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function createTexture(
  gl: WebGLRenderingContext,
  unit: number,
  source: TexImageSource
): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return tex;
}

export default function HeroCard() {
  const [mode, setMode] = useState<"day" | "night">("day");
  const [time, setTime] = useState<string>("");
  const [glReady, setGlReady] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);

  const modeRef = useRef(0);
  const ptrRef = useRef({ x: 0, y: 0, active: 0 });

  const manualRef = useRef(false);

  useEffect(() => {
    modeRef.current = mode === "night" ? 1 : 0;
  }, [mode]);

  // Otomatis: malam (18.00-05.59 WIB) gelap, selain itu siang
  useEffect(() => {
    const auto = () => {
      if (manualRef.current) return;
      const next = isJakartaNight() ? "night" : "day";
      modeRef.current = next === "night" ? 1 : 0;
      setMode(next);
    };
    auto();
    const id = window.setInterval(auto, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setTime(formatJakartaTime()));
    const id = window.setInterval(() => setTime(formatJakartaTime()), 15_000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const glass = glassRef.current;
    if (!stage || !canvas || !glass) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uDayTex = gl.getUniformLocation(program, "uDayTex");
    const uNightTex = gl.getUniformLocation(program, "uNightTex");
    const uSkyMask = gl.getUniformLocation(program, "uSkyMask");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTexSize = gl.getUniformLocation(program, "uTexSize");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uNight = gl.getUniformLocation(program, "uNight");
    const uGlassRect = gl.getUniformLocation(program, "uGlassRect");
    const uGlassRadius = gl.getUniformLocation(program, "uGlassRadius");
    const uCellSize = gl.getUniformLocation(program, "uCellSize");
    const uRefraction = gl.getUniformLocation(program, "uRefraction");
    const uShimmer = gl.getUniformLocation(program, "uShimmer");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uPointerActive = gl.getUniformLocation(program, "uPointerActive");

    gl.uniform1i(uDayTex, 0);
    gl.uniform1i(uNightTex, 1);
    gl.uniform1i(uSkyMask, 2);

    let disposed = false;
    let rafId = 0;
    let isVisible = false;
    let nightLerp = modeRef.current;
    let ptrLerpActive = 0;
    let stageW = 1;
    let stageH = 1;
    let texW = 1376;
    let texH = 768;
    const textures: (WebGLTexture | null)[] = [];

    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      stageW = Math.max(1, rect.width);
      stageH = Math.max(1, rect.height);
      const targetW = Math.round(stageW * dpr);
      const targetH = Math.round(stageH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const ro = new ResizeObserver(syncSize);
    ro.observe(stage);
    syncSize();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      rafId = 0;
      if (disposed) return;
      if (!isVisible) return;

      const t = reducedMotion ? 0 : (now - startTime) * 0.001;
      nightLerp += (modeRef.current - nightLerp) * 0.085;
      ptrLerpActive += (ptrRef.current.active - ptrLerpActive) * 0.1;

      const sRect = stage.getBoundingClientRect();
      const gRect = glass.getBoundingClientRect();
      const gx = gRect.left - sRect.left;
      const gy = gRect.top - sRect.top;
      const gw = gRect.width;
      const gh = gRect.height;
      const cellSize = stageW < 640 ? 15.0 : 18.0;

      gl.uniform2f(uResolution, stageW, stageH);
      gl.uniform2f(uTexSize, texW, texH);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uNight, nightLerp);
      gl.uniform4f(uGlassRect, gx, gy, gw, gh);
      gl.uniform1f(uGlassRadius, 10.0);
      gl.uniform1f(uCellSize, cellSize);
      gl.uniform1f(uRefraction, 0.82);
      gl.uniform1f(uShimmer, 0.55);
      gl.uniform2f(uPointer, ptrRef.current.x, ptrRef.current.y);
      gl.uniform1f(uPointerActive, ptrLerpActive);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const visibilityObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              if (textures.length && !rafId) {
                rafId = window.requestAnimationFrame(renderFrame);
              }
            } else {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
    if (visibilityObserver) {
      visibilityObserver.observe(stage);
    } else {
      isVisible = true;
    }

    // Muat gambar yang dibutuhkan dulu, yang satunya menyusul saat idle
    const urls = { day: "/gmi/hero-monas-day.webp", night: "/gmi/hero-monas-night.webp" };
    const primary = isJakartaNight() ? "night" : "day";
    const other = primary === "day" ? "night" : "day";
    const blank = document.createElement("canvas");
    blank.width = 1;
    blank.height = 1;

    const setTexture = (unit: number, source: TexImageSource) => {
      const tex = textures[unit];
      if (!tex) {
        textures[unit] = createTexture(gl, unit, source);
        return;
      }
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    };
    const applyDay = (img: HTMLImageElement) => {
      setTexture(0, img);
      setTexture(2, buildSkyMaskCanvas(img));
    };
    const applyNight = (img: HTMLImageElement) => setTexture(1, img);

    loadImage(urls[primary])
      .then((img) => {
        if (disposed) return;
        texW = img.naturalWidth || 1376;
        texH = img.naturalHeight || 768;

        if (primary === "day") {
          applyDay(img);
          setTexture(1, img);
        } else {
          applyNight(img);
          setTexture(0, img);
          setTexture(2, blank);
        }

        setGlReady(true);
        if (isVisible) {
          rafId = window.requestAnimationFrame(renderFrame);
        }

        const later = () =>
          loadImage(urls[other])
            .then((o) => {
              if (disposed) return;
              if (other === "day") applyDay(o);
              else applyNight(o);
            })
            .catch(() => {});
        const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        if (ric) ric.call(window, later, { timeout: 2500 });
        else window.setTimeout(later, 800);
      })
      .catch(() => {});

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      visibilityObserver?.disconnect();
      textures.forEach((tex) => tex && gl.deleteTexture(tex));
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    ptrRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: 1,
    };
  };

  const handlePointerLeave = () => {
    ptrRef.current.active = 0;
  };

  return (
    <div className="jm-shell">
      <div
        ref={stageRef}
        className={`jm-stage ${mode === "night" ? "is-night" : ""} ${glReady ? "is-gl" : ""}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="jm-media" aria-hidden="true">
          <img
            src="/gmi/hero-monas-day.webp"
            alt=""
            className={`jm-photo ${mode === "day" ? "on" : ""}`}
            decoding="async"
            fetchPriority="high"
          />
          <img
            src="/gmi/hero-monas-night.webp"
            alt=""
            className={`jm-photo ${mode === "night" ? "on" : ""}`}
            decoding="async"
          />
        </div>

        <canvas ref={canvasRef} className="jm-canvas" aria-hidden="true" />

        <button
          type="button"
          className="jm-theme-btn"
          onClick={() => {
            manualRef.current = true;
            setMode((m) => (m === "day" ? "night" : "day"));
          }}
          aria-label={mode === "day" ? "Ubah Monas ke malam hari" : "Ubah Monas ke siang hari"}
          title={mode === "day" ? "Night view" : "Day view"}
        >
          {mode === "day" ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="12" r="4.5" />
              <rect x="11" y="2" width="2" height="3.2" rx="1" />
              <rect x="11" y="18.8" width="2" height="3.2" rx="1" />
              <rect x="2" y="11" width="3.2" height="2" rx="1" />
              <rect x="18.8" y="11" width="3.2" height="2" rx="1" />
              <rect x="11" y="2" width="2" height="3.2" rx="1" transform="rotate(45 12 12)" />
              <rect x="11" y="18.8" width="2" height="3.2" rx="1" transform="rotate(45 12 12)" />
              <rect x="2" y="11" width="3.2" height="2" rx="1" transform="rotate(45 12 12)" />
              <rect x="18.8" y="11" width="3.2" height="2" rx="1" transform="rotate(45 12 12)" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M21 14.35A8.5 8.5 0 0 1 9.65 3a.75.75 0 0 0-.96-.96A9.5 9.5 0 1 0 21.96 15.3a.75.75 0 0 0-.96-.96Z" />
            </svg>
          )}
        </button>

        <div ref={glassRef} className="jm-glass">
          <div className="jm-glass-content">
            <h1 className="jm-headline">
              I build things for the web
              <br className="jm-br" /> and explore what AI can do.
            </h1>

            <div className="jm-meta">
              <div className="jm-loc">
                {mode === "day" ? (
                  <svg className="jm-weather-ic" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M7.5 18h9.25a3.75 3.75 0 0 0 .56-7.46A5.25 5.25 0 0 0 7.2 9.1 3.75 3.75 0 0 0 7.5 18Z"
                      fill="currentColor"
                    />
                  </svg>
                ) : (
                  <svg className="jm-weather-ic" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M17.5 14.5A6.5 6.5 0 0 1 9.5 6.5a6.5 6.5 0 1 0 8 8Z"
                      fill="currentColor"
                    />
                  </svg>
                )}
                <span className={`jm-time${time ? "" : " jm-wait"}`} suppressHydrationWarning>
                  {time || "12:00 PM"}
                </span>
                <span className="jm-city">Jakarta, Indonesia</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Logo from "./Logo";
import HeroGlass from "./HeroGlass";

export default function Home() {
  const [mode, setMode] = useState<"day" | "night">("day");

  return (
    <>
      <canvas id="grid"></canvas>
      <a className="logo hl" href="#" aria-label="jra"><Logo /></a>
      <header className="top">
        <div className="clocks"><div><b>Indonesia</b><span data-tz="Asia/Jakarta"></span></div></div>
      </header>

      <section className="hero jm-hero">
        <div className="jm-shell">
          <div className={`jm-stage ${mode === "night" ? "is-night" : ""}`}>
            <div className="jm-media" aria-hidden="true">
              <img
                src="/gmi/hero-monas-day.jpg"
                alt=""
                className={`jm-photo ${mode === "day" ? "on" : ""}`}
                decoding="async"
                fetchPriority="high"
              />
              <img
                src="/gmi/hero-monas-night.jpg"
                alt=""
                className={`jm-photo ${mode === "night" ? "on" : ""}`}
                decoding="async"
              />
              <div className="jm-grain" />
              <div className="jm-vignette" />
            </div>

            <button
              type="button"
              className="jm-theme-btn"
              onClick={() => setMode((m) => (m === "day" ? "night" : "day"))}
              aria-label={mode === "day" ? "Ubah Monas ke malam hari" : "Ubah Monas ke siang hari"}
              title={mode === "day" ? "Night view" : "Day view"}
            >
              {mode === "day" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2.5 12h2M19.5 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
                </svg>
              )}
            </button>

            <HeroGlass mode={mode} />
          </div>
        </div>
      </section>
    </>
  );
}

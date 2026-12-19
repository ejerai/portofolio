"use client";
import type { CSSProperties } from "react";
import { stack } from "@/content/site";
import { stackIcons } from "@/content/stackIcons";

// klik ikon -> pilih filter di section Projects (lewat dropdown yang sudah ada) lalu scroll ke sana
function pickFilter(name: string) {
  const items = (id: string) => Array.from(document.querySelectorAll<HTMLElement>(`#${id} ul li`));
  const click = (id: string, v: string) => {
    const li = items(id).find((l) => l.dataset.v === v);
    if (li) li.click();
    return !!li;
  };
  click("plat", "");
  click("stk", "");
  if (!click("stk", name)) click("plat", name);
  document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
}

export default function StackIcons() {
  return (
    <div className="stack">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="puffy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a7a7a" />
            <stop offset=".4" stopColor="#222" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
        </defs>
      </svg>
      {stack.map((s) => {
        const [, , w, h] = stackIcons[s.name].vb.split(" ").map(Number);
        return (
        <button
          key={s.name}
          type="button"
          className="sb"
          style={{ "--ar": w / h } as CSSProperties}
          title={s.name}
          aria-label={`Lihat project ${s.name}`}
          onClick={() => pickFilter(s.name)}
        >
          <svg
            viewBox={stackIcons[s.name].vb}
            fill="currentColor"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: stackIcons[s.name].svg }}
          />
        </button>
        );
      })}
    </div>
  );
}

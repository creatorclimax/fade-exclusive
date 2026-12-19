"use client";

import * as React from "react";

/** Transparent cut-outs of the house models, by product slug. */
export const CUTOUT_BY_SLUG: Record<string, { src: string; w: number; h: number }> = {
  "oba-sovereign-ochre-agbada": { src: "/images/cutouts/agbada-sovereign-ochre.webp", w: 429, h: 1055 },
  "viceroy-ivory-dinner-jacket": { src: "/images/cutouts/agbada-royal-alabaster.webp", w: 410, h: 1108 },
  "alabaster-heritage-senator-set": { src: "/images/cutouts/modern-set-sand-tunic.webp", w: 509, h: 1106 },
  "obsidian-noir-kaftan-set": { src: "/images/cutouts/senator-obsidian-kaftan.webp", w: 322, h: 1101 },
  "bronze-espresso-aso-oke-fila": { src: "/images/cutouts/fila-aso-oke-crown.webp", w: 600, h: 600 },
};

const STIFFNESS = 0.08;
const DAMPING = 0.8;

/**
 * Turntable stage: the model stands on a soft floor. Drag to turn it; it
 * springs back on release. The cursor tilts the whole stage, and the big
 * name sits behind the model at a different depth.
 */
export function TurntableStage({
  src,
  alt,
  label,
}: {
  src: string;
  alt: string;
  label: string;
}) {
  const stage = React.useRef<HTMLDivElement | null>(null);
  const model = React.useRef<HTMLImageElement | null>(null);
  const word = React.useRef<HTMLSpanElement | null>(null);
  const [hinted, setHinted] = React.useState(false);

  React.useEffect(() => {
    const el = stage.current;
    const m = model.current;
    if (!el || !m) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let angle = 0, vel = 0;
    let dragging = false, lastX = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    let raf = 0, visible = true;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const leave = () => {
      tx = 0;
      ty = 0;
    };
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      el.setPointerCapture(e.pointerId);
      setHinted(true);
    };
    const drag = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      vel = dx * 0.6;
      angle = Math.max(-70, Math.min(70, angle + dx * 0.6));
    };
    const up = () => {
      dragging = false;
    };
    const tick = () => {
      if (visible) {
        cx += (tx - cx) * 0.07;
        cy += (ty - cy) * 0.07;
        if (!dragging) {
          vel = (vel - angle * STIFFNESS) * DAMPING;
          angle += vel;
        }
        m.style.transform = `translate3d(${(cx * 10).toFixed(2)}px, 0, 0) rotateY(${angle.toFixed(2)}deg)`;
        if (word.current) word.current.style.transform = `translate3d(${(-cx * 26).toFixed(2)}px, ${(-cy * 10).toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([en]) => {
      visible = !!en?.isIntersecting;
    });
    io.observe(el);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div
      ref={stage}
      data-no-fx
      className="relative flex aspect-[4/5] w-full cursor-grab touch-pan-y select-none items-end justify-center overflow-hidden bg-surface active:cursor-grabbing"
      style={{ perspective: 1100 }}
    >
      <span
        ref={word}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[14%] px-4 text-center text-[22vw] font-normal leading-[0.85] tracking-[-0.05em] text-foreground/[0.06] sm:text-[8rem]"
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[3%] left-1/2 h-[5%] w-[58%] -translate-x-1/2 rounded-[50%] bg-foreground/25 blur-xl"
      />
      <img
        ref={model}
        src={src}
        alt={alt}
        draggable={false}
        className="relative mb-[3%] max-h-[92%] w-auto object-contain will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      />
      <span
        className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-4 py-2 text-xs backdrop-blur-md transition-opacity duration-700 ${hinted ? "opacity-0" : "opacity-100"}`}
      >
        Drag to turn
      </span>
    </div>
  );
}

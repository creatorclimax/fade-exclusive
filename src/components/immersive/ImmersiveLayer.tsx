"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide immersion: a fixed Three.js field of drifting gold-thread motes
 * that parallaxes with scroll and cursor, plus declarative GSAP helpers:
 *   data-parallax="0.2"   scrubbed vertical drift (fraction of height)
 *   data-reveal           rise + fade on enter
 */
export function ImmersiveLayer() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const pathname = usePathname();

  // three.js ambient field
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const small = window.innerWidth < 768;
    const count = small ? 70 : 170;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
    camera.position.z = 14;

    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 34;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 24;
      seed[i] = Math.random() * 6.28;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const dc = dot.getContext("2d")!;
    dc.fillStyle = "#fff";
    dc.beginPath();
    dc.arc(16, 16, 14, 0, Math.PI * 2);
    dc.fill();
    const tex = new THREE.CanvasTexture(dot);
    const mat = new THREE.PointsMaterial({
      map: tex,
      alphaTest: 0.1,
      color: 0x8a5a2b,
      size: small ? 0.07 : 0.085,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let mx = 0, my = 0, cmx = 0, cmy = 0, scrollY = 0, cs = 0, vel = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let running = true;
    const onVis = () => (running = !document.hidden);
    document.addEventListener("visibilitychange", onVis);
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!running) return;
      const t = clock.getElapsedTime();
      scrollY = window.scrollY;
      vel += (Math.abs(scrollY - cs) - vel) * 0.1;
      cs += (scrollY - cs) * 0.08;
      cmx += (mx - cmx) * 0.05;
      cmy += (my - cmy) * 0.05;
      points.position.y = (cs * 0.006) % 40;
      points.rotation.y = t * 0.02 + cmx * 0.5;
      points.rotation.x = cmy * 0.25;
      camera.position.z = 14 - Math.min(vel, 60) * 0.04;
      mat.opacity = 0.3 + Math.min(vel, 40) * 0.004;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      geo.dispose();
      mat.dispose();
      tex.dispose();
      renderer.dispose();
    };
  }, []);

  // gsap parallax + reveal helpers, re-armed as the DOM changes
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {});
    const arm = () => {
      ctx.add(() => {
        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          if (el.dataset.armed) return;
          el.dataset.armed = "1";
          const amt = parseFloat(el.dataset.parallax || "0.15");
          gsap.fromTo(
            el,
            { y: () => -amt * 120 },
            {
              y: () => amt * 120,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        });
        document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          if (el.dataset.armed) return;
          el.dataset.armed = "1";
          gsap.from(el, {
            y: 48,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
      });
    };
    let timer = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        arm();
        ScrollTrigger.refresh();
      }, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    arm();
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      window.clearTimeout(refresh);
      window.clearTimeout(timer);
      mo.disconnect();
      ctx.revert();
      document.querySelectorAll<HTMLElement>("[data-armed]").forEach((el) => {
        delete el.dataset.armed;
      });
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}

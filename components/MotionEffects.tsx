"use client";
import { useEffect } from "react";
import Lenis from "lenis";

export default function MotionEffects() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduced ? undefined : new Lenis({ duration: 1.15, smoothWheel: true });
    let frame = 0;
    const raf = (time: number) => { lenis?.raf(time); frame = requestAnimationFrame(raf); };
    if (lenis) frame = requestAnimationFrame(raf);
    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.appendChild(progress);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      document.documentElement.style.setProperty("--scroll-y", `${window.scrollY}px`);
    };
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("is-visible"); });
    }, { threshold: 0.1 });
    document.querySelectorAll(".card,.lead-card,.feature,.hero-card").forEach((el) => { el.classList.add("reveal"); reveal.observe(el); });
    const onPointer = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => { cancelAnimationFrame(frame); lenis?.destroy(); progress.remove(); reveal.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", onPointer); };
  }, []);
  return null;
}

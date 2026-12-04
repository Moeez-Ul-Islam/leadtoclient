"use client";
import { useEffect } from "react";

export default function MotionEffects() {
  useEffect(() => {
    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.appendChild(progress);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("is-visible"); });
    }, { threshold: 0.12 });
    document.querySelectorAll(".card,.lead-card,.feature,.hero-card,.stat-value").forEach((el) => { el.classList.add("reveal"); reveal.observe(el); });
    const onPointer = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => { progress.remove(); reveal.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", onPointer); };
  }, []);
  return null;
}

"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];
const GUST_MS = 2600;

export default function Motion() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    try {
      if (!reduced) lenis = new Lenis({ lerp: 0.1 });
    } catch {
      /* smooth scroll is optional */
    }

    const anchorLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    );

    const jump = (target: HTMLElement) => {
      if (lenis) {
        lenis.scrollTo(target, { offset: -50 });
      } else {
        target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      }
    };

    const onAnchorClick = (event: Event) => {
      const link = event.currentTarget as HTMLAnchorElement;
      const target = document.querySelector<HTMLElement>(link.getAttribute("href") || "");
      if (!target) return;
      event.preventDefault();
      jump(target);
    };

    anchorLinks.forEach((link) => link.addEventListener("click", onAnchorClick));

    const name = document.getElementById("nm");
    const wordmark = document.getElementById("rv");
    const sky = document.getElementById("top");
    const skies = Array.from(document.querySelectorAll<HTMLElement>(".sk"));

    if (!name || !wordmark || !sky) return;

    let wordmarkWidth = 0;
    let wordmarkHeight = 0;
    let wordmarkFontSize = 1;
    let startCenterY = 165;
    let nameTop = 0;
    let nameLeft = 0;
    let nameHeight = 0;
    let skyOverscanX = 0;

    const measure = () => {
      startCenterY = sky.offsetHeight * 0.43;
      wordmarkWidth = wordmark.offsetWidth;
      wordmarkHeight = wordmark.offsetHeight;
      wordmarkFontSize = parseFloat(getComputedStyle(wordmark).fontSize);
      skyOverscanX = Math.max(0, ((skies[0]?.offsetWidth ?? innerWidth) - innerWidth) / 2 - 1);

      const rect = name.getBoundingClientRect();
      nameTop = rect.top + scrollY;
      nameLeft = rect.left;
      nameHeight = rect.height;
    };

    measure();
    addEventListener("resize", measure);
    document.fonts?.ready.then(measure);

    let pointerX = 0.5;
    let easedX = 0.5;
    let tiltTargetX = 0;
    let tiltTargetY = 0;
    let tiltX = 0;
    let tiltY = 0;

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / innerWidth;
    };

    const onTilt = (event: Event) => {
      const detail = (event as CustomEvent<{ x?: number; y?: number }>).detail;
      tiltTargetX = clamp(Number(detail?.x) || 0, -22, 22);
      tiltTargetY = clamp(Number(detail?.y) || 0, -16, 16);
    };

    addEventListener("pointermove", onPointerMove);
    addEventListener("cloudtilt", onTilt);

    let konamiProgress = 0;
    let gustStart = -1;
    let waveTimer: number | undefined;

    const trigger = () => {
      if (reduced) return;
      gustStart = performance.now();
      wordmark.classList.remove("wave");
      void wordmark.offsetWidth;
      wordmark.classList.add("wave");
      window.clearTimeout(waveTimer);
      waveTimer = window.setTimeout(() => wordmark.classList.remove("wave"), 1400);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === KONAMI[konamiProgress]) {
        konamiProgress += 1;
        if (konamiProgress === KONAMI.length) {
          konamiProgress = 0;
          trigger();
        }
      } else {
        konamiProgress = key === KONAMI[0] ? 1 : 0;
      }
    };

    addEventListener("keydown", onKeyDown);

    let frame = 0;

    const loop = (time: number) => {
      lenis?.raf(time);
      const scroll = scrollY;
      easedX += (pointerX - easedX) * 0.06;
      tiltX += (tiltTargetX - tiltX) * 0.08;
      tiltY += (tiltTargetY - tiltY) * 0.08;

      let gust = 0;
      if (gustStart >= 0) {
        const t = (time - gustStart) / GUST_MS;
        if (t >= 1) gustStart = -1;
        else gust = Math.sin(Math.PI * 3 * t) * 90 * Math.sin(Math.PI * t);
      }

      if (!reduced && scroll < 700) {
        const shiftX = clamp((0.5 - easedX) * 34 + gust + tiltX, -skyOverscanX, skyOverscanX);
        const transform = `translate3d(${shiftX}px,${scroll * 0.24 + tiltY}px,0)`;
        skies.forEach((image) => {
          image.style.transform = transform;
        });
      }

      const distance = Math.min(240, innerHeight * 0.3);
      const progress = clamp(scroll / distance, 0, 1);
      const eased = progress * progress * (3 - 2 * progress);
      const scale = 18 / wordmarkFontSize;
      const top = nameTop - scroll;

      const x =
        (innerWidth / 2 - wordmarkWidth / 2) * (1 - eased) + nameLeft * eased;
      const y =
        (startCenterY - wordmarkHeight / 2) * (1 - eased) +
        (top + nameHeight / 2 - (wordmarkHeight * scale) / 2) * eased;

      wordmark.style.transform = `translate3d(${x}px,${y}px,0) scale(${
        1 - (1 - scale) * eased
      })`;
      wordmark.style.setProperty("--pp", String(eased));

      if (progress >= 0.995) document.body.classList.add("go");
      else if (progress < 0.97) document.body.classList.remove("go");

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      lenis?.destroy();
      removeEventListener("resize", measure);
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("cloudtilt", onTilt);
      removeEventListener("keydown", onKeyDown);
      window.clearTimeout(waveTimer);
      wordmark.classList.remove("wave");
      anchorLinks.forEach((link) => link.removeEventListener("click", onAnchorClick));
    };
  }, []);

  return null;
}

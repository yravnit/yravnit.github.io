"use client";

import { useEffect } from "react";
import Lenis from "lenis";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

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

    const measure = () => {
      startCenterY = sky.offsetHeight * 0.43;
      wordmarkWidth = wordmark.offsetWidth;
      wordmarkHeight = wordmark.offsetHeight;
      wordmarkFontSize = parseFloat(getComputedStyle(wordmark).fontSize);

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

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX / innerWidth;
    };

    addEventListener("pointermove", onPointerMove);

    let frame = 0;

    const loop = (time: number) => {
      lenis?.raf(time);
      const scroll = scrollY;
      easedX += (pointerX - easedX) * 0.06;

      if (!reduced && scroll < 700) {
        const transform = `translate3d(${(0.5 - easedX) * 34}px,${scroll * 0.24}px,0)`;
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
      anchorLinks.forEach((link) => link.removeEventListener("click", onAnchorClick));
    };
  }, []);

  return null;
}

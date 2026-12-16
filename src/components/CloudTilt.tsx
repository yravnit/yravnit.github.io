"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import content from "@/data/content.json";

const UI = content.ui.tilt;
const EVENT = "cloudtilt";

type TiltMode = 0 | 1 | 2; // 0 off, 1 listen immediately (Android), 2 ask from a tap (iOS)

type OrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

const subscribe = () => () => {};

const isIOS = () => {
  const ua = navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    ((navigator.platform === "MacIntel" || /Macintosh/.test(ua)) &&
      navigator.maxTouchPoints > 1)
  );
};

const detectMode = (): TiltMode => {
  if (typeof window === "undefined") return 0;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  const Ctor = window.DeviceOrientationEvent as OrientationConstructor | undefined;
  if (!Ctor) return 0;
  if (isIOS()) return typeof Ctor.requestPermission === "function" ? 2 : 1;
  if (/Android/i.test(navigator.userAgent) || matchMedia("(pointer: coarse)").matches) {
    return 1;
  }
  return 0;
};

const clamp = (value: number, limit: number) =>
  Math.min(limit, Math.max(-limit, value));

const emit = (x: number, y: number) => {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { x, y } }));
};

export default function CloudTilt() {
  const mode = useSyncExternalStore(subscribe, detectMode, () => 0);
  const [enabled, setEnabled] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [asking, setAsking] = useState(false);
  const active = mode === 1 || enabled;

  useEffect(() => {
    if (!active) return;

    let baseX: number | null = null;
    let baseY: number | null = null;
    const reset = () => {
      baseX = null;
      baseY = null;
      emit(0, 0);
    };

    const onOrientation = (event: DeviceOrientationEvent) => {
      const { beta, gamma } = event;
      if (beta === null || gamma === null) return;

      const angle = ((screen.orientation?.angle ?? 0) % 360 + 360) % 360;
      let x = gamma;
      let y = beta;
      if (angle === 90) {
        x = beta;
        y = -gamma;
      } else if (angle === 180) {
        x = -gamma;
        y = -beta;
      } else if (angle === 270) {
        x = -beta;
        y = gamma;
      }

      if (baseX === null || baseY === null) {
        baseX = x;
        baseY = y;
        return;
      }

      const dead = (value: number) =>
        Math.abs(value) < 1.2 ? 0 : value - Math.sign(value) * 1.2;
      emit(-clamp(dead(x - baseX), 20) * 1.05, clamp(dead(y - baseY), 18) * 0.75);
    };

    addEventListener("deviceorientation", onOrientation);
    addEventListener("orientationchange", reset);
    screen.orientation?.addEventListener("change", reset);

    return () => {
      removeEventListener("deviceorientation", onOrientation);
      removeEventListener("orientationchange", reset);
      screen.orientation?.removeEventListener("change", reset);
      emit(0, 0);
    };
  }, [active]);

  const ask = async () => {
    if (asking) return;
    if (enabled) {
      setEnabled(false);
      return;
    }

    setAsking(true);
    try {
      const Ctor = window.DeviceOrientationEvent as OrientationConstructor;
      const permission = await Ctor.requestPermission?.();
      if (permission === "granted") {
        setBlocked(false);
        setEnabled(true);
      } else {
        setBlocked(true);
      }
    } catch {
      setBlocked(true);
    } finally {
      setAsking(false);
    }
  };

  if (mode !== 2) return null;

  const label = blocked
    ? `${UI.off}. ${UI.denied}`
    : enabled
      ? `${UI.on}. ${UI.activeLabel}`
      : UI.label;

  return (
    <>
      <button
        type="button"
        className="tilt"
        data-on={enabled || undefined}
        data-blocked={blocked || undefined}
        aria-pressed={enabled}
        aria-label={label}
        title={blocked ? UI.denied : undefined}
        disabled={asking}
        onClick={ask}
      >
        {blocked ? UI.off : enabled ? UI.on : UI.trigger}
      </button>
      <span className="tsr" role="status" aria-live="polite">
        {blocked ? UI.denied : ""}
      </span>
    </>
  );
}

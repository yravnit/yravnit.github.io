"use client";

import { useEffect, useRef, useState } from "react";
import content from "@/data/content.json";

type Status = "idle" | "ok" | "fail";

const UI = content.ui.copyEmail;

export default function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    window.clearTimeout(timer.current);
    let next: Status = "ok";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      next = "fail";
    }
    setStatus(next);
    timer.current = window.setTimeout(() => setStatus("idle"), 1800);
  };

  return (
    <span className="cp">
      <button
        type="button"
        className="copy"
        onClick={copy}
        aria-label={UI.label}
        data-status={status === "idle" ? undefined : status}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          {status === "ok" ? (
            <path d="M3 8.5l3.2 3.2L13 4.8" />
          ) : status === "fail" ? (
            <path d="M4 4l8 8M12 4l-8 8" />
          ) : (
            <>
              <rect x="5.5" y="5.5" width="7" height="7" rx="1.5" />
              <path d="M10.5 3.5H4.8A1.3 1.3 0 0 0 3.5 4.8v5.7" />
            </>
          )}
        </svg>
      </button>
      <span className="ctip" role="status">
        {status === "ok" ? UI.copied : status === "fail" ? UI.failed : ""}
      </span>
    </span>
  );
}

"use client";

import { useEffect } from "react";
import content from "@/data/content.json";

export default function TabTitle() {
  useEffect(() => {
    const active = content.meta.title;
    const away = content.meta.awayTitle;

    let timer: number | undefined;

    const sync = () => {
      if (!document.hidden) {
        window.clearTimeout(timer);
        timer = undefined;
        document.title = active;
        return;
      }
      if (timer !== undefined) return;
      timer = window.setTimeout(() => {
        timer = undefined;
        if (document.hidden) document.title = away;
      }, 5000);
    };

    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      document.title = active;
    };
  }, []);

  return null;
}

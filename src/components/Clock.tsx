"use client";

import { useEffect, useState } from "react";
import { TextMorph } from "torph/react";

const format = (timeZone: string) =>
  new Date().toLocaleTimeString("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

export default function Clock({ timeZone }: { timeZone: string }) {
  // No server-rendered initial: reading the clock during prerender throws in
  // Cache Components. The placeholder keeps the tabular width until mount.
  const [time, setTime] = useState("--:--");

  useEffect(() => {
    const tick = () => setTime(format(timeZone));

    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [timeZone]);

  return (
    <TextMorph as="time" className="clk" duration={300}>
      {time}
    </TextMorph>
  );
}
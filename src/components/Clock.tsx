"use client";

import { useEffect, useState } from "react";
import { TextMorph } from "torph/react";

export default function Clock({ initial }: { initial: string }) {
  const [time, setTime] = useState(initial);

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }),
      );

    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <TextMorph as="time" className="clk" duration={300}>
      {time}
    </TextMorph>
  );
}
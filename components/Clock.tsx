"use client";

import { useEffect, useState } from "react";
import styles from "./clock.module.css";

export function Clock({ city, timeZone }: { city: string; timeZone: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  let label = `\u00a0`;

  if (now) {
    const time = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    }).format(now);

    const zone =
      new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "short" })
        .formatToParts(now)
        .find((part) => part.type === "timeZoneName")?.value ?? "";

    label = `${time} ${zone} in ${city}`;
  }

  return (
    <span className={styles.time} suppressHydrationWarning>
      <svg aria-hidden="true" viewBox="0 0 16 16" className={styles.clock}>
        <circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M8 4.6V8l2.4 1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </span>
  );
}

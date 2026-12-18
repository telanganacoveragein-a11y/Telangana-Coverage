"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface LiveIstClockProps {
  initialLabel: string;
}

function formatCurrentIst(): string {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(now);
  const timePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);
  return `${datePart} • ${timePart} IST`;
}

export function LiveIstClock({ initialLabel }: LiveIstClockProps) {
  const [label, setLabel] = useState(initialLabel);

  useEffect(() => {
    const update = () => setLabel(formatCurrentIst());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 truncate font-medium text-blue-100">
      <Clock className="h-3 w-3 shrink-0 text-[#FACC15]" aria-hidden="true" />
      <span className="truncate tabular-nums">{label}</span>
    </span>
  );
}

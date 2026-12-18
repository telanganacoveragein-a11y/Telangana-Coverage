"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { formatUtilityIstDateTime } from "@/lib/utils/date";

interface LiveIstClockProps {
  initialLabel: string;
}

export function LiveIstClock({ initialLabel }: LiveIstClockProps) {
  const [label, setLabel] = useState(initialLabel);

  useEffect(() => {
    const update = () => setLabel(formatUtilityIstDateTime(new Date()));
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 truncate font-medium text-blue-100">
      <Clock className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" aria-hidden="true" />
      <span className="truncate tabular-nums">{label}</span>
    </span>
  );
}

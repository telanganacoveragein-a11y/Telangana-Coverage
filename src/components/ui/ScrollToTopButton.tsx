"use client";

import { ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 400);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-5 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-sm bg-[#D71920] text-white shadow-md transition-colors hover:bg-[#B01218] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2D64]"
    >
      <ChevronUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

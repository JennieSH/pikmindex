import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 300);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="回到頂部"
      className={`fixed bottom-24 right-4 z-30 w-10 h-10 bg-green-700 text-white rounded-full shadow-md flex items-center justify-center hover:bg-green-500 transition-all duration-200 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-2 pointer-events-none"
      }`}
    >
      <Icon icon="mdi:arrow-up" className="w-5 h-5" />
    </button>
  );
}

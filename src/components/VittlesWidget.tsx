"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { VITTLES } from "@/lib/vittles-data";

const cardVariants = {
  hidden: { height: 0, opacity: 0, marginTop: 0 },
  visible: { height: "auto", opacity: 1, marginTop: 8 },
  exit: {
    height: 0,
    opacity: 0,
    marginTop: 0,
    transition: {
      height: { duration: 0.2 },
      opacity: { duration: 0.1 },
      marginTop: { duration: 0.2 },
    },
  },
};

export default function VittlesWidget() {
  const [expanded, setExpanded] = useState(false);
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const toggle = useCallback(() => setExpanded((v) => !v), []);

  useEffect(() => {
    if (!expanded) return;
    function handleClick(e: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClick, true);
    document.addEventListener("touchstart", handleClick, true);
    return () => {
      document.removeEventListener("mousedown", handleClick, true);
      document.removeEventListener("touchstart", handleClick, true);
    };
  }, [expanded]);

  return (
    <div ref={containerRef} className="flex flex-col items-center px-4 pointer-events-auto">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={expanded}
        aria-label="Operation Vittles details"
        className="group w-full max-w-[calc(100%-32px)] rounded-2xl border px-4 py-2.5 text-left backdrop-blur-xl motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-blue-500 hover:ring-1 hover:ring-blue-400/40 hover:shadow-[0_0_12px_rgba(10,91,255,0.25)]"
        style={{
          background: expanded
            ? `linear-gradient(135deg, ${VITTLES.colors.bg}, ${VITTLES.colors.cardBg})`
            : "rgba(11, 21, 38, 0.65)",
          borderColor: VITTLES.colors.border,
        }}
      >
        <span className="flex min-h-6 items-center justify-between gap-2 text-sm font-semibold" style={{ color: VITTLES.colors.heading }}>
          {VITTLES.name}
          <ChevronUp size={16} aria-hidden="true" className={expanded ? "rotate-180" : ""} />
        </span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            data-vittles-panel
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={reducedMotion ? { duration: 0 } : {
              height: { type: "spring", stiffness: 400, damping: 30 },
              opacity: { duration: 0.15 },
              marginTop: { type: "spring", stiffness: 400, damping: 30 },
            }}
            className="relative max-h-[min(12rem,16dvh)] w-full max-w-[calc(100%-32px)] overflow-y-auto overscroll-contain rounded-2xl border backdrop-blur-xl"
            style={{
              background: `linear-gradient(180deg, ${VITTLES.colors.cardBg}, ${VITTLES.colors.bg})`,
              borderColor: VITTLES.colors.border,
            }}
          >
            <div className="vittles-scanlines pointer-events-none absolute inset-0 z-10 rounded-2xl opacity-30" />
            <div className="relative z-20 p-4">
              <p
                className="text-sm leading-relaxed"
                style={{ color: VITTLES.colors.secondary }}
              >
                {VITTLES.overview}
              </p>

              <div className="mt-3 space-y-1.5">
                <span
                  className="text-xs font-semibold"
                  style={{ color: VITTLES.colors.accent }}
                >
                  Objectives
                </span>
                {VITTLES.objectives.map((obj) => (
                  <div key={obj.text} className="flex items-start gap-2">
                    <div
                      className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        background: obj.completed
                          ? "#22c55e"
                          : VITTLES.colors.primary,
                        opacity: obj.completed ? 1 : 0.6,
                      }}
                    />
                    <span
                      className="text-xs leading-snug"
                      style={{
                        color: obj.completed
                          ? VITTLES.colors.secondary
                          : VITTLES.colors.accent,
                      }}
                    >
                      {obj.text}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2"
                style={{ borderColor: VITTLES.colors.border }}
              >
                <span
                  className="text-xs"
                  style={{ color: VITTLES.colors.accent }}
                >
                  {VITTLES.status} · {VITTLES.dates.start} – {VITTLES.dates.end}
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: VITTLES.colors.primary }}
                >
                  leexperimental.com
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

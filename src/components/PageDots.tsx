import { ChevronLeft, ChevronRight } from "lucide-react";

interface PageDotsProps {
  total: number;
  active: number;
  onChange?: (page: number) => void;
}

const pageControl = "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-foreground hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-blue-500 aria-disabled:opacity-40";

export default function PageDots({ total, active, onChange }: PageDotsProps) {
  if (total <= 1) return null;

  if (total > 4) {
    return (
      <div className="flex items-center justify-center gap-1" role="group" aria-label="Page indicator">
        <button type="button" aria-label="Previous page" aria-disabled={active === 0} onClick={() => { if (active > 0) onChange?.(active - 1); }} className={pageControl}>
          <ChevronLeft aria-hidden="true" size={17} />
        </button>
        <span role="status" aria-live="polite" className="whitespace-nowrap text-xs text-muted">
          Page {active + 1} of {total}
        </span>
        <button type="button" aria-label="Next page" aria-disabled={active === total - 1} onClick={() => { if (active < total - 1) onChange?.(active + 1); }} className={pageControl}>
          <ChevronRight aria-hidden="true" size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center" role="tablist" aria-label="Page indicator">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === active}
          aria-label={`Page ${i + 1} of ${total}`}
          onClick={() => onChange?.(i)}
          className={pageControl}
        >
          <span
            className={`rounded-full motion-safe:transition-[width,height,background-color] motion-safe:duration-200 ${
              i === active
                ? "h-2 w-2 bg-foreground"
                : "h-1.5 w-1.5 bg-foreground/45"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

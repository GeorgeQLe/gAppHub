interface PageDotsProps {
  total: number;
  active: number;
  onChange?: (page: number) => void;
}

export default function PageDots({ total, active, onChange }: PageDotsProps) {
  if (total <= 1) return null;

  return (
    <div
      className="flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-blue-500"
      role="tablist"
      aria-label="Page indicator"
    >
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          role="tab"
          aria-selected={i === active}
          aria-label={`Page ${i + 1} of ${total}`}
          onClick={() => onChange?.(i)}
          className="relative min-w-[44px] min-h-[44px] -mx-[14px] flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-blue-500"
          style={{ zIndex: i === active ? 0 : 1 }}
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

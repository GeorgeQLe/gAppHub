"use client";

const legendItems = [
  { letter: "L", label: "Live", color: "#22c55e" },
  { letter: "B", label: "Beta", color: "#eab308" },
  { letter: "N", label: "New", color: "#3b82f6" },
  { letter: "C", label: "Concept", color: "#ef4444" },
];

export default function BadgeLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      {legendItems.map((item) => (
        <div
          key={item.letter}
          className="relative flex items-center gap-1.5"
        >
          <span
            aria-hidden="true"
            className="flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold text-slate-950 leading-none"
            style={{ backgroundColor: item.color }}
          >
            {item.letter}
          </span>
          <span className="text-[13px] text-muted">{item.label}</span>
        </div>
      ))}
      <div className="relative flex items-center gap-1.5">
        <span aria-hidden="true" className="flex items-center justify-center w-4 h-4 rounded-[22.5%] bg-gradient-to-br from-slate-700 to-slate-900 grayscale opacity-50" />
        <span className="text-[13px] text-muted">Deprecated</span>
      </div>
    </div>
  );
}

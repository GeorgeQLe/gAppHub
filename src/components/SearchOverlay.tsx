"use client";

import { useState, useRef, useEffect } from "react";

interface SearchOverlayProps {
  onSearch: (term: string) => void;
  onDismiss: () => void;
  visible: boolean;
}

export default function SearchOverlay({
  onSearch,
  onDismiss,
  visible,
}: SearchOverlayProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional reset when overlay opens
      setSearchTerm("");
      onSearch("");
      const id = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [visible, onSearch]);

  const handleChange = (value: string) => {
    setSearchTerm(value);
    onSearch(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onDismiss();
  };

  return (
    <div
      inert={!visible}
      aria-hidden={!visible}
      className={`absolute inset-x-0 top-0 z-20 motion-safe:transition-[translate,opacity] motion-safe:duration-300 motion-safe:ease-out ${
        visible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div
        role="presentation"
        className="absolute inset-0 h-screen"
        onClick={onDismiss}
      />
      <div className="relative px-4 pt-2 pb-2 flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search apps..."
          aria-label="Search apps"
          className="flex-1 h-10 min-w-0 rounded-xl bg-surface px-3 text-base text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-blue-500"
        />
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close search"
          className="flex items-center justify-center h-10 w-10 shrink-0 rounded-full bg-surface text-base leading-none text-foreground active:bg-surface-soft"
        >
          ×
        </button>
      </div>
    </div>
  );
}

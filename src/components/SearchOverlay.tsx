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
      id="product-apps-search"
      inert={!visible}
      aria-hidden={!visible}
      hidden={!visible}
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search apps..."
          aria-label="Search apps"
          className="flex-1 h-11 min-w-0 rounded-xl bg-surface px-3 text-base text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-blue-500"
        />
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close search"
          className="flex items-center justify-center h-11 w-11 shrink-0 rounded-full bg-surface text-base leading-none text-foreground active:bg-surface-soft"
        >
          ×
        </button>
      </div>
    </div>
  );
}

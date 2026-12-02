"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Search } from "lucide-react";
import { Product } from "@/types/product";
import { useAvailableRows } from "@/hooks/useAvailableRows";
import { usePhoneSwipe } from "@/contexts/PhoneSwipeContext";
import AppIcon from "@/components/AppIcon";
import PageDots from "@/components/PageDots";
import SearchOverlay from "@/components/SearchOverlay";

const COLS = 4;
const PULL_DOWN_THRESHOLD = 30;
const GRID_PAGE_CLASSES = "w-full grid grid-cols-4 justify-items-center gap-x-3 gap-y-4 py-1 px-4 content-start";

const BADGE_LABELS: Record<string, string> = {
  L: "live",
  B: "beta",
  N: "new",
  C: "concept",
};

interface IconGridProps {
  products: Product[];
  drawerOpen?: boolean;
  onIconSelect?: (product: Product, trigger: HTMLButtonElement) => void;
}

export default function IconGrid({ products, drawerOpen, onIconSelect }: IconGridProps) {
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const iconsPerPage = useAvailableRows(gridContainerRef, drawerOpen);
  const [page, setPage] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const normalizedSearchTerm = searchTerm.trim();
  const visibleProducts = showSearch && normalizedSearchTerm ? filterProducts(products, normalizedSearchTerm) : products;
  const pages = chunk(visibleProducts, iconsPerPage);
  const totalPages = pages.length;
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const restoreSearchFocus = useRef(false);
  const touchRef = useRef<{ startX: number; startY: number } | null>(null);
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = usePhoneSwipe();

  const goTo = useCallback(
    (p: number) => setPage(Math.max(0, Math.min(p, totalPages - 1))),
    [totalPages],
  );

  const safePage = useMemo(
    () => (totalPages > 0 ? Math.min(page, totalPages - 1) : 0),
    [page, totalPages],
  );

  useEffect(() => {
    if (!showSearch && restoreSearchFocus.current) {
      restoreSearchFocus.current = false;
      searchButtonRef.current?.focus();
    }
  }, [showSearch]);

  useEffect(() => {
    swipe?.registerSwipe((delta) => {
      if (drawerOpen) return;
      goTo(safePage + delta);
    });
  }, [swipe, goTo, safePage, drawerOpen]);

  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    setPage(0);
    setFocusedIndex(0);
  }, []);

  const handleDismissSearch = useCallback(() => {
    restoreSearchFocus.current = true;
    setShowSearch(false);
    setSearchTerm("");
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (drawerOpen) return;
    touchRef.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchRef.current || drawerOpen) return;
    const dx = e.changedTouches[0].clientX - touchRef.current.startX;
    const dy = e.changedTouches[0].clientY - touchRef.current.startY;
    touchRef.current = null;

    if (
      !showSearch &&
      dy > PULL_DOWN_THRESHOLD &&
      Math.abs(dy) > Math.abs(dx)
    ) {
      setShowSearch(true);
      return;
    }

    if (showSearch) {
      if (dy < -PULL_DOWN_THRESHOLD && Math.abs(dy) > Math.abs(dx)) {
        handleDismissSearch();
      }
    }
    if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
    goTo(safePage + (dx < 0 ? 1 : -1));
  };

  const currentPageIcons = pages[safePage] ?? [];
  const iconCount = currentPageIcons.length;
  const activeIndex = Math.min(focusedIndex, Math.max(0, iconCount - 1));

  useEffect(() => {
    if (gridContainerRef.current?.contains(document.activeElement)) {
      iconRefs.current[activeIndex]?.focus({ preventScroll: true });
    }
  }, [activeIndex, iconsPerPage, safePage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const col = activeIndex % COLS;

    switch (e.key) {
      case "ArrowRight": {
        e.preventDefault();
        if (activeIndex + 1 < iconCount) {
          setFocusedIndex(activeIndex + 1);
        } else if (safePage < totalPages - 1) {
          goTo(safePage + 1);
          setFocusedIndex(0);
        }
        break;
      }
      case "ArrowLeft": {
        e.preventDefault();
        if (activeIndex > 0) {
          setFocusedIndex(activeIndex - 1);
        } else if (safePage > 0) {
          goTo(safePage - 1);
          const prevCount = pages[safePage - 1].length;
          setFocusedIndex(prevCount - 1);
        }
        break;
      }
      case "ArrowDown": {
        e.preventDefault();
        const next = activeIndex + COLS;
        if (next < iconCount) {
          setFocusedIndex(next);
        } else if (safePage < totalPages - 1) {
          goTo(safePage + 1);
          setFocusedIndex(Math.min(col, (pages[safePage + 1]?.length ?? 1) - 1));
        }
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        const prev = activeIndex - COLS;
        if (prev >= 0) {
          setFocusedIndex(prev);
        } else if (safePage > 0) {
          goTo(safePage - 1);
          const prevPageCount = pages[safePage - 1].length;
          const lastRow = Math.floor((prevPageCount - 1) / COLS);
          const target = lastRow * COLS + col;
          setFocusedIndex(Math.min(target, prevPageCount - 1));
        }
        break;
      }
      case "Home": {
        e.preventDefault();
        if (safePage !== 0) goTo(0);
        setFocusedIndex(0);
        break;
      }
      case "End": {
        e.preventDefault();
        const lastPage = totalPages - 1;
        if (safePage !== lastPage) goTo(lastPage);
        setFocusedIndex((pages[lastPage]?.length ?? 1) - 1);
        break;
      }
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-4 pb-1">
        <button
          ref={searchButtonRef}
          type="button"
          hidden={showSearch}
          aria-expanded={showSearch}
          aria-controls="product-apps-search"
          onClick={() => setShowSearch(true)}
          className="flex h-11 w-full items-center gap-2 rounded-xl bg-surface px-3 text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-blue-500"
        >
          <Search aria-hidden="true" size={17} />
          Search apps
        </button>
        <SearchOverlay visible={showSearch} onSearch={handleSearch} onDismiss={handleDismissSearch} />
      </div>

      <div
        ref={gridContainerRef}
        className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
        role="grid"
        aria-label="Product apps"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onKeyDown={handleKeyDown}
      >
        {visibleProducts.length === 0 ? (
          <div className="flex h-full items-center justify-center text-base text-muted">
            No apps found
          </div>
        ) : (
          <div
            className="flex min-h-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
            style={{ transform: `translateX(-${safePage * 100}%)` }}
          >
            {pages.map((pageProducts, i) => (
              <div key={i} className={`flex-shrink-0 ${GRID_PAGE_CLASSES}`}>
                {pageProducts.map((p, j) =>
                  i === safePage ? (
                    <AppIcon
                      product={p}
                      key={p.id}
                      tabIndex={j === activeIndex ? 0 : -1}
                      onSelect={onIconSelect}
                      ref={(el) => {
                        iconRefs.current[j] = el;
                      }}
                    />
                  ) : (
                    <AppIcon product={p} key={p.id} tabIndex={-1} onSelect={onIconSelect} />
                  ),
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="min-h-11 shrink-0">
        <PageDots total={totalPages} active={safePage} onChange={goTo} />
      </div>
    </div>
  );
}

function filterProducts(products: Product[], term: string): Product[] {
  const q = term.toLowerCase();
  return products.filter((p) => {
    if (p.name.toLowerCase().includes(q)) return true;
    if (p.badge && BADGE_LABELS[p.badge]?.includes(q)) return true;
    if (p.category.some((c) => c.toLowerCase().includes(q))) return true;
    return false;
  });
}

function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

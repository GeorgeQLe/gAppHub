import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, renderHook, screen, act, cleanup, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import PageContent from "@/components/PageContent";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Product } from "@/types/product";

function products(prefix: string, count: number, dock: boolean): Product[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index}`,
    name: `${prefix} App ${index}`,
    url: "https://example.com",
    icon: "/icons/test.png",
    description: "A test product",
    badge: "L",
    category: ["tools"],
    featured: false,
    dock,
    order: index,
  }));
}

const gridProducts = products("Grid", 20, false);
const dockProducts = products("Dock", 4, true);

function renderPageContent(variant: "none" | "boot") {
  return render(<PageContent variant={variant} gridProducts={gridProducts} dockProducts={dockProducts} />);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 0, 1, 9, 41, 0));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.launcherTheme;
  window.localStorage.clear();
});

describe("Launcher presentation", () => {
  it.each(["none", "boot"] as const)("renders every launcher control immediately in %s", (variant) => {
    renderPageContent(variant);
    expect(screen.getByText("9:41 AM")).toBeInTheDocument();
    expect(screen.getAllByLabelText(/Grid App/)).toHaveLength(20);
    expect(screen.getAllByLabelText(/Dock App/)).toHaveLength(4);
  });

  it("uses a decorative reveal only for the boot variant", () => {
    const boot = renderPageContent("boot");
    expect(boot.container.querySelector(".launcher-preloader")).toHaveAttribute("aria-hidden", "true");
    boot.unmount();
    const plain = renderPageContent("none");
    expect(plain.container.querySelector(".launcher-preloader")).toBeNull();
  });

  it("switches the launcher palette and persists the choice", () => {
    renderPageContent("boot");
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(document.documentElement.dataset.launcherTheme).toBe("dark");
    expect(localStorage.getItem("gapphub-color-mode")).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
  });
});

describe("useReducedMotion", () => {
  it("tracks changes to the media preference", () => {
    const listeners: Array<() => void> = [];
    const query = {
      matches: false,
      addEventListener: vi.fn((_event: string, callback: () => void) => listeners.push(callback)),
      removeEventListener: vi.fn(),
    };
    vi.spyOn(window, "matchMedia").mockReturnValue(query as unknown as MediaQueryList);
    const { result } = renderHook(useReducedMotion);
    expect(result.current).toBe(false);

    act(() => {
      query.matches = true;
      listeners.forEach((listener) => listener());
    });
    expect(result.current).toBe(true);
  });
});
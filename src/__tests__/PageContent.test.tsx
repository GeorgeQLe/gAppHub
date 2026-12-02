import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import PageContent from "@/components/PageContent";
import type { Product } from "@/types/product";

const gridApp: Product = {
  id: "grid-app",
  name: "Grid App",
  url: "https://example.com/grid",
  icon: "layout-grid",
  description: "An app in the launcher grid",
  badge: "L",
  category: ["tools"],
  featured: false,
  dock: false,
  order: 1,
};
const dockApp: Product = {
  ...gridApp,
  id: "dock-app",
  name: "Dock App",
  url: "https://example.com/dock",
  dock: true,
};

beforeEach(() => {
  cleanup();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function renderHome() {
  return render(<PageContent gridProducts={[gridApp]} dockProducts={[dockApp]} />);
}

it("renders a visible heading, app grid and dock before any timers run", () => {
  renderHome();

  expect(screen.getByRole("heading", { level: 1, name: "gAppHub" })).toBeVisible();
  const grid = screen.getByRole("grid", { name: "Product apps" });
  const dock = screen.getByRole("toolbar", { name: "Pinned apps" });
  const gridButton = within(grid).getByRole("button", { name: "Grid App, Live" });
  const dockButton = within(dock).getByRole("button", { name: "Dock App, Live" });
  expect(gridButton).toBeVisible();
  expect(gridButton).toHaveAttribute("tabindex", "0");
  expect(dockButton).toBeVisible();
  expect(dockButton).toHaveAttribute("tabindex", "0");
});

it("keeps the hidden search overlay outside the tab order", () => {
  renderHome();
  const search = screen.getByLabelText("Search apps");
  expect(search.closest("[inert]")).toHaveAttribute("aria-hidden", "true");
});

it("opens the grid app before timers run and restores the specific trigger on close", () => {
  renderHome();
  const gridButton = screen.getByRole("button", { name: "Grid App, Live" });
  const dockButton = screen.getByRole("button", { name: "Dock App, Live" });
  dockButton.focus();
  fireEvent.click(gridButton);

  const details = screen.getByRole("dialog", { name: "Grid App details" });
  expect(details).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(64); });
  fireEvent.click(within(details).getByRole("button", { name: "Close details" }));
  expect(gridButton).toHaveFocus();
});

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import PhoneFrame from "@/components/PhoneFrame";
import StatusBar from "@/components/StatusBar";
import DynamicIsland from "@/components/DynamicIsland";
import Home from "@/app/page";

afterEach(cleanup);

describe("PhoneFrame", () => {
  it("keeps the mobile frame within its container and renders its children", () => {
    const { container } = render(<PhoneFrame>Launcher content</PhoneFrame>);
    expect(screen.getByRole("region")).toHaveTextContent("Launcher content");
    expect(container.firstElementChild).toHaveClass(
      "border-2", "rounded-3xl", "h-full", "w-full", "max-h-full",
    );
  });

  it("locks the desktop width so sparse search results cannot shrink the phone", () => {
    const { container } = render(<PhoneFrame />);
    expect(container.firstElementChild).toHaveClass("md:min-w-[405px]", "md:shrink-0");
    expect(container.querySelector(".phone-frame-shell")).toHaveClass(
      "md:rounded-[50px]", "md:w-full",
    );
    expect(screen.getByRole("region")).toHaveClass("md:w-full");
  });
});

describe("StatusBar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 9, 41));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("updates the displayed time after a minute", () => {
    render(<StatusBar />);
    const label = (minute: number) =>
      new Date(2026, 0, 15, 9, minute).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });
    const time = screen.getByText(label(41), { normalizer: (text) => text });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(time.textContent).toBe(label(42));
  });

  it("renders only the battery icon on the right side", () => {
    const { container } = render(<StatusBar />);
    expect(container.querySelectorAll("svg")).toHaveLength(1);
  });
});

describe("DynamicIsland", () => {
  it("only announces a label while one is present", () => {
    const { container, rerender } = render(<DynamicIsland />);
    expect(container.querySelector("[aria-live]")).toBeNull();

    rerender(<DynamicIsland label="EXPLe Corp" />);
    const announcement = screen.getByLabelText("EXPLe Corp");
    expect(announcement).toHaveAttribute("aria-live", "polite");
    expect(announcement).toHaveTextContent("EXPLe Corp");

    rerender(<DynamicIsland />);
    expect(container.querySelector("[aria-live]")).toBeNull();
  });
});

describe("Home page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 9, 41));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the product launcher", async () => {
    const jsx = await Home();
    render(jsx);
    expect(
      screen.getByRole("region", { name: "EXPLe Corp product launcher" }),
    ).toBeInTheDocument();
  });
});

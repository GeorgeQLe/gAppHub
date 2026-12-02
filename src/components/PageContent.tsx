"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { PhoneSwipeProvider } from "@/contexts/PhoneSwipeContext";
import BadgeLegend from "@/components/BadgeLegend";
import Dock from "@/components/Dock";
import DynamicIsland from "@/components/DynamicIsland";
import HomeIndicator from "@/components/HomeIndicator";
import IconGrid from "@/components/IconGrid";
import PhoneFrame from "@/components/PhoneFrame";
import StatusBar from "@/components/StatusBar";
import AppStoreDrawer from "@/components/AppStoreDrawer";
import VittlesWidget from "@/components/VittlesWidget";
import type { Product } from "@/types/product";

interface PageContentProps {
  dockProducts: Product[];
  gridProducts: Product[];
  variant: "none" | "boot";
}

const themeEvent = "gapphub-theme-change";

function subscribeToTheme(callback: () => void) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  prefersDark.addEventListener("change", callback);
  window.addEventListener(themeEvent, callback);
  return () => {
    prefersDark.removeEventListener("change", callback);
    window.removeEventListener(themeEvent, callback);
  };
}

function isDark() {
  const theme = document.documentElement.dataset.launcherTheme;
  return theme ? theme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export default function PageContent({ dockProducts, gridProducts, variant }: PageContentProps) {
  const dark = useSyncExternalStore(subscribeToTheme, isDark, () => false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchActive, setSearchActive] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const themeLabel = dark ? "Switch to light mode" : "Switch to dark mode";

  const handleIconSelect = useCallback((product: Product) => {
    if (document.activeElement instanceof HTMLButtonElement) triggerRef.current = document.activeElement;
    setSelectedProduct(product);
  }, []);

  const handleDrawerClose = useCallback(() => {
    setSelectedProduct(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }, []);

  const chromeVisibility = searchActive ? "opacity-0 pointer-events-none" : "opacity-100";
  return (
    <main className="flex min-h-dvh flex-col items-center gap-3 px-4 py-4 md:h-dvh md:min-h-0">
      <header className="grid w-full max-w-[400px] shrink-0 grid-cols-[2.75rem_1fr_2.75rem] items-center md:max-w-[405px]">
        <h1 className="col-start-2 text-center text-3xl font-bold tracking-[-.05em]">gAppHub</h1>
        <button
          type="button"
          aria-label={themeLabel}
          title={themeLabel}
          className="launcher-theme-button motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
          onClick={() => {
            const theme = dark ? "light" : "dark";
            document.documentElement.dataset.launcherTheme = theme;
            try { localStorage.setItem("gapphub-color-mode", theme); } catch {}
            window.dispatchEvent(new Event(themeEvent));
          }}
        >
          {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>
      </header>
      <div className="flex h-[clamp(34rem,78dvh,55rem)] w-full shrink-0 items-center justify-center md:h-auto md:min-h-0 md:flex-1">
        <PhoneSwipeProvider>
          <PhoneFrame>
            <div className={`transition-opacity duration-200 ${chromeVisibility}`}><StatusBar /></div>
            <div className={`transition-opacity duration-200 ${chromeVisibility}`}><DynamicIsland /></div>
            <div className="relative flex min-h-0 flex-1 flex-col">
              <IconGrid products={gridProducts} drawerOpen={selectedProduct !== null} onIconSelect={handleIconSelect} onSearchVisibilityChange={setSearchActive} />
              <div className="pointer-events-none absolute inset-x-0 bottom-[120px] z-10">
                <VittlesWidget />
              </div>
            </div>
            <Dock products={dockProducts} onIconSelect={handleIconSelect} />
            <HomeIndicator />
            <AppStoreDrawer product={selectedProduct} onClose={handleDrawerClose} />
            {variant === "boot" && <div aria-hidden="true" className="launcher-preloader" />}
          </PhoneFrame>
        </PhoneSwipeProvider>
      </div>
      <BadgeLegend />
    </main>
  );
}

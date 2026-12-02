"use client";

import { useCallback, useRef, useState } from "react";
import { PhoneSwipeProvider } from "@/contexts/PhoneSwipeContext";
import AppStoreDrawer from "@/components/AppStoreDrawer";
import BadgeLegend from "@/components/BadgeLegend";
import Dock from "@/components/Dock";
import DynamicIsland from "@/components/DynamicIsland";
import HomeIndicator from "@/components/HomeIndicator";
import IconGrid from "@/components/IconGrid";
import PhoneFrame from "@/components/PhoneFrame";
import StatusBar from "@/components/StatusBar";
import VittlesWidget from "@/components/VittlesWidget";
import type { Product } from "@/types/product";

interface PageContentProps {
  dockProducts: Product[];
  gridProducts: Product[];
}

export default function PageContent({ dockProducts, gridProducts }: PageContentProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const handleIconSelect = useCallback((product: Product, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setSelectedProduct(product);
  }, []);

  const handleDrawerClose = useCallback(() => {
    setSelectedProduct(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }, []);

  return (
    <main className="launcher-page flex h-dvh min-h-[36rem] flex-col items-center gap-4 px-3 py-4 sm:px-4">
      <h1 className="text-center text-3xl leading-none font-bold tracking-tight sm:text-4xl">gAppHub</h1>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <PhoneSwipeProvider>
          <PhoneFrame>
            <StatusBar />
            <DynamicIsland />
            <div className="flex min-h-0 flex-1 flex-col pt-11">
              <IconGrid products={gridProducts} drawerOpen={selectedProduct !== null} onIconSelect={handleIconSelect} />
              <div className="shrink-0 pb-1">
                <VittlesWidget />
              </div>
            </div>
            <Dock products={dockProducts} onIconSelect={handleIconSelect} />
            <HomeIndicator />
            <AppStoreDrawer product={selectedProduct} onClose={handleDrawerClose} />
          </PhoneFrame>
        </PhoneSwipeProvider>
      </div>
      <BadgeLegend />
    </main>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
  type MouseEvent,
  type DragEvent,
} from "react";

type SwipeFn = (delta: number) => void;

interface PhoneSwipeValue {
  registerSwipe: (fn: SwipeFn) => void;
  mouseHandlers: {
    onMouseDown: (e: MouseEvent) => void;
    onDragStart: (e: DragEvent) => void;
    onClickCapture: (e: MouseEvent) => void;
  };
  onWheel: (e: globalThis.WheelEvent) => void;
}

const PhoneSwipeContext = createContext<PhoneSwipeValue | null>(null);

export function usePhoneSwipe() {
  return useContext(PhoneSwipeContext);
}

export function PhoneSwipeProvider({ children }: { children: ReactNode }) {
  const swipeFnRef = useRef<SwipeFn | null>(null);
  const cancelMouseDrag = useRef<(() => void) | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => () => cancelMouseDrag.current?.(), []);

  const registerSwipe = useCallback((fn: SwipeFn) => {
    swipeFnRef.current = fn;
  }, []);

  const onMouseDown = useCallback((e: MouseEvent) => {
    if (e.button !== 0) return;
    cancelMouseDrag.current?.();
    suppressClick.current = false;
    const startX = e.clientX;
    const startY = e.clientY;
    let crossedThreshold = false;

    const horizontalDistance = (event: globalThis.MouseEvent) => {
      const dx = event.clientX - startX;
      return Math.abs(dx) > Math.abs(event.clientY - startY) ? dx : 0;
    };

    function onMove(event: globalThis.MouseEvent) {
      const dx = Math.abs(horizontalDistance(event));
      if (dx >= 50) crossedThreshold = true;
      if (dx > 10) {
        window.getSelection()?.removeAllRanges();
        event.preventDefault();
      }
    }

    function cancel() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      window.removeEventListener("blur", cancel);
      cancelMouseDrag.current = null;
    }

    function onUp(event: globalThis.MouseEvent) {
      cancel();
      const dx = horizontalDistance(event);
      const swipe = Math.abs(dx) >= 50;
      suppressClick.current = crossedThreshold || swipe;
      if (swipe) swipeFnRef.current?.(dx < 0 ? 1 : -1);
    }

    cancelMouseDrag.current = cancel;
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    window.addEventListener("blur", cancel);
  }, []);

  const onClickCapture = useCallback((event: MouseEvent) => {
    if (event.detail === 0 || !suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const onDragStart = useCallback((e: DragEvent) => {
    e.preventDefault();
  }, []);

  const wheelAccum = useRef(0);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onWheel = useCallback((e: globalThis.WheelEvent) => {
    e.preventDefault();
    wheelAccum.current += e.deltaX;

    if (wheelTimer.current) clearTimeout(wheelTimer.current);
    wheelTimer.current = setTimeout(() => {
      wheelAccum.current = 0;
      wheelTimer.current = null;
    }, 300);

    if (Math.abs(wheelAccum.current) >= 50) {
      swipeFnRef.current?.(wheelAccum.current > 0 ? 1 : -1);
      wheelAccum.current = 0;
      if (wheelTimer.current) {
        clearTimeout(wheelTimer.current);
        wheelTimer.current = null;
      }
    }
  }, []);

  return (
    <PhoneSwipeContext.Provider
      value={{
        registerSwipe,
        mouseHandlers: { onMouseDown, onDragStart, onClickCapture },
        onWheel,
      }}
    >
      {children}
    </PhoneSwipeContext.Provider>
  );
}

import { useEffect } from "react";

/**
 * CRITICAL FIX FOR ELECTRON FRAMELESS WINDOW BUG
 *
 * This hook forces Chromium to recalculate -webkit-app-region hitboxes
 * and restore window focus after React component transitions.
 *
 * The Alt+Tab fix revealed that Electron needs:
 * 1. A resize event to invalidate the drag-region cache
 * 2. Window focus to be explicitly restored
 * 3. Pointer-events to be recalculated by the DOM
 *
 * Usage: Call this in any page component that mounts after transitions
 */
export const useElectronDragRegionFix = (dependencies = []) => {
  useEffect(() => {
    // 1. Force browser repaint by triggering a reflow
    const forceReflow = () => {
      // This forces a layout recalculation
      const height = document.documentElement.scrollHeight;
      void height; // Use the value to prevent tree-shaking
    };

    // 2. Trigger a fake resize event to invalidate Electron's cached drag regions
    const triggerResizeEvent = () => {
      const resizeEvent = new Event("resize", { bubbles: true });
      window.dispatchEvent(resizeEvent);
    };

    // 3. Restore focus to the window
    const restoreWindowFocus = () => {
      if (window.isElectron?.()) {
        // If Electron IPC is available, send a focus event
        if (window.electronAPI?.focusWindow) {
          window.electronAPI.focusWindow();
        }
      }
      // Ensure document has focus (for keyboard events and Electron's focus state)
      document.body.focus();
      window.focus();
    };

    // 4. Force pointer-events recalculation by toggling a class
    const resetPointerEvents = () => {
      const root = document.documentElement;
      root.classList.add("force-pointer-events-refresh");
      // Use requestAnimationFrame to ensure the class change is applied before removing it
      requestAnimationFrame(() => {
        root.classList.remove("force-pointer-events-refresh");
      });
    };

    // Run all fixes in sequence with proper timing
    forceReflow();
    resetPointerEvents();

    // Use setTimeout to allow the current frame to render first
    const timerId = setTimeout(() => {
      triggerResizeEvent();
      restoreWindowFocus();

      // Run again after a short delay to ensure Electron's cache is truly invalidated
      const secondPassId = setTimeout(() => {
        triggerResizeEvent();
      }, 100);

      return () => clearTimeout(secondPassId);
    }, 50);

    return () => clearTimeout(timerId);
  }, dependencies);
};

/**
 * Hook to properly manage modal/overlay pointer events and focus
 */
export const useModalFocus = (isOpen) => {
  useEffect(() => {
    if (!isOpen) {
      // When modal closes, ensure body focus is restored
      setTimeout(() => {
        document.body.focus();
        window.focus();
      }, 350); // Wait for transition to complete
    }
  }, [isOpen]);
};

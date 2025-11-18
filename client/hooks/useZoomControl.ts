import { useEffect } from 'react';

/**
 * Custom hook to control zoom behavior across the application
 * - Prevents page-level zoom by default
 * - Allows canvas-specific zoom when over elements with 'workflow-canvas' class
 */
export function useZoomControl() {
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Check if this is a zoom gesture
      // Trackpad pinch gestures can be detected by:
      // 1. ctrlKey flag (most common)
      // 2. Large deltaY values with deltaMode 0 (pixel mode)
      // 3. Combined deltaX and deltaY values typical of pinch gestures
      const isZoomGesture = e.ctrlKey || e.metaKey || 
        (Math.abs(e.deltaY) > 10 && e.deltaMode === 0) ||
        (Math.abs(e.deltaX) > 0 && Math.abs(e.deltaY) > 0 && e.deltaMode === 0);
      
      if (isZoomGesture) {
        // Always prevent browser zoom behavior
        e.preventDefault();
        
        // Check if we're over a canvas element that should allow zoom
        const target = e.target as Element;
        const isOverCanvas = target?.closest('.workflow-canvas');
        
        if (!isOverCanvas) {
          // Stop propagation when not over canvas to prevent any other handlers
          e.stopPropagation();
          return false;
        }
        // If over canvas, don't stop propagation so canvas can handle the zoom
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent zoom via keyboard shortcuts (+, -, 0) unless over canvas
      if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '0')) {
        const target = e.target as Element;
        const isOverCanvas = target?.closest('.workflow-canvas');
        
        if (!isOverCanvas) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    // Add event listener with passive: false to allow preventDefault
    // Use capture: true to run before canvas handlers and prevent browser zoom
    document.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    document.addEventListener('keydown', handleKeyDown, { passive: false, capture: true });
    
    // Also handle trackpad zoom gestures on Safari/Mac
    const handleGestureStart = (e: Event) => {
      const target = e.target as Element;
      const isOverCanvas = target?.closest('.workflow-canvas');
      
      if (!isOverCanvas) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    
    const handleGestureChange = (e: Event) => {
      const target = e.target as Element;
      const isOverCanvas = target?.closest('.workflow-canvas');
      
      if (!isOverCanvas) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    
    const handleGestureEnd = (e: Event) => {
      const target = e.target as Element;
      const isOverCanvas = target?.closest('.workflow-canvas');
      
      if (!isOverCanvas) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // Add gesture event listeners for Safari/Mac trackpad
    document.addEventListener('gesturestart', handleGestureStart, { passive: false, capture: true });
    document.addEventListener('gesturechange', handleGestureChange, { passive: false, capture: true });
    document.addEventListener('gestureend', handleGestureEnd, { passive: false, capture: true });

    return () => {
      document.removeEventListener('wheel', handleWheel, { capture: true } as any);
      document.removeEventListener('keydown', handleKeyDown, { capture: true } as any);
      document.removeEventListener('gesturestart', handleGestureStart, { capture: true } as any);
      document.removeEventListener('gesturechange', handleGestureChange, { capture: true } as any);
      document.removeEventListener('gestureend', handleGestureEnd, { capture: true } as any);
    };
  }, []);
}

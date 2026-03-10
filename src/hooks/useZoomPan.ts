import { useState, useCallback, useEffect, type RefObject } from 'react';
import type { ViewState } from '../renderer/patternRenderer';

const MIN_ZOOM = 2;
const MAX_ZOOM = 50;

export function useZoomPan(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  gridWidth: number,
  gridHeight: number,
  containerWidth: number,
) {
  const initialZoom = containerWidth > 0 ? Math.max(MIN_ZOOM, Math.floor(containerWidth / gridWidth)) : 10;

  const [view, setView] = useState<ViewState>({
    offsetX: 0,
    offsetY: 0,
    zoom: initialZoom,
  });

  // Reset view when grid changes
  useEffect(() => {
    if (containerWidth > 0 && gridWidth > 0) {
      const fitZoom = Math.max(MIN_ZOOM, Math.floor(containerWidth / gridWidth));
      setView({ offsetX: 0, offsetY: 0, zoom: fitZoom });
    }
  }, [gridWidth, gridHeight, containerWidth]);

  // Wheel zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -2 : 2;
      setView((prev) => {
        const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom + delta));
        // Zoom toward cursor position
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const scale = newZoom / prev.zoom;
        return {
          zoom: newZoom,
          offsetX: mx - (mx - prev.offsetX) * scale,
          offsetY: my - (my - prev.offsetY) * scale,
        };
      });
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [canvasRef]);

  // Mouse drag pan
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: MouseEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onMove = (e: MouseEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      setView((prev) => ({
        ...prev,
        offsetX: prev.offsetX + dx,
        offsetY: prev.offsetY + dy,
      }));
    };

    const onUp = () => {
      dragging = false;
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.style.cursor = 'grab';

    return () => {
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [canvasRef]);

  const zoomIn = useCallback(() => {
    setView((prev) => ({ ...prev, zoom: Math.min(MAX_ZOOM, prev.zoom + 4) }));
  }, []);

  const zoomOut = useCallback(() => {
    setView((prev) => ({ ...prev, zoom: Math.max(MIN_ZOOM, prev.zoom - 4) }));
  }, []);

  const resetZoom = useCallback(() => {
    if (containerWidth > 0 && gridWidth > 0) {
      const fitZoom = Math.max(MIN_ZOOM, Math.floor(containerWidth / gridWidth));
      setView({ offsetX: 0, offsetY: 0, zoom: fitZoom });
    }
  }, [containerWidth, gridWidth]);

  return { view, zoomIn, zoomOut, resetZoom };
}

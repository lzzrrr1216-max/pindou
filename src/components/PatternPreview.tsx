import { useRef, useEffect, useCallback, useState } from 'react';
import { renderPatternPreview } from '../renderer/patternRenderer';
import { useZoomPan } from '../hooks/useZoomPan';
import type { PatternResult, BoardConfig } from '../types';

interface Props {
  pattern: PatternResult;
  config: BoardConfig;
}

export function PatternPreview({ pattern, config }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    setContainerWidth(el.clientWidth);
    return () => observer.disconnect();
  }, []);

  const { view, zoomIn, zoomOut, resetZoom } = useZoomPan(
    canvasRef,
    pattern.dimensions.width,
    pattern.dimensions.height,
    containerWidth,
  );

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderPatternPreview(canvas, pattern, config, view);
  }, [pattern, config, view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const w = container.clientWidth;
    const h = Math.min(600, Math.max(400, w * 0.75));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);

    render();
  }, [containerWidth, render]);

  useEffect(() => {
    requestAnimationFrame(render);
  }, [render]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">图纸预览</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={zoomOut}
            className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center justify-center text-lg cursor-pointer"
          >
            −
          </button>
          <button
            onClick={resetZoom}
            className="px-2 h-8 rounded-lg bg-white border border-gray-200 text-gray-500 hover:bg-gray-50 text-xs cursor-pointer"
          >
            适应
          </button>
          <button
            onClick={zoomIn}
            className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center justify-center text-lg cursor-pointer"
          >
            +
          </button>
        </div>
      </div>
      <div
        ref={containerRef}
        className="w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-100"
      >
        <canvas ref={canvasRef} className="block" />
      </div>
      <p className="text-xs text-gray-400 text-center">
        滚轮缩放 · 拖拽平移 · 放大后可看到色号
      </p>
    </div>
  );
}

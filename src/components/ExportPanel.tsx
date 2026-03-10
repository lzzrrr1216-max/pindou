import { useState, useCallback } from 'react';
import { exportPatternSheet } from '../renderer/exportRenderer';
import type { PatternResult, BoardConfig } from '../types';

interface Props {
  pattern: PatternResult;
  config: BoardConfig;
}

export function ExportPanel({ pattern, config }: Props) {
  const [exporting, setExporting] = useState(false);

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const blob = await exportPatternSheet(pattern, config);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const timestamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `拼豆图纸_${pattern.dimensions.width}x${pattern.dimensions.height}_${timestamp}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  }, [pattern, config]);

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="
        w-full py-3 rounded-xl font-semibold text-white text-base
        bg-gradient-to-r from-violet-500 to-purple-400
        hover:from-violet-600 hover:to-purple-500
        active:scale-[0.98] transition-all
        disabled:opacity-60 disabled:cursor-not-allowed
        shadow-lg shadow-purple-200 cursor-pointer
      "
    >
      {exporting ? '导出中...' : '导出高清图纸 📄'}
    </button>
  );
}

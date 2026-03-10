import type { PatternResult } from '../types';
import { mardByCode } from '../data/mardColors';

interface Props {
  pattern: PatternResult;
}

export function ColorLegend({ pattern }: Props) {
  const sorted = [...pattern.colorUsage.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-600 mb-2">
        色号清单 ({pattern.uniqueColors} 种)
      </h3>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm max-h-80 overflow-y-auto">
        <div className="divide-y divide-gray-50">
          {sorted.map(([code, count]) => {
            const mc = mardByCode.get(code);
            if (!mc) return null;
            return (
              <div
                key={code}
                className="flex items-center gap-3 px-3 py-1.5 hover:bg-gray-50"
              >
                <div
                  className="w-5 h-5 rounded-md border border-gray-200 flex-shrink-0"
                  style={{ backgroundColor: mc.hex }}
                />
                <span className="text-xs font-mono font-medium text-gray-700 w-10">
                  {code}
                </span>
                <span className="text-xs text-gray-400 ml-auto">
                  ×{count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

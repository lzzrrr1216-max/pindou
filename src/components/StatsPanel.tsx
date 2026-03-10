import type { PatternResult, BoardConfig } from '../types';

interface Props {
  pattern: PatternResult;
  config: BoardConfig;
}

export function StatsPanel({ pattern, config }: Props) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="bg-white rounded-xl p-4 text-center shadow-sm">
        <div className="text-2xl font-bold text-pink-500">
          {pattern.totalBeads.toLocaleString()}
        </div>
        <div className="text-xs text-gray-400 mt-1">总颗数</div>
      </div>
      <div className="bg-white rounded-xl p-4 text-center shadow-sm">
        <div className="text-2xl font-bold text-purple-500">
          {pattern.uniqueColors}
        </div>
        <div className="text-xs text-gray-400 mt-1">使用颜色</div>
      </div>
      <div className="bg-white rounded-xl p-4 text-center shadow-sm">
        <div className="text-2xl font-bold text-orange-400">
          {pattern.boardCount}
        </div>
        <div className="text-xs text-gray-400 mt-1">
          拼豆板 ({config.boardsX}×{config.boardsY})
        </div>
      </div>
    </div>
  );
}

import { PEGS_PER_BOARD } from '../data/mardColors';
import type { BoardConfig as BoardConfigType } from '../types';

interface Props {
  config: BoardConfigType;
  onChange: (config: BoardConfigType) => void;
  onStart: () => void;
  disabled: boolean;
}

const presets = [
  { label: '1×1', desc: `${PEGS_PER_BOARD}×${PEGS_PER_BOARD}`, x: 1, y: 1 },
  { label: '2×2', desc: `${PEGS_PER_BOARD * 2}×${PEGS_PER_BOARD * 2}`, x: 2, y: 2 },
  { label: '3×3', desc: `${PEGS_PER_BOARD * 3}×${PEGS_PER_BOARD * 3}`, x: 3, y: 3 },
  { label: '4×4', desc: `${PEGS_PER_BOARD * 4}×${PEGS_PER_BOARD * 4}`, x: 4, y: 4 },
];

export function BoardConfig({ config, onChange, onStart, disabled }: Props) {
  const isCustom = !presets.some((p) => p.x === config.boardsX && p.y === config.boardsY);

  return (
    <div className="w-full max-w-md mx-auto space-y-5">
      {/* Board size */}
      <div>
        <label className="block text-sm font-medium text-gray-600 mb-2">
          拼豆板尺寸
        </label>
        <div className="grid grid-cols-5 gap-2">
          {presets.map((p) => {
            const active = !isCustom && config.boardsX === p.x && config.boardsY === p.y;
            return (
              <button
                key={p.label}
                onClick={() =>
                  onChange({ ...config, boardsX: p.x, boardsY: p.y })
                }
                className={`
                  py-2 px-1 rounded-xl text-center transition-all cursor-pointer
                  ${active
                    ? 'bg-pink-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-pink-50 border border-gray-200'
                  }
                `}
              >
                <div className="font-semibold text-sm">{p.label}</div>
                <div className={`text-xs ${active ? 'text-pink-100' : 'text-gray-400'}`}>
                  {p.desc}
                </div>
              </button>
            );
          })}
          <button
            onClick={() => {
              if (!isCustom) onChange({ ...config, boardsX: 2, boardsY: 3 });
            }}
            className={`
              py-2 px-1 rounded-xl text-center transition-all cursor-pointer
              ${isCustom
                ? 'bg-pink-500 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-pink-50 border border-gray-200'
              }
            `}
          >
            <div className="font-semibold text-sm">自定义</div>
            <div className={`text-xs ${isCustom ? 'text-pink-100' : 'text-gray-400'}`}>NxM</div>
          </button>
        </div>

        {isCustom && (
          <div className="flex items-center gap-2 mt-3">
            <input
              type="number"
              min={1}
              max={10}
              value={config.boardsX}
              onChange={(e) => onChange({ ...config, boardsX: Math.max(1, Math.min(10, +e.target.value || 1)) })}
              className="w-16 px-2 py-1.5 rounded-lg border border-gray-200 text-center text-sm"
            />
            <span className="text-gray-400">×</span>
            <input
              type="number"
              min={1}
              max={10}
              value={config.boardsY}
              onChange={(e) => onChange({ ...config, boardsY: Math.max(1, Math.min(10, +e.target.value || 1)) })}
              className="w-16 px-2 py-1.5 rounded-lg border border-gray-200 text-center text-sm"
            />
            <span className="text-xs text-gray-400">
              = {config.boardsX * PEGS_PER_BOARD}×{config.boardsY * PEGS_PER_BOARD}
            </span>
          </div>
        )}
      </div>

      {/* Grid options */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm text-gray-600">显示网格线</label>
          <button
            onClick={() => onChange({ ...config, showGridLines: !config.showGridLines })}
            className={`
              w-10 h-6 rounded-full transition-colors cursor-pointer relative
              ${config.showGridLines ? 'bg-pink-400' : 'bg-gray-200'}
            `}
          >
            <div
              className={`
                w-4 h-4 bg-white rounded-full absolute top-1 transition-transform
                ${config.showGridLines ? 'translate-x-5' : 'translate-x-1'}
              `}
            />
          </button>
        </div>

        {config.showGridLines && (
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-600">网格线间隔</label>
            <select
              value={config.gridLineInterval}
              onChange={(e) => onChange({ ...config, gridLineInterval: +e.target.value })}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm bg-white"
            >
              <option value={5}>每 5 格</option>
              <option value={10}>每 10 格</option>
              <option value={29}>每 29 格 (板边)</option>
            </select>
          </div>
        )}

        {(config.boardsX * PEGS_PER_BOARD >= 58 || config.boardsY * PEGS_PER_BOARD >= 58) && (
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-600">启用抖动 (更平滑过渡)</label>
            <button
              onClick={() => onChange({ ...config, enableDithering: !config.enableDithering })}
              className={`
                w-10 h-6 rounded-full transition-colors cursor-pointer relative
                ${config.enableDithering ? 'bg-pink-400' : 'bg-gray-200'}
              `}
            >
              <div
                className={`
                  w-4 h-4 bg-white rounded-full absolute top-1 transition-transform
                  ${config.enableDithering ? 'translate-x-5' : 'translate-x-1'}
                `}
              />
            </button>
          </div>
        )}
      </div>

      {/* Start button */}
      <button
        onClick={onStart}
        disabled={disabled}
        className="
          w-full py-3 rounded-xl font-semibold text-white text-base
          bg-gradient-to-r from-pink-500 to-rose-400
          hover:from-pink-600 hover:to-rose-500
          active:scale-[0.98] transition-all
          disabled:opacity-50 disabled:cursor-not-allowed
          shadow-lg shadow-pink-200 cursor-pointer
        "
      >
        开始转换 ✨
      </button>
    </div>
  );
}

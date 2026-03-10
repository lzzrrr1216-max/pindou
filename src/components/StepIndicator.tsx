const steps = ['上传图片', '设置参数', '预览导出'];

export function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {steps.map((label, i) => {
        const step = i + 1;
        const isActive = step === current;
        const isDone = step < current;
        return (
          <div key={step} className="flex items-center gap-2">
            {i > 0 && (
              <div
                className={`h-0.5 w-8 sm:w-12 ${isDone ? 'bg-pink-400' : 'bg-gray-200'}`}
              />
            )}
            <div className="flex items-center gap-1.5">
              <div
                className={`
                  w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold
                  transition-colors duration-200
                  ${isActive ? 'bg-pink-500 text-white' : isDone ? 'bg-pink-400 text-white' : 'bg-gray-200 text-gray-400'}
                `}
              >
                {isDone ? '✓' : step}
              </div>
              <span
                className={`text-sm hidden sm:inline ${isActive ? 'text-pink-600 font-medium' : isDone ? 'text-pink-400' : 'text-gray-400'}`}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

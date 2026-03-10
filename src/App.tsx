import { useState, useCallback } from 'react';
import { StepIndicator } from './components/StepIndicator';
import { ImageUploader } from './components/ImageUploader';
import { BoardConfig } from './components/BoardConfig';
import { PatternPreview } from './components/PatternPreview';
import { StatsPanel } from './components/StatsPanel';
import { ColorLegend } from './components/ColorLegend';
import { ExportPanel } from './components/ExportPanel';
import { useImageProcessor } from './hooks/useImageProcessor';
import type { BoardConfig as BoardConfigType } from './types';

const defaultConfig: BoardConfigType = {
  boardsX: 1,
  boardsY: 1,
  pegsPerBoard: 29,
  showGridLines: true,
  gridLineInterval: 5,
  enableDithering: false,
};

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [config, setConfig] = useState<BoardConfigType>(defaultConfig);
  const { state, process, reset } = useImageProcessor();

  const currentStep = state.status === 'done' ? 3 : selectedFile ? 2 : 1;

  const handleStart = useCallback(() => {
    if (selectedFile) {
      process(selectedFile, config);
    }
  }, [selectedFile, config, process]);

  const handleClear = useCallback(() => {
    setSelectedFile(null);
    reset();
  }, [reset]);

  return (
    <div className="min-h-screen pb-10">
      {/* Header */}
      <header className="text-center py-6">
        <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
          拼豆图纸生成器
        </h1>
        <p className="text-sm text-gray-400 mt-1">MARD色号自动匹配 · 一键生成高清图纸</p>
      </header>

      <StepIndicator current={currentStep} />

      <main className="max-w-5xl mx-auto px-4 space-y-6">
        {/* Step 1: Upload */}
        {currentStep >= 1 && state.status !== 'done' && (
          <section>
            <ImageUploader
              onImageSelected={setSelectedFile}
              currentFile={selectedFile}
              onClear={handleClear}
            />
          </section>
        )}

        {/* Step 2: Config */}
        {currentStep >= 2 && state.status !== 'done' && (
          <section style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
            <BoardConfig
              config={config}
              onChange={setConfig}
              onStart={handleStart}
              disabled={!selectedFile || state.status === 'processing'}
            />
          </section>
        )}

        {/* Processing indicator */}
        {state.status === 'processing' && (
          <div className="text-center py-10">
            <div className="inline-block w-10 h-10 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
            <p className="text-sm text-gray-500 mt-3">
              正在生成图纸... {Math.round(state.progress)}%
            </p>
          </div>
        )}

        {/* Error */}
        {state.status === 'error' && (
          <div className="text-center py-6">
            <p className="text-red-500">{state.message}</p>
            <button
              onClick={handleClear}
              className="mt-3 text-sm text-pink-500 underline cursor-pointer"
            >
              重新开始
            </button>
          </div>
        )}

        {/* Step 3: Result */}
        {state.status === 'done' && (
          <section className="space-y-5" style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
            {/* Back button */}
            <button
              onClick={handleClear}
              className="text-sm text-pink-500 hover:text-pink-600 cursor-pointer"
            >
              ← 重新制作
            </button>

            <StatsPanel pattern={state.result} config={config} />

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-5">
              <PatternPreview pattern={state.result} config={config} />
              <div className="space-y-4">
                <ColorLegend pattern={state.result} />
                <ExportPanel pattern={state.result} config={config} />
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-300 mt-12">
        拼豆图纸生成器 · MARD配色
      </footer>
    </div>
  );
}

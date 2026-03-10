import { useCallback, useRef, useState } from 'react';

interface Props {
  onImageSelected: (file: File) => void;
  currentFile: File | null;
  onClear: () => void;
}

export function ImageUploader({ onImageSelected, currentFile, onClear }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return;
      onImageSelected(file);
      const url = URL.createObjectURL(file);
      setPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    },
    [onImageSelected],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleClear = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    onClear();
    if (inputRef.current) inputRef.current.value = '';
  }, [preview, onClear]);

  if (currentFile && preview) {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="relative w-full max-w-xs">
          <img
            src={preview}
            alt="预览"
            className="w-full rounded-xl shadow-md object-cover max-h-64"
          />
        </div>
        <p className="text-sm text-gray-500">{currentFile.name}</p>
        <button
          onClick={handleClear}
          className="text-sm text-pink-500 hover:text-pink-600 underline cursor-pointer"
        >
          重新选择
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        w-full max-w-md mx-auto p-10 rounded-2xl border-2 border-dashed
        cursor-pointer transition-all duration-200
        flex flex-col items-center gap-3
        ${dragOver
          ? 'border-pink-400 bg-pink-50 scale-[1.02]'
          : 'border-pink-200 bg-white hover:border-pink-300 hover:bg-pink-50/50'
        }
      `}
    >
      <div className="text-4xl">🖼️</div>
      <p className="text-gray-600 font-medium">点击或拖拽图片到这里</p>
      <p className="text-xs text-gray-400">支持 JPG、PNG、WebP 格式</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
    </div>
  );
}

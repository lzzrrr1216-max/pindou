import { useState, useCallback } from 'react';
import { processImage } from '../engine/imageProcessor';
import type { BoardConfig, ProcessingState } from '../types';

export function useImageProcessor() {
  const [state, setState] = useState<ProcessingState>({ status: 'idle' });

  const process = useCallback(async (file: File, config: BoardConfig) => {
    setState({ status: 'processing', progress: 0 });
    try {
      const result = await processImage(file, config, (progress) => {
        setState({ status: 'processing', progress });
      });
      setState({ status: 'done', result });
    } catch (err) {
      setState({
        status: 'error',
        message: err instanceof Error ? err.message : '处理失败',
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return { state, process, reset };
}

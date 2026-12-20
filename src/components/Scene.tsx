import { useEffect, useRef, useState } from 'react';

import type { SceneController } from '../scene/buildScene';

type SceneStatus = 'booting' | 'ready' | 'error';

export default function Scene({ paused }: { paused: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const pausedRef = useRef(paused);
  const [status, setStatus] = useState<SceneStatus>('booting');

  useEffect(() => {
    let cancelled = false;

    import('../scene/buildScene')
      .then(({ buildScene }) => {
        if (cancelled || !canvasRef.current || !wrapRef.current) return;
        controllerRef.current = buildScene(canvasRef.current, wrapRef.current);
        controllerRef.current.setPaused(pausedRef.current);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <div className="scene-wrap" ref={wrapRef}>
      <canvas
        className="scene"
        ref={canvasRef}
        role="img"
        aria-label="Animated voxel diorama: Adrián in a hoodie at a desk with two monitors, a PC tower, a mini rack of Raspberry Pis and a 3D printer, next to a server rack and a small forest with fir trees, flowers, butterflies and fireflies."
      />
      <div className={`scene-loading${status === 'ready' ? ' hidden' : ''}`} aria-hidden="true">
        {status === 'error' ? '3D not available' : <>booting<span className="blink">_</span></>}
      </div>
    </div>
  );
}

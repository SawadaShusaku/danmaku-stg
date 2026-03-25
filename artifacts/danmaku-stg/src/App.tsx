import { useEffect, useRef } from 'react';
import { GameEngine } from './game/GameEngine';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './game/constants';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    engineRef.current = new GameEngine(canvas);
    return () => {
      engineRef.current?.destroy();
    };
  }, []);

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#000008',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'monospace',
        userSelect: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{
          border: '1px solid #223355',
          boxShadow: '0 0 40px rgba(0, 100, 255, 0.3)',
          imageRendering: 'pixelated',
          cursor: 'none',
          maxHeight: '100vh',
          maxWidth: '100vw',
          objectFit: 'contain',
        }}
      />
    </div>
  );
}

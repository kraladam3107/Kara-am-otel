import React, { useEffect, useRef } from 'react';

interface PsxGrainOverlayProps {
  tone?: 'dark' | 'paper';
  scanlineOpacity?: number;
}

const BAYER4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

export const PsxGrainOverlay: React.FC<PsxGrainOverlayProps> = ({
  tone = 'dark',
  scanlineOpacity = 0.28,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 256;
    const h = 144;
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let frame = 0;
    let timerId: number | null = null;

    const renderNoise = () => {
      frame += 1;
      const vhsRow = frame % 19 === 0 ? (frame * 17) % h : -1;
      for (let y = 0; y < h; y++) {
        const isVhsLine = y === vhsRow;
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const bayer = BAYER4[(x & 3) + ((y & 3) << 2)];
          const n = ((x * 73856093) ^ (y * 19349663) ^ (frame * 83492791)) >>> 0;
          const rnd = (n & 255) / 255;

          if (isVhsLine && rnd > 0.48) {
            data[idx] = tone === 'paper' ? 148 : 132;
            data[idx + 1] = tone === 'paper' ? 136 : 124;
            data[idx + 2] = tone === 'paper' ? 118 : 114;
            data[idx + 3] = 16;
          } else if (rnd * 16 > bayer + 12.1) {
            const lum = (tone === 'paper' ? 98 : 82) + ((n >> 9) & 31);
            data[idx] = lum;
            data[idx + 1] = lum - (tone === 'paper' ? 8 : 5);
            data[idx + 2] = lum - (tone === 'paper' ? 18 : 11);
            data[idx + 3] = tone === 'paper' ? 15 : 13;
          } else {
            data[idx] = 0;
            data[idx + 1] = 0;
            data[idx + 2] = 0;
            data[idx + 3] = 0;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    renderNoise();
    if (!reducedMotion) {
      timerId = window.setInterval(renderNoise, 130);
    }

    return () => {
      if (timerId !== null) window.clearInterval(timerId);
    };
  }, [tone]);

  return (
    <>
      <canvas
        ref={canvasRef}
        width={256}
        height={144}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
        style={{ imageRendering: 'pixelated' }}
      />
      <div
        aria-hidden="true"
        className="psx-scanlines pointer-events-none absolute inset-0"
        style={{ opacity: scanlineOpacity }}
      />
    </>
  );
};

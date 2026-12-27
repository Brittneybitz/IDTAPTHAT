import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface ConfettiHandle {
  burst: (clientX?: number, clientY?: number, count?: number) => void;
  shower: () => void;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'ribbon' | 'sparkle' | 'heart' | 'dot';
  life: number;
  maxLife: number;
}

interface RingWave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

const COLORS = [
  '#ff2e88',
  '#ff7ab8',
  '#ffd166',
  '#f472b6',
  '#c084fc',
  '#ff6b6b',
  '#fff5fa',
  '#ffb703',
];

function drawSparkle(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const outer = (i * Math.PI) / 2;
    const inner = outer + Math.PI / 4;
    if (i === 0) ctx.moveTo(Math.cos(outer) * s, Math.sin(outer) * s);
    else ctx.lineTo(Math.cos(outer) * s, Math.sin(outer) * s);
    ctx.lineTo(Math.cos(inner) * (s * 0.28), Math.sin(inner) * (s * 0.28));
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  const k = s * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, k * 0.85);
  ctx.bezierCurveTo(-k * 1.4, -k * 0.05, -k * 1.2, -k * 1.25, 0, -k * 0.42);
  ctx.bezierCurveTo(k * 1.2, -k * 1.25, k * 1.4, -k * 0.05, 0, k * 0.85);
  ctx.closePath();
  ctx.fill();
}

export const ConfettiCanvas = forwardRef<ConfettiHandle>(function ConfettiCanvas(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<ConfettiPiece[]>([]);
  const wavesRef = useRef<RingWave[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });

  const spawnBurst = (cx: number, cy: number, count = 65) => {
    const shapes: ConfettiPiece['shape'][] = ['ribbon', 'ribbon', 'sparkle', 'heart', 'dot'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.2 + Math.random() * 10.5;
      piecesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.6 - Math.random() * 3.2,
        size: 6 + Math.random() * 9,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        life: 0,
        maxLife: 1100 + Math.random() * 950,
      });
    }

    wavesRef.current.push({
      x: cx,
      y: cy,
      r: 16,
      maxR: 260,
      alpha: 0.85,
      color: '#ffd166',
    });
    wavesRef.current.push({
      x: cx,
      y: cy,
      r: 8,
      maxR: 185,
      alpha: 0.78,
      color: '#ff4f9a',
    });

    if (piecesRef.current.length > 340) {
      piecesRef.current.splice(0, piecesRef.current.length - 340);
    }
  };

  useImperativeHandle(ref, () => ({
    burst(clientX?: number, clientY?: number, count = 65) {
      const cx = clientX ?? sizeRef.current.w * 0.5;
      const cy = clientY ?? sizeRef.current.h * 0.42;
      spawnBurst(cx, cy, count);
    },
    shower() {
      const { w, h } = sizeRef.current;
      spawnBurst(w * 0.26, h * 0.34, 48);
      spawnBurst(w * 0.74, h * 0.34, 48);
      spawnBurst(w * 0.5, h * 0.44, 64);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(34, now - last);
      last = now;
      const step = dt / 16.666;
      const { w, h } = sizeRef.current;

      ctx.clearRect(0, 0, w, h);

      // Shockwave rings
      for (let i = wavesRef.current.length - 1; i >= 0; i--) {
        const wave = wavesRef.current[i];
        wave.r += (wave.maxR - wave.r) * 0.1 * step + 2 * step;
        wave.alpha -= 0.028 * step;
        if (wave.alpha <= 0) {
          wavesRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2);
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 3.5 * wave.alpha;
        ctx.globalAlpha = wave.alpha;
        ctx.stroke();
        ctx.restore();
      }

      // Confetti & sparkle pieces
      for (let i = piecesRef.current.length - 1; i >= 0; i--) {
        const p = piecesRef.current[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y > h + 40) {
          piecesRef.current.splice(i, 1);
          continue;
        }
        const prog = p.life / p.maxLife;
        p.vx *= Math.pow(0.975, step);
        p.vy = p.vy * Math.pow(0.985, step) + 0.22 * step;
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.rotation += p.vRot * step;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(prog, 1.8));
        ctx.fillStyle = p.color;

        if (p.shape === 'ribbon') {
          const rw = p.size * 1.3;
          const rh = Math.max(2.5, p.size * 0.48 * Math.abs(Math.cos(p.rotation * 2)));
          ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
        } else if (p.shape === 'sparkle') {
          drawSparkle(ctx, p.size * 0.9);
        } else if (p.shape === 'heart') {
          drawHeart(ctx, p.size * 0.9);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 h-full w-full pointer-events-none z-50"
      aria-hidden="true"
    />
  );
});

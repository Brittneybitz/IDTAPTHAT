import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, History } from 'lucide-react';
import { SLICE_PALETTES } from '../lib/data';
import { audioEngine } from '../lib/audio';

interface WheelViewProps {
  items: string[];
  onWin: (winner: string, clientX: number, clientY: number) => void;
  lastWinner: string | null;
  history: string[];
}

export function WheelView({ items, onWin, lastWinner, history }: WheelViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerTick, setPointerTick] = useState(false);
  const [winnerPopKey, setWinnerPopKey] = useState(0);

  const angleRef = useRef(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const spinningRef = useRef(false);
  const winSliceRef = useRef<number | null>(null);
  const winFlashRef = useRef(0);
  const bulbPhaseRef = useRef(0);
  const lastSliceRef = useRef(-1);
  const tickTimerRef = useRef<number | null>(null);

  const drawWheel = useCallback((now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const list = itemsRef.current.length > 0 ? itemsRef.current : ['Add an item'];
    const count = list.length;
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size * 0.485;
    const wheelR = size * 0.428;
    const arc = (Math.PI * 2) / count;

    ctx.clearRect(0, 0, size, size);

    // Outer metallic rose-gold bezel
    const rimGrad = ctx.createLinearGradient(0, 0, size, size);
    rimGrad.addColorStop(0, '#ffd166');
    rimGrad.addColorStop(0.32, '#ff7ab8');
    rimGrad.addColorStop(0.65, '#9b22d8');
    rimGrad.addColorStop(1, '#ffd166');
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Inner dark velvet track for bulbs
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 9, 0, Math.PI * 2);
    ctx.fillStyle = '#24072b';
    ctx.fill();

    // Subtle inner gold pinstripe
    ctx.beginPath();
    ctx.arc(cx, cy, wheelR + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw wheel slices
    const rot = angleRef.current;
    for (let i = 0; i < count; i++) {
      const startAngle = rot + i * arc;
      const endAngle = startAngle + arc;
      const [c1, c2] = SLICE_PALETTES[i % SLICE_PALETTES.length];
      const isWinner = winSliceRef.current === i && winFlashRef.current > 0;

      const sliceGrad = ctx.createRadialGradient(
        cx,
        cy,
        wheelR * 0.14,
        cx,
        cy,
        wheelR
      );
      if (isWinner) {
        const glowPulse = 0.55 + 0.45 * Math.sin(now * 0.025);
        sliceGrad.addColorStop(0, '#fff5fa');
        sliceGrad.addColorStop(0.35, `rgba(255, 209, 102, ${0.7 + glowPulse * 0.3})`);
        sliceGrad.addColorStop(1, c1);
      } else {
        sliceGrad.addColorStop(0, c2);
        sliceGrad.addColorStop(0.65, c1);
        sliceGrad.addColorStop(1, c2);
      }

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, wheelR, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = sliceGrad;
      ctx.fill();

      // Gold slice divider
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.45)';
      ctx.stroke();

      // Label text radially aligned
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + arc / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const maxLen = wheelR * 0.65;
      const baseFont = count <= 10 ? 27 : count <= 15 ? 23 : count <= 20 ? 19 : 16;
      ctx.font = `700 ${baseFont}px "Bricolage Grotesque", system-ui, sans-serif`;
      const label = list[i].length > 18 ? `${list[i].slice(0, 17)}…` : list[i];

      ctx.shadowColor = 'rgba(12, 2, 16, 0.8)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = isWinner ? '#21041c' : '#fff5fa';
      ctx.fillText(label, wheelR - 24, 0, maxLen);
      ctx.restore();
    }

    // Subtle sheen overlay across the top half of the wheel
    const sheen = ctx.createRadialGradient(
      cx - wheelR * 0.25,
      cy - wheelR * 0.35,
      wheelR * 0.05,
      cx,
      cy,
      wheelR
    );
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.beginPath();
    ctx.arc(cx, cy, wheelR, 0, Math.PI * 2);
    ctx.fillStyle = sheen;
    ctx.fill();

    // Slice boundary gold pegs
    for (let i = 0; i < count; i++) {
      const a = rot + i * arc;
      const px = cx + Math.cos(a) * (wheelR - 2);
      const py = cy + Math.sin(a) * (wheelR - 2);
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fff3b0';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#6f2c00';
      ctx.stroke();
    }

    // Animated marquee bulbs around outer track
    const bulbCount = 24;
    const bulbTrackR = outerR - 24;
    for (let i = 0; i < bulbCount; i++) {
      const a = (Math.PI * 2 * i) / bulbCount;
      const bx = cx + Math.cos(a) * bulbTrackR;
      const by = cy + Math.sin(a) * bulbTrackR;
      const lit =
        winFlashRef.current > 0
          ? (i + Math.floor(now / 80)) % 2 === 0
          : (i + Math.floor(bulbPhaseRef.current)) % 3 === 0;

      if (lit) {
        const halo = ctx.createRadialGradient(bx, by, 1, bx, by, 15);
        halo.addColorStop(0, i % 2 === 0 ? 'rgba(255, 225, 130, 0.95)' : 'rgba(255, 100, 180, 0.95)');
        halo.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.beginPath();
        ctx.arc(bx, by, 15, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = lit
        ? i % 2 === 0
          ? '#fff6cc'
          : '#ffb3d9'
        : 'rgba(255, 209, 102, 0.28)';
      ctx.fill();
    }

    // Inner hub collar ring
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.125, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(24, 5, 30, 0.85)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffd166';
    ctx.stroke();
  }, []);

  // Continuous ambient animation loop for marquee bulbs & win highlight
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      bulbPhaseRef.current += (dt / 1000) * (spinningRef.current ? 14 : 3.2);
      if (winFlashRef.current > 0) {
        winFlashRef.current = Math.max(0, winFlashRef.current - dt);
      }
      drawWheel(now);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [drawWheel]);

  // Compute slice index currently under top pointer (-Math.PI / 2)
  const getSliceIndexAtPointer = (angle: number, count: number) => {
    const arc = (Math.PI * 2) / count;
    const pointerAngle = -Math.PI / 2;
    let norm = (pointerAngle - angle) % (Math.PI * 2);
    if (norm < 0) norm += Math.PI * 2;
    return Math.floor(norm / arc) % count;
  };

  const triggerSpin = () => {
    if (spinningRef.current || items.length < 1) return;
    spinningRef.current = true;
    setIsSpinning(true);
    winSliceRef.current = null;
    winFlashRef.current = 0;
    lastSliceRef.current = getSliceIndexAtPointer(angleRef.current, items.length);

    const startAngle = angleRef.current;
    const extraSpins = 6 + Math.floor(Math.random() * 4);
    const randomOffset = Math.random() * Math.PI * 2;
    const targetDelta = extraSpins * Math.PI * 2 + randomOffset;
    const duration = 4200 + Math.random() * 900;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth quintic ease-out for thrilling slow-down suspense
      const eased = 1 - Math.pow(1 - t, 4.4);
      angleRef.current = startAngle + targetDelta * eased;

      const idx = getSliceIndexAtPointer(angleRef.current, itemsRef.current.length);
      if (idx !== lastSliceRef.current) {
        lastSliceRef.current = idx;
        const speedFactor = 0.85 + (1 - t) * 0.45;
        audioEngine.playTick(speedFactor);
        setPointerTick(true);
        if (tickTimerRef.current) window.clearTimeout(tickTimerRef.current);
        tickTimerRef.current = window.setTimeout(() => setPointerTick(false), 68);
      }

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        spinningRef.current = false;
        setIsSpinning(false);
        const finalIdx = getSliceIndexAtPointer(angleRef.current, itemsRef.current.length);
        const winner = itemsRef.current[finalIdx] || 'Spin Again';
        winSliceRef.current = finalIdx;
        winFlashRef.current = 2600;
        setWinnerPopKey((k) => k + 1);

        const rect = stageRef.current?.getBoundingClientRect();
        const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
        const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
        onWin(winner, cx, cy);
      }
    };

    requestAnimationFrame(step);
  };

  return (
    <div className="glass-panel rounded-3xl p-5 sm:p-7 shadow-[0_18px_48px_-16px_rgba(0,0,0,0.65)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        {/* Wheel Stage */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div
            ref={stageRef}
            className="relative w-full max-w-[390px] aspect-square flex items-center justify-center select-none"
          >
            {/* Dynamic luminous wheel halo */}
            <div
              className={`pointer-events-none absolute -inset-3 rounded-full blur-2xl transition-opacity duration-500 ${
                isSpinning ? 'opacity-90 animate-fever-pulse' : 'opacity-60'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(255,46,136,0.5) 0%, rgba(255,209,102,0.22) 52%, transparent 72%)',
              }}
              aria-hidden="true"
            />

            {/* Jeweled SVG Pointer */}
            <svg
              viewBox="0 0 42 52"
              aria-hidden="true"
              className={`pointer-events-none absolute -top-3.5 left-1/2 z-20 h-12 w-10 origin-[50%_12px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] transition-transform duration-75 ${
                pointerTick ? '-translate-x-1/2 -rotate-[22deg]' : '-translate-x-1/2 rotate-0'
              }`}
            >
              <defs>
                <linearGradient id="pointerGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff7c2" />
                  <stop offset="48%" stopColor="#ffd166" />
                  <stop offset="100%" stopColor="#c47400" />
                </linearGradient>
              </defs>
              <path
                d="M21 50 L4 13 A17 17 0 1 1 38 13 Z"
                fill="url(#pointerGold)"
                stroke="#4d0320"
                strokeWidth="2.4"
              />
              <circle cx="21" cy="16" r="7" fill="#ff2e88" stroke="#fff3b0" strokeWidth="2" />
            </svg>

            {/* High-DPI Canvas */}
            <canvas
              ref={canvasRef}
              width={780}
              height={780}
              onClick={triggerSpin}
              className="relative z-10 h-full w-full rounded-full cursor-pointer shadow-[0_18px_46px_rgba(0,0,0,0.65),0_0_32px_rgba(255,79,154,0.38)]"
            />

            {/* Center Pulsing SPIN Hub */}
            <button
              type="button"
              onClick={triggerSpin}
              disabled={isSpinning}
              className={`absolute z-20 flex h-[84px] w-[84px] sm:h-[92px] sm:w-[92px] items-center justify-center rounded-full border-[3px] font-display text-sm sm:text-base font-extrabold tracking-widest text-white cursor-pointer transition-transform duration-150 active:scale-90 disabled:cursor-wait disabled:opacity-85 ${
                isSpinning ? '' : 'animate-orb-breathe'
              }`}
              style={{
                borderColor: '#ffd166',
                background:
                  'radial-gradient(circle at 30% 28%, #ff82b8 0%, #c9184a 58%, #590422 100%)',
                boxShadow:
                  '0 0 0 5px rgba(255,209,102,0.24), 0 10px 26px rgba(0,0,0,0.65), inset 0 2px 8px rgba(255,255,255,0.45)',
              }}
            >
              {isSpinning ? '•••' : 'SPIN'}
            </button>
          </div>
        </div>

        {/* Right Result & Action Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            key={winnerPopKey}
            className={`relative overflow-hidden rounded-3xl border p-6 text-center ${
              winnerPopKey > 0 ? 'animate-milestone-in' : ''
            }`}
            style={{
              background:
                'linear-gradient(155deg, rgba(255,79,154,0.18), rgba(26,8,34,0.88) 70%)',
              borderColor: lastWinner ? 'rgba(255,209,102,0.52)' : 'rgba(255,110,165,0.28)',
              boxShadow: lastWinner
                ? '0 14px 38px -12px rgba(255,209,102,0.35), inset 0 1px 0 rgba(255,255,255,0.2)'
                : 'inset 0 1px 0 rgba(255,255,255,0.12)',
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: '#ffd166' }}
            >
              Tonight&apos;s winner
            </p>
            <p className="font-display mt-2 text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
              {isSpinning ? 'Spinning...' : lastWinner || 'Tap Spin to decide'}
            </p>
            <p className="mt-2 text-xs" style={{ color: '#cfa9c2' }}>
              {items.length} options loaded on the wheel
            </p>
          </div>

          <button
            type="button"
            onClick={triggerSpin}
            disabled={isSpinning}
            className="h-14 w-full rounded-2xl font-display text-lg font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-75 disabled:cursor-wait"
            style={{
              background: 'linear-gradient(135deg, #ff2e88 0%, #c9184a 48%, #ffb703 100%)',
              boxShadow: '0 10px 30px -8px rgba(255,46,136,0.65)',
            }}
          >
            <Sparkles className="h-5 w-5" />
            {isSpinning ? 'Round and round...' : 'Spin the Wheel'}
          </button>

          {/* Recent Spins List */}
          <div className="pt-2 border-t" style={{ borderColor: 'rgba(255,110,165,0.2)' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90">
                <History className="h-3.5 w-3.5 text-[#ffd166]" />
                Recent winners
              </span>
              <span className="font-mono-tabular text-xs" style={{ color: '#cfa9c2' }}>
                {history.length}/5
              </span>
            </div>
            {history.length === 0 ? (
              <p className="text-xs py-2" style={{ color: '#cfa9c2' }}>
                Your latest landed spins appear right here.
              </p>
            ) : (
              <div className="flex flex-col divide-y" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                {history.map((entry, idx) => (
                  <div
                    key={`${entry}-${idx}`}
                    className="flex items-center justify-between py-1.5 text-sm"
                    style={{ borderColor: 'rgba(255,255,255,0.08)' }}
                  >
                    <span className="font-medium text-white/95 truncate">{entry}</span>
                    <span
                      className="font-mono-tabular text-xs shrink-0 pl-2"
                      style={{ color: idx === 0 ? '#ffd166' : '#cfa9c2' }}
                    >
                      {idx === 0 ? 'Latest' : `#${idx + 1}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

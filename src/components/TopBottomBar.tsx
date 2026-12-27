import { ArrowLeftRight, Shuffle } from 'lucide-react';

interface TopBottomBarProps {
  topName: string;
  bottomName: string;
  popKey: number;
  onSwap: () => void;
  onRandomize: () => void;
}

export function TopBottomBar({
  topName,
  bottomName,
  popKey,
  onSwap,
  onRandomize,
}: TopBottomBarProps) {
  return (
    <section
      aria-label="Who is on top and bottom"
      className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.55)]"
    >
      <div className="grid grid-cols-2 gap-3 flex-1">
        <div
          key={`top-${popKey}`}
          className={`relative overflow-hidden rounded-2xl border px-4 py-3 text-center transition-all ${
            popKey > 0 ? 'animate-tap-pop' : ''
          }`}
          style={{
            background: 'linear-gradient(145deg, rgba(255,79,154,0.2), rgba(34,12,42,0.82))',
            borderColor: 'rgba(255,209,102,0.34)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
          }}
        >
          <span
            className="block text-[11px] font-semibold tracking-[0.12em] uppercase"
            style={{ color: '#ffd166' }}
          >
            Top
          </span>
          <span className="font-display mt-0.5 block text-lg sm:text-xl font-bold text-white tracking-tight">
            {topName}
          </span>
        </div>

        <div
          key={`bot-${popKey}`}
          className={`relative overflow-hidden rounded-2xl border px-4 py-3 text-center transition-all ${
            popKey > 0 ? 'animate-tap-pop' : ''
          }`}
          style={{
            background: 'linear-gradient(145deg, rgba(155,34,216,0.22), rgba(34,12,42,0.82))',
            borderColor: 'rgba(255,122,184,0.3)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14)',
          }}
        >
          <span
            className="block text-[11px] font-semibold tracking-[0.12em] uppercase"
            style={{ color: '#ff7ab8' }}
          >
            Bottom
          </span>
          <span className="font-display mt-0.5 block text-lg sm:text-xl font-bold text-white tracking-tight">
            {bottomName}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 sm:pl-2">
        <button
          type="button"
          onClick={onSwap}
          className="flex-1 sm:flex-none inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-xs sm:text-sm font-semibold text-white cursor-pointer transition-all duration-150 hover:bg-white/10 active:scale-95 whitespace-nowrap"
          style={{
            background: 'rgba(255, 79, 154, 0.16)',
            borderColor: 'rgba(255, 110, 165, 0.34)',
          }}
        >
          <ArrowLeftRight className="h-4 w-4 text-[#ffd166]" />
          Swap
        </button>

        <button
          type="button"
          onClick={onRandomize}
          className="flex-1 sm:flex-none inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-xs sm:text-sm font-semibold text-white cursor-pointer transition-all duration-150 hover:bg-white/10 active:scale-95 whitespace-nowrap"
          style={{
            background: 'rgba(255, 209, 102, 0.14)',
            borderColor: 'rgba(255, 209, 102, 0.34)',
          }}
        >
          <Shuffle className="h-4 w-4 text-[#ff7ab8]" />
          Random
        </button>
      </div>
    </section>
  );
}

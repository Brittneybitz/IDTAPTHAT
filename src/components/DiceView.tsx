import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Dices, Ban, Shirt, Flame, Sparkles } from 'lucide-react';
import {
  ATTIRE,
  NAMES,
  PANTIES,
  VIBES,
  pickRandom,
  type AttireOption,
  type DiceState,
} from '../lib/data';
import { audioEngine } from '../lib/audio';

interface DiceViewProps {
  dice: DiceState;
  onUpdateDice: (next: DiceState) => void;
  onBurst: (x?: number, y?: number, count?: number) => void;
}

type DieKey = 'who' | 'vibe' | 'panties' | 'attire';

function AttireIcon({ option }: { option: AttireOption }) {
  if (option.key === 'clothed') {
    return <Shirt className="h-6 w-6 text-[#ff7ab8]" />;
  }
  if (option.key === 'half') {
    return <Flame className="h-6 w-6 text-[#ffd166]" />;
  }
  return <Sparkles className="h-6 w-6 text-[#fff3b0]" />;
}

export function DiceView({ dice, onUpdateDice, onBurst }: DiceViewProps) {
  const [rolling, setRolling] = useState<Record<DieKey, boolean>>({
    who: false,
    vibe: false,
    panties: false,
    attire: false,
  });
  const [isRollingAll, setIsRollingAll] = useState(false);
  const diceRef = useRef(dice);
  diceRef.current = dice;

  const animateDie = (key: DieKey, duration: number, onDone?: () => void) => {
    setRolling((prev) => ({ ...prev, [key]: true }));
    const ticks = 5;
    const stepMs = duration / ticks;

    for (let i = 1; i <= ticks; i++) {
      window.setTimeout(() => {
        const current = { ...diceRef.current };
        if (key === 'who') current.who = pickRandom(NAMES);
        if (key === 'vibe') current.vibe = pickRandom(VIBES);
        if (key === 'panties') current.panties = pickRandom(PANTIES);
        if (key === 'attire') current.attire = pickRandom(ATTIRE);
        diceRef.current = current;
        onUpdateDice(current);

        if (i === ticks) {
          setRolling((prev) => ({ ...prev, [key]: false }));
          audioEngine.playPop(520);
          onDone?.();
        }
      }, i * stepMs);
    }
  };

  const rollSingle = (key: DieKey, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (rolling[key] || isRollingAll) return;
    audioEngine.playDiceRattle();
    const x = e.clientX;
    const y = e.clientY;
    animateDie(key, 440, () => {
      onBurst(x, y, 28);
    });
  };

  const rollAll = () => {
    if (isRollingAll) return;
    setIsRollingAll(true);
    audioEngine.playDiceRattle();

    const order: DieKey[] = ['who', 'vibe', 'panties', 'attire'];
    let doneCount = 0;

    order.forEach((key, idx) => {
      window.setTimeout(() => {
        animateDie(key, 420 + idx * 80, () => {
          audioEngine.playComboLock(idx);
          doneCount++;
          if (doneCount === order.length) {
            setIsRollingAll(false);
            audioEngine.playWinChord();
            onBurst(undefined, undefined, 78);
          }
        });
      }, idx * 100);
    });
  };

  return (
    <div className="glass-panel rounded-3xl p-5 sm:p-7 shadow-[0_18px_48px_-16px_rgba(0,0,0,0.65)]">
      <div className="flex items-baseline justify-between mb-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Play Dice</h2>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: '#cfa9c2' }}>
            Tap any single die to re-roll, or tumble all four at once
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-6">
        {/* WHO */}
        <button
          type="button"
          onPointerDown={(e) => rollSingle('who', e)}
          className={`group relative overflow-hidden rounded-2xl border p-5 text-center flex flex-col items-center justify-between min-h-[160px] cursor-pointer transition-all duration-150 hover:scale-[1.03] hover:border-[#ffd166]/60 active:scale-95 ${
            rolling.who ? 'animate-dice-tumble border-[#ffd166]' : ''
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(255,79,154,0.26) 0%, rgba(36,11,44,0.88) 100%)',
            borderColor: rolling.who ? '#ffd166' : 'rgba(255,110,165,0.34)',
            boxShadow: rolling.who
              ? '0 0 28px rgba(255,209,102,0.45)'
              : '0 10px 26px -12px rgba(0,0,0,0.6)',
          }}
        >
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: '#ffd166' }}
          >
            Who
          </span>
          <span className="font-display text-2xl font-extrabold text-white tracking-tight my-3">
            {dice.who}
          </span>
          <span className="text-[11px]" style={{ color: '#cfa9c2' }}>
            Tap to re-roll
          </span>
        </button>

        {/* VIBE */}
        <button
          type="button"
          onPointerDown={(e) => rollSingle('vibe', e)}
          className={`group relative overflow-hidden rounded-2xl border p-5 text-center flex flex-col items-center justify-between min-h-[160px] cursor-pointer transition-all duration-150 hover:scale-[1.03] hover:border-[#ffd166]/60 active:scale-95 ${
            rolling.vibe ? 'animate-dice-tumble border-[#ffd166]' : ''
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(155,34,216,0.28) 0%, rgba(36,11,44,0.88) 100%)',
            borderColor: rolling.vibe ? '#ffd166' : 'rgba(192,132,252,0.34)',
            boxShadow: rolling.vibe
              ? '0 0 28px rgba(255,209,102,0.45)'
              : '0 10px 26px -12px rgba(0,0,0,0.6)',
          }}
        >
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: '#f472b6' }}
          >
            Vibe
          </span>
          <span className="font-display text-xl font-extrabold text-white leading-tight my-3">
            {dice.vibe}
          </span>
          <span className="text-[11px]" style={{ color: '#cfa9c2' }}>
            Tap to re-roll
          </span>
        </button>

        {/* PANTIES */}
        <button
          type="button"
          onPointerDown={(e) => rollSingle('panties', e)}
          className={`group relative overflow-hidden rounded-2xl border p-5 text-center flex flex-col items-center justify-between min-h-[160px] cursor-pointer transition-all duration-150 hover:scale-[1.03] hover:border-[#ffd166]/60 active:scale-95 ${
            rolling.panties ? 'animate-dice-tumble border-[#ffd166]' : ''
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(230,57,70,0.26) 0%, rgba(36,11,44,0.88) 100%)',
            borderColor: rolling.panties ? '#ffd166' : 'rgba(255,110,165,0.34)',
            boxShadow: rolling.panties
              ? '0 0 28px rgba(255,209,102,0.45)'
              : '0 10px 26px -12px rgba(0,0,0,0.6)',
          }}
        >
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: '#ffd166' }}
          >
            Panties
          </span>
          <div className="flex flex-col items-center gap-2 my-2">
            {dice.panties.none ? (
              <Ban className="h-7 w-7 text-[#ff6b6b]" />
            ) : (
              <span
                className="h-7 w-7 rounded-full border-2 border-white/85 shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
                style={{ backgroundColor: dice.panties.color ?? '#ff5ea8' }}
              />
            )}
            <span className="font-display text-xl font-extrabold text-white">
              {dice.panties.label}
            </span>
          </div>
          <span className="text-[11px]" style={{ color: '#cfa9c2' }}>
            Tap to re-roll
          </span>
        </button>

        {/* ATTIRE */}
        <button
          type="button"
          onPointerDown={(e) => rollSingle('attire', e)}
          className={`group relative overflow-hidden rounded-2xl border p-5 text-center flex flex-col items-center justify-between min-h-[160px] cursor-pointer transition-all duration-150 hover:scale-[1.03] hover:border-[#ffd166]/60 active:scale-95 ${
            rolling.attire ? 'animate-dice-tumble border-[#ffd166]' : ''
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(245,158,11,0.24) 0%, rgba(36,11,44,0.88) 100%)',
            borderColor: rolling.attire ? '#ffd166' : 'rgba(255,209,102,0.34)',
            boxShadow: rolling.attire
              ? '0 0 28px rgba(255,209,102,0.45)'
              : '0 10px 26px -12px rgba(0,0,0,0.6)',
          }}
        >
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: '#ffd166' }}
          >
            Attire
          </span>
          <div className="flex flex-col items-center gap-2 my-2">
            <AttireIcon option={dice.attire} />
            <span className="font-display text-xl font-extrabold text-white leading-tight">
              {dice.attire.label}
            </span>
          </div>
          <span className="text-[11px]" style={{ color: '#cfa9c2' }}>
            Tap to re-roll
          </span>
        </button>
      </div>

      <button
        type="button"
        onClick={rollAll}
        disabled={isRollingAll}
        className="h-14 w-full rounded-2xl font-display text-lg font-bold text-white flex items-center justify-center gap-2.5 cursor-pointer transition-all duration-150 hover:scale-[1.015] active:scale-[0.98] disabled:opacity-75"
        style={{
          background: 'linear-gradient(135deg, #ff2e88 0%, #9b22d8 52%, #ffb703 100%)',
          boxShadow: '0 10px 30px -8px rgba(255,46,136,0.6)',
        }}
      >
        <Dices className="h-5 w-5" />
        {isRollingAll ? 'Rolling...' : 'Roll All Dice'}
      </button>
    </div>
  );
}

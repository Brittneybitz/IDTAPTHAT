import { useState } from 'react';
import { Flame, Ban, CheckCircle2 } from 'lucide-react';
import {
  ATTIRE,
  NAMES,
  PANTIES,
  VIBES,
  pickRandom,
  type ComboState,
} from '../lib/data';
import { audioEngine } from '../lib/audio';

interface ComboViewProps {
  items: string[];
  topName: string;
  bottomName: string;
  combo: ComboState | null;
  onComboRolled: (next: ComboState, topIdx: number) => void;
  onShower: () => void;
}

export function ComboView({
  items,
  topName,
  bottomName,
  combo,
  onComboRolled,
  onShower,
}: ComboViewProps) {
  const [isRolling, setIsRolling] = useState(false);
  const [lockedStep, setLockedStep] = useState(5);
  const [draft, setDraft] = useState<ComboState | null>(combo);

  const handleRollCombo = () => {
    if (isRolling) return;
    setIsRolling(true);
    setLockedStep(0);
    audioEngine.playDiceRattle();

    const pool = items.length > 0 ? items : ['Missionary'];
    const nextTopIdx = Math.random() < 0.5 ? 0 : 1;
    const finalCombo: ComboState = {
      wheelItem: pickRandom(pool),
      topName: NAMES[nextTopIdx],
      bottomName: NAMES[1 - nextTopIdx],
      who: pickRandom(NAMES),
      vibe: pickRandom(VIBES),
      panties: pickRandom(PANTIES),
      attire: pickRandom(ATTIRE),
    };

    const flickerTimer = window.setInterval(() => {
      const fTop = Math.random() < 0.5 ? 0 : 1;
      setDraft({
        wheelItem: pickRandom(pool),
        topName: NAMES[fTop],
        bottomName: NAMES[1 - fTop],
        who: pickRandom(NAMES),
        vibe: pickRandom(VIBES),
        panties: pickRandom(PANTIES),
        attire: pickRandom(ATTIRE),
      });
    }, 85);

    [1, 2, 3, 4, 5].forEach((step) => {
      window.setTimeout(() => {
        setLockedStep(step);
        audioEngine.playComboLock(step - 1);
        if (step === 5) {
          window.clearInterval(flickerTimer);
          setDraft(finalCombo);
          onComboRolled(finalCombo, nextTopIdx);
          setIsRolling(false);
          audioEngine.playWinChord();
          onShower();
        }
      }, step * 260);
    });
  };

  const display = draft ?? combo;

  const rows: {
    step: number;
    label: string;
    value: React.ReactNode;
  }[] = [
    {
      step: 1,
      label: 'Wheel position',
      value: display ? display.wheelItem : '—',
    },
    {
      step: 2,
      label: 'Top / Bottom',
      value: display ? `${display.topName} / ${display.bottomName}` : `${topName} / ${bottomName}`,
    },
    {
      step: 3,
      label: 'Who & vibe',
      value: display ? `${display.who} · ${display.vibe}` : '—',
    },
    {
      step: 4,
      label: 'Panties',
      value: display ? (
        <span className="inline-flex items-center gap-2">
          {display.panties.none ? (
            <Ban className="h-4 w-4 text-[#ff6b6b]" />
          ) : (
            <span
              className="h-4 w-4 rounded-full border border-white/80 shadow"
              style={{ backgroundColor: display.panties.color ?? '#ff5ea8' }}
            />
          )}
          <span>{display.panties.label}</span>
        </span>
      ) : (
        '—'
      ),
    },
    {
      step: 5,
      label: 'Attire',
      value: display ? display.attire.label : '—',
    },
  ];

  return (
    <div className="glass-panel rounded-3xl p-5 sm:p-7 shadow-[0_18px_48px_-16px_rgba(0,0,0,0.65)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Full Combo</h2>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: '#cfa9c2' }}>
            One tap rolls position, Top/Bottom, vibe, panties, and attire together
          </p>
        </div>

        <button
          type="button"
          onClick={handleRollCombo}
          disabled={isRolling}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl px-6 font-display text-base font-bold text-white cursor-pointer transition-all duration-150 hover:scale-[1.03] active:scale-95 disabled:opacity-75 whitespace-nowrap"
          style={{
            background: 'linear-gradient(135deg, #ff2e88 0%, #c9184a 52%, #ffb703 100%)',
            boxShadow: '0 10px 28px -8px rgba(255,46,136,0.65)',
          }}
        >
          <Flame className="h-5 w-5" />
          {isRolling ? 'Revealing...' : 'Roll Full Combo'}
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {rows.map((row) => {
          const isLocked = !isRolling || lockedStep >= row.step;
          const justLocked = isRolling && lockedStep === row.step;
          return (
            <div
              key={row.label}
              className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 transition-all duration-200 ${
                justLocked ? 'animate-tap-pop' : ''
              }`}
              style={{
                background: isLocked && display
                  ? 'linear-gradient(120deg, rgba(255,79,154,0.18), rgba(34,12,42,0.88))'
                  : 'rgba(255,255,255,0.04)',
                borderColor:
                  isLocked && display && isRolling
                    ? 'rgba(255,209,102,0.58)'
                    : 'rgba(255,122,184,0.24)',
              }}
            >
              <span
                className="text-xs font-semibold uppercase tracking-[0.1em] shrink-0"
                style={{ color: '#ffd166' }}
              >
                {row.label}
              </span>
              <span className="font-display text-base sm:text-lg font-bold text-white inline-flex items-center gap-2 text-right">
                {row.value}
                {isRolling && isLocked && (
                  <CheckCircle2 className="h-4 w-4 text-[#ffd166] shrink-0" />
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

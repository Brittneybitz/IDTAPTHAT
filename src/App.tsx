import { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Dices,
  Flame,
  PencilLine,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BokehBackground } from './components/BokehBackground';
import { ConfettiCanvas, type ConfettiHandle } from './components/ConfettiCanvas';
import { TopBottomBar } from './components/TopBottomBar';
import { WheelView } from './components/WheelView';
import { DiceView } from './components/DiceView';
import { ComboView } from './components/ComboView';
import { EditView } from './components/EditView';
import { audioEngine } from './lib/audio';
import { MOOD_THEMES } from './lib/themes';
import {
  ATTIRE,
  DEFAULT_ITEMS,
  NAMES,
  PANTIES,
  VIBES,
  loadItems,
  saveItems,
  type ComboState,
  type DiceState,
  type TabId,
} from './lib/data';

const TABS: { id: TabId; label: string; icon: typeof Disc3 }[] = [
  { id: 'wheel', label: 'Wheel', icon: Disc3 },
  { id: 'dice', label: 'Dice', icon: Dices },
  { id: 'combo', label: 'Combo', icon: Flame },
  { id: 'edit', label: 'Edit', icon: PencilLine },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('wheel');
  const [muted, setMuted] = useState(false);

  // Core editable wheel items persisted in localStorage
  const [items, setItems] = useState<string[]>(() => loadItems());
  const [lastWinner, setLastWinner] = useState<string | null>(null);
  const [spinHistory, setSpinHistory] = useState<string[]>([]);

  // Shared Top & Bottom state (1 = Brittney on top, 0 = Andrey on top)
  const [topIdx, setTopIdx] = useState<number>(1);
  const [tbPopKey, setTbPopKey] = useState(0);

  // Dice state
  const [dice, setDice] = useState<DiceState>({
    who: NAMES[1],
    vibe: VIBES[0],
    panties: PANTIES[3], // Pink
    attire: ATTIRE[1], // Half Clothed
  });

  // Combo state
  const [combo, setCombo] = useState<ComboState | null>(null);

  // Celebrate flash briefly intensifies the ambient bokeh background
  const [celebrating, setCelebrating] = useState(false);
  const celebrateTimerRef = useRef<number | null>(null);
  const confettiRef = useRef<ConfettiHandle | null>(null);

  useEffect(() => {
    saveItems(items);
  }, [items]);

  const pulseCelebration = () => {
    setCelebrating(true);
    if (celebrateTimerRef.current) window.clearTimeout(celebrateTimerRef.current);
    celebrateTimerRef.current = window.setTimeout(() => setCelebrating(false), 2400);
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      return next;
    });
  };

  const topName = NAMES[topIdx];
  const bottomName = NAMES[1 - topIdx];

  const handleSwapTB = () => {
    setTopIdx((prev) => 1 - prev);
    setTbPopKey((k) => k + 1);
    audioEngine.playSwap();
    confettiRef.current?.burst(window.innerWidth / 2, 220, 22);
  };

  const handleRandomTB = () => {
    const next = Math.random() < 0.5 ? 0 : 1;
    setTopIdx(next);
    setTbPopKey((k) => k + 1);
    audioEngine.playDiceRattle();
    window.setTimeout(() => audioEngine.playPop(560), 220);
    confettiRef.current?.burst(window.innerWidth / 2, 220, 32);
  };

  const handleWheelWin = (winner: string, clientX: number, clientY: number) => {
    setLastWinner(winner);
    setSpinHistory((prev) => [winner, ...prev].slice(0, 5));
    audioEngine.playWinChord();
    confettiRef.current?.burst(clientX, clientY, 95);
    pulseCelebration();
  };

  const handleComboRolled = (next: ComboState, nextTopIdx: number) => {
    setCombo(next);
    setTopIdx(nextTopIdx);
    setTbPopKey((k) => k + 1);
    setLastWinner(next.wheelItem);
    setSpinHistory((prev) => [next.wheelItem, ...prev].slice(0, 5));
    setDice({
      who: next.who,
      vibe: next.vibe,
      panties: next.panties,
      attire: next.attire,
    });
    pulseCelebration();
  };

  const handleAddItem = (newItem: string) => {
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const handleResetItems = () => {
    setItems([...DEFAULT_ITEMS]);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col">
      <BokehBackground theme={MOOD_THEMES.velvet} isFever={celebrating} />
      <ConfettiCanvas ref={confettiRef} />

      <div className="relative z-10 w-full max-w-[960px] mx-auto px-4 sm:px-6 pt-5 pb-12 flex flex-col gap-4 sm:gap-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-shimmer leading-none"
              style={{
                backgroundImage:
                  'linear-gradient(95deg, #ffe5ec 0%, #ff7ab8 38%, #ffd166 72%, #ff4f9a 100%)',
              }}
            >
              idtapthat
            </h1>
            <p className="mt-1 text-xs sm:text-sm truncate" style={{ color: '#cfa9c2' }}>
              Andrey &amp; Brittney · Tap, Spin &amp; Play
            </p>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="glass-panel inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-xs sm:text-sm font-semibold text-white cursor-pointer transition-all duration-150 hover:bg-white/10 active:scale-95 whitespace-nowrap"
          >
            {muted ? (
              <>
                <VolumeX className="h-4 w-4 text-[#cfa9c2]" />
                <span style={{ color: '#cfa9c2' }}>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-[#ffd166]" />
                <span>Sound On</span>
              </>
            )}
          </button>
        </header>

        {/* 4-Tab Segmented Switcher */}
        <nav
          role="tablist"
          aria-label="Game sections"
          className="glass-panel grid grid-cols-4 gap-1.5 rounded-2xl p-1.5"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(id);
                  audioEngine.playPop(460);
                }}
                className="flex h-11 items-center justify-center gap-1.5 sm:gap-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-all duration-200 whitespace-nowrap"
                style={{
                  background: active
                    ? 'linear-gradient(135deg, #d9045a 0%, #ff4f9a 65%, #ff85b3 100%)'
                    : 'transparent',
                  color: active ? '#fff5fa' : '#cfa9c2',
                  boxShadow: active ? '0 6px 20px -6px rgba(255,79,154,0.68)' : 'none',
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Dedicated Top & Bottom Section */}
        <TopBottomBar
          topName={topName}
          bottomName={bottomName}
          popKey={tbPopKey}
          onSwap={handleSwapTB}
          onRandomize={handleRandomTB}
        />

        {/* Active View */}
        <main key={activeTab} className="animate-view-enter">
          {activeTab === 'wheel' && (
            <WheelView
              items={items}
              onWin={handleWheelWin}
              lastWinner={lastWinner}
              history={spinHistory}
            />
          )}

          {activeTab === 'dice' && (
            <DiceView
              dice={dice}
              onUpdateDice={setDice}
              onBurst={(x, y, count) => {
                confettiRef.current?.burst(x, y, count);
                if ((count ?? 0) >= 60) pulseCelebration();
              }}
            />
          )}

          {activeTab === 'combo' && (
            <ComboView
              items={items}
              topName={topName}
              bottomName={bottomName}
              combo={combo}
              onComboRolled={handleComboRolled}
              onShower={() => confettiRef.current?.shower()}
            />
          )}

          {activeTab === 'edit' && (
            <EditView
              items={items}
              onAdd={handleAddItem}
              onRemove={handleRemoveItem}
              onReset={handleResetItems}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

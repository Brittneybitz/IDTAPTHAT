import { useState, type FormEvent } from 'react';
import { Plus, Trash2, RotateCcw } from 'lucide-react';
import { audioEngine } from '../lib/audio';

interface EditViewProps {
  items: string[];
  onAdd: (item: string) => void;
  onRemove: (index: number) => void;
  onReset: () => void;
}

export function EditView({ items, onAdd, onRemove, onReset }: EditViewProps) {
  const [input, setInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (!cleaned) return;
    onAdd(cleaned);
    setInput('');
    audioEngine.playPop(560);
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3600);
      return;
    }
    onReset();
    setConfirmReset(false);
    audioEngine.playSwap();
  };

  return (
    <div className="glass-panel rounded-3xl p-5 sm:p-7 shadow-[0_18px_48px_-16px_rgba(0,0,0,0.65)]">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Edit Wheel List</h2>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: '#cfa9c2' }}>
            Customize your positions and dares · saved automatically on this device
          </p>
        </div>
        <span className="font-mono-tabular text-xs shrink-0" style={{ color: '#ffd166' }}>
          {items.length} items
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2.5 mb-5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a position or dare..."
          maxLength={36}
          className="flex-1 h-12 rounded-2xl border bg-[#120418]/80 px-4 text-sm sm:text-base text-white placeholder-[#cfa9c2]/60 outline-none transition-colors focus:border-[#ff7ab8]"
          style={{ borderColor: 'rgba(255,110,165,0.32)' }}
        />
        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl px-5 text-sm font-bold text-white cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-95 whitespace-nowrap"
          style={{
            background: 'linear-gradient(135deg, #ff2e88, #c9184a)',
            boxShadow: '0 6px 20px -6px rgba(255,46,136,0.6)',
          }}
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[360px] overflow-y-auto pr-1 mb-5">
        {items.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition-colors hover:bg-white/[0.06]"
            style={{
              background: 'rgba(255,255,255,0.045)',
              borderColor: 'rgba(255,255,255,0.1)',
            }}
          >
            <span className="font-medium text-white truncate">{item}</span>
            <button
              type="button"
              onClick={() => {
                onRemove(idx);
                audioEngine.playPop(300);
              }}
              disabled={items.length <= 1}
              aria-label={`Remove ${item}`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[#ffb3c1] cursor-pointer transition-colors hover:bg-[#ff4d6d]/25 disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                background: 'rgba(255,77,109,0.14)',
                borderColor: 'rgba(255,77,109,0.34)',
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleReset}
        className="w-full h-11 rounded-2xl border inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer transition-all hover:bg-white/10 active:scale-[0.99]"
        style={{
          borderColor: confirmReset ? '#ffd166' : 'rgba(255,110,165,0.32)',
          background: confirmReset ? 'rgba(255,209,102,0.16)' : 'rgba(255,255,255,0.04)',
          color: confirmReset ? '#ffd166' : '#fff5fa',
        }}
      >
        <RotateCcw className="h-4 w-4" />
        {confirmReset ? 'Tap again to confirm reset' : 'Reset Default List'}
      </button>
    </div>
  );
}

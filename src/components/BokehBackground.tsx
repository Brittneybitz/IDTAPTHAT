import { type MoodTheme } from '../lib/themes';

interface BokehBackgroundProps {
  theme: MoodTheme;
  isFever: boolean;
}

export function BokehBackground({ theme, isFever }: BokehBackgroundProps) {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 transition-colors duration-700"
      style={{
        background: `radial-gradient(circle at 22% 16%, ${theme.bgGlow} 0%, ${theme.bgPlum} 44%, ${theme.bgDeep} 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Slowly rotating prismatic aura mesh */}
      <div
        className="absolute -inset-[35%] animate-spin-slow transition-opacity duration-700"
        style={{
          opacity: isFever ? 0.28 : 0.14,
          background: `conic-gradient(from 0deg at 50% 50%, ${theme.orbColors[0]} 0deg, transparent 70deg, ${theme.orbColors[1]} 130deg, transparent 200deg, ${theme.orbColors[2]} 260deg, transparent 320deg, ${theme.orbColors[0]} 360deg)`,
          filter: 'blur(90px)',
        }}
      />

      {/* Ambient Bokeh Orbs */}
      <div
        className="orb-a absolute -top-24 -left-20 h-[340px] w-[340px] md:h-[460px] md:w-[460px] rounded-full transition-colors duration-700"
        style={{
          background: theme.orbColors[0],
          filter: 'blur(72px)',
          opacity: isFever ? 0.44 : 0.3,
        }}
      />
      <div
        className="orb-b absolute top-[12%] -right-24 h-[300px] w-[300px] md:h-[420px] md:w-[420px] rounded-full transition-colors duration-700"
        style={{
          background: theme.orbColors[1],
          filter: 'blur(76px)',
          opacity: isFever ? 0.38 : 0.24,
        }}
      />
      <div
        className="orb-c absolute -bottom-28 left-[14%] h-[360px] w-[360px] md:h-[520px] md:w-[520px] rounded-full transition-colors duration-700"
        style={{
          background: theme.orbColors[2],
          filter: 'blur(86px)',
          opacity: isFever ? 0.42 : 0.28,
        }}
      />
      <div
        className="orb-d absolute bottom-[18%] right-[12%] h-[260px] w-[260px] md:h-[360px] md:w-[360px] rounded-full transition-colors duration-700"
        style={{
          background: theme.orbColors[3],
          filter: 'blur(68px)',
          opacity: isFever ? 0.36 : 0.22,
        }}
      />

      {/* Subtle velvet vignette for crisp legibility */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 25%, rgba(8, 2, 12, 0.58) 100%)',
        }}
      />
    </div>
  );
}

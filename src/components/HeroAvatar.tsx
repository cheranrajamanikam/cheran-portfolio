import { useState } from 'react';
import { PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { Avatar3D } from './Avatar3D';

export function HeroAvatar() {
  const avatarMode = usePortfolioStore((s) => s.avatarMode);
  const setAvatarMode = usePortfolioStore((s) => s.setAvatarMode);
  const webglSupported = usePortfolioStore((s) => s.webglSupported);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 12, ry: nx * 12 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="relative shrink-0 flex flex-col items-center gap-1.5">
      <div
        onPointerMove={handleMove}
        onPointerLeave={resetTilt}
        style={{
          transform: `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative group"
      >
        {/* Subtle glowing halo */}
        <div
          className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#3b82ff]/40 via-[#8b5cf6]/30 to-[#22d3ee]/40 blur-md opacity-60 group-hover:opacity-95 transition-opacity"
          aria-hidden="true"
        />

        {avatarMode === '3d' && webglSupported ? (
          <div className="relative">
            <Avatar3D size={92} />
          </div>
        ) : (
          <div className="relative h-[92px] w-[82px] sm:h-[98px] sm:w-[86px] rounded-2xl overflow-hidden border border-white/15 bg-[#121216] shadow-xl">
            <img
              src={PROFILE.identity.heroPortrait.src}
              alt={PROFILE.identity.heroPortrait.alt}
              className="h-full w-full object-cover object-top img-crisp transition-transform duration-500 group-hover:scale-105"
              loading="eager"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/5" />
          </div>
        )}
      </div>

      {webglSupported && (
        <div className="flex items-center rounded-full border border-white/10 bg-black/40 p-0.5 font-mono text-[9px] text-zinc-400">
          <button
            type="button"
            onClick={() => setAvatarMode('photo')}
            className={`px-1.5 py-0.5 rounded-full transition-colors ${
              avatarMode === 'photo' ? 'bg-white/15 text-white' : 'hover:text-zinc-200'
            }`}
          >
            photo
          </button>
          <button
            type="button"
            onClick={() => setAvatarMode('3d')}
            className={`px-1.5 py-0.5 rounded-full transition-colors ${
              avatarMode === '3d' ? 'bg-[#3b82ff]/30 text-[#93c5fd]' : 'hover:text-zinc-200'
            }`}
          >
            3d
          </button>
        </div>
      )}
    </div>
  );
}

import { BrainCircuit, Code2, Sparkles } from 'lucide-react';
import { HeroChip, PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

function ChipIcon({ icon }: { icon: HeroChip['icon'] }) {
  if (icon === 'brain') return <BrainCircuit className="h-3.5 w-3.5 text-[#3b82ff]" />;
  if (icon === 'code') return <Code2 className="h-3.5 w-3.5 text-[#22d3ee]" />;
  return <Sparkles className="h-3.5 w-3.5 text-[#8b5cf6]" />;
}

export function HeroChipsSentence() {
  const setCurrentStop = usePortfolioStore((s) => s.setCurrentStop);
  const { prefix, chips, connectors } = PROFILE.identity.heroSentence;

  return (
    <p className="text-[15px] sm:text-[17px] leading-[1.75] text-zinc-300 max-w-xl">
      <span>{prefix}</span>
      {chips.map((chip, idx) => (
        <span key={chip.id}>
          <button
            type="button"
            data-magnetic
            onClick={() => {
              if (typeof chip.targetStop === 'number') setCurrentStop(chip.targetStop);
            }}
            className="hero-chip"
          >
            <ChipIcon icon={chip.icon} />
            <span>{chip.label}</span>
          </button>
          <span>{connectors[idx]}</span>
        </span>
      ))}
    </p>
  );
}

import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ArrowRight, Briefcase, GraduationCap, Sparkles } from 'lucide-react';
import * as THREE from 'three';
import { PROFILE, SkillGroup } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

const COLOR_MAP: Record<SkillGroup['color'], string> = {
  blue: '#3b82ff',
  violet: '#8b5cf6',
  cyan: '#22d3ee',
};

function ConstellationOrb({ activeColor }: { activeColor: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);

  const nodes = useMemo(() => {
    return PROFILE.skills.map((grp, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / PROFILE.skills.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const r = 1.45;
      return {
        id: grp.id,
        pos: new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) * 0.85,
          r * Math.sin(phi) * Math.sin(theta)
        ),
        color: COLOR_MAP[grp.color],
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.32;
      groupRef.current.rotation.x = Math.sin(performance.now() * 0.0004) * 0.14;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial color={activeColor} wireframe transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2.3, 0.25, 0]}>
        <torusGeometry args={[1.45, 0.01, 8, 64]} />
        <meshBasicMaterial color={activeColor} transparent opacity={0.42} />
      </mesh>
      <mesh rotation={[-Math.PI / 3, 0.5, 0]}>
        <torusGeometry args={[1.28, 0.008, 8, 64]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.28} />
      </mesh>
      {nodes.map((n) => (
        <mesh key={n.id} position={n.pos}>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial color={n.color} emissive={n.color} emissiveIntensity={1.4} />
        </mesh>
      ))}
    </group>
  );
}

export function StackScene() {
  const [activeGroupId, setActiveGroupId] = useState<string>(PROFILE.skills[1].id);
  const webglSupported = usePortfolioStore((s) => s.webglSupported);
  const setCurrentStop = usePortfolioStore((s) => s.setCurrentStop);

  const selectedGroup =
    PROFILE.skills.find((s) => s.id === activeGroupId) ?? PROFILE.skills[0];
  const activeColor = COLOR_MAP[selectedGroup.color];

  return (
    <section
      aria-label="Education, About and Stack"
      className="relative h-full w-full flex flex-col items-center justify-start lg:justify-center px-4 sm:px-10 pb-28 sm:pb-24 pt-16 overflow-y-auto overflow-x-hidden custom-scroll touch-pan-y"
    >
      <div className="relative z-20 w-full max-w-6xl space-y-4 my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-xs text-[#3b82ff] mb-1">
              10 · ~/education · ~/about · ~/stack
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Education, Profile &amp; Technical Stack
            </h2>
          </div>

          {PROFILE.identity.openToFreelance && (
            <button
              type="button"
              onClick={() => setCurrentStop(11)}
              className="glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-mono text-xs text-emerald-300 border-emerald-400/35 hover:border-emerald-300/70 hover:text-white transition-all"
            >
              <Briefcase className="h-3.5 w-3.5 text-emerald-400" />
              <span>Open to freelancing services</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT COLUMN (7 cols): Prominent Education + About Me */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            {/* Education Hero Card */}
            <div className="glass-panel rounded-2xl p-5 border border-[#3b82ff]/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs text-[#22d3ee]">
                  <GraduationCap className="h-4 w-4" />
                  <span>EDUCATION</span>
                </div>
                <span className="font-mono text-[11px] text-zinc-400">
                  {PROFILE.identity.location}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                {PROFILE.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className={`rounded-xl p-4 border space-y-1.5 ${
                      idx === 0
                        ? 'bg-[#3b82ff]/10 border-[#3b82ff]/40'
                        : 'bg-white/[0.03] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="text-[#22d3ee] font-semibold">{edu.period}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-zinc-200 text-[10px]">
                        {edu.scoreOrStanding}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-[15px] font-semibold text-white leading-snug">
                      {edu.degree}
                      {edu.board ? ` (${edu.board})` : ''}
                    </h3>
                    <p className="text-xs text-zinc-300">{edu.institution}</p>
                    <div className="font-mono text-[10px] text-zinc-400 pt-0.5">
                      {edu.folder} · {edu.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* About Me & Career Goal Card */}
            <div className="glass-panel rounded-2xl p-5 space-y-3 border border-white/10">
              <div className="flex items-center gap-2 font-mono text-xs text-[#8b5cf6]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ABOUT ME · {PROFILE.identity.fullName.toUpperCase()}</span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                {PROFILE.identity.bio}
              </p>
              <div className="pt-2 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="font-mono text-[11px] text-zinc-400">
                  Goal: <span className="text-zinc-200">{PROFILE.identity.careerGoal}</span>
                </p>
              </div>
              <div className="text-base sm:text-lg font-semibold tracking-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
                {PROFILE.identity.tagline}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Clean 3D Orb + Non-overlapping Skill Selector */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-zinc-400">~/stack</span>
              <span style={{ color: activeColor }}>{selectedGroup.label}</span>
            </div>

            {webglSupported && (
              <div className="h-[135px] w-full rounded-xl overflow-hidden bg-black/30 border border-white/[0.06]">
                <Canvas camera={{ position: [0, 0.2, 4.2], fov: 40 }} dpr={[1, 2]}>
                  <ambientLight intensity={0.75} />
                  <pointLight position={[3, 3, 4]} intensity={2.2} color="#ffffff" />
                  <ConstellationOrb activeColor={activeColor} />
                </Canvas>
              </div>
            )}

            {/* Clean interactive group pills (never overlap) */}
            <div className="flex flex-wrap gap-1.5">
              {PROFILE.skills.map((grp) => {
                const isSelected = grp.id === selectedGroup.id;
                const grpColor = COLOR_MAP[grp.color];
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onMouseEnter={() => setActiveGroupId(grp.id)}
                    onClick={() => setActiveGroupId(grp.id)}
                    className={`px-2.5 py-1 rounded-full font-mono text-[11px] border transition-all ${
                      isSelected
                        ? 'text-white bg-white/10'
                        : 'text-zinc-400 border-white/10 bg-white/[0.02] hover:text-zinc-200'
                    }`}
                    style={
                      isSelected
                        ? { borderColor: grpColor, boxShadow: `0 0 12px ${grpColor}35` }
                        : undefined
                    }
                  >
                    {grp.label}
                  </button>
                );
              })}
            </div>

            {/* Selected group's skills */}
            <div className="pt-2 border-t border-white/[0.08]">
              <div className="flex items-center justify-between font-mono text-[11px] mb-2">
                <span style={{ color: activeColor }}>{selectedGroup.label}</span>
                <span className="text-zinc-500">{selectedGroup.items.length} skills</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedGroup.items.map((item) => (
                  <span
                    key={item}
                    className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 font-mono text-[11px] text-zinc-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

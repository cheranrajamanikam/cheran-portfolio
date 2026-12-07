import { create } from 'zustand';
import { TOTAL_STOPS } from '../data/profile';

export type IntroPhase = 'loading' | 'orbiting' | 'booting' | 'entering' | 'done';

interface PortfolioState {
  currentStop: number;
  fractionalStop: number;
  introPhase: IntroPhase;
  preloadProgress: number;
  activeProjectSlug: string | null;
  expandedExperienceId: string | null;
  contactMenuOpen: boolean;
  resumeModalOpen: boolean;
  galleryLightboxIndex: number | null;
  avatarMode: 'photo' | '3d';
  reducedMotion: boolean;
  webglSupported: boolean;
  isMobile: boolean;
  isTabHidden: boolean;

  setCurrentStop: (stop: number) => void;
  setFractionalStop: (value: number) => void;
  stepStop: (delta: number) => void;
  setIntroPhase: (phase: IntroPhase) => void;
  skipIntro: () => void;
  setPreloadProgress: (progress: number) => void;
  setActiveProjectSlug: (slug: string | null) => void;
  toggleExperience: (id: string) => void;
  setContactMenuOpen: (open: boolean) => void;
  setResumeModalOpen: (open: boolean) => void;
  setGalleryLightboxIndex: (index: number | null) => void;
  setAvatarMode: (mode: 'photo' | '3d') => void;
  setReducedMotion: (reduced: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
  setIsMobile: (mobile: boolean) => void;
  setIsTabHidden: (hidden: boolean) => void;
}

const clampStop = (val: number) => Math.max(0, Math.min(TOTAL_STOPS - 1, val));

export const usePortfolioStore = create<PortfolioState>((set) => ({
  currentStop: 0,
  fractionalStop: 0,
  introPhase: 'loading',
  preloadProgress: 0,
  activeProjectSlug: null,
  expandedExperienceId: null,
  contactMenuOpen: false,
  resumeModalOpen: false,
  galleryLightboxIndex: null,
  avatarMode: 'photo',
  reducedMotion: false,
  webglSupported: true,
  isMobile: false,
  isTabHidden: false,

  setCurrentStop: (stop) => {
    const clamped = clampStop(Math.round(stop));
    set({ currentStop: clamped, fractionalStop: clamped });
  },
  setFractionalStop: (value) => {
    const clamped = clampStop(value);
    set({
      fractionalStop: clamped,
      currentStop: clampStop(Math.round(clamped)),
    });
  },
  stepStop: (delta) =>
    set((state) => {
      const next = clampStop(state.currentStop + delta);
      return { currentStop: next, fractionalStop: next };
    }),
  setIntroPhase: (introPhase) => set({ introPhase }),
  skipIntro: () => set({ introPhase: 'done' }),
  setPreloadProgress: (preloadProgress) => set({ preloadProgress }),
  setActiveProjectSlug: (activeProjectSlug) => set({ activeProjectSlug }),
  toggleExperience: (id) =>
    set((state) => ({
      expandedExperienceId: state.expandedExperienceId === id ? null : id,
    })),
  setContactMenuOpen: (contactMenuOpen) => set({ contactMenuOpen }),
  setResumeModalOpen: (resumeModalOpen) => set({ resumeModalOpen }),
  setGalleryLightboxIndex: (galleryLightboxIndex) => set({ galleryLightboxIndex }),
  setAvatarMode: (avatarMode) => set({ avatarMode }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  setIsMobile: (isMobile) => set({ isMobile }),
  setIsTabHidden: (isTabHidden) => set({ isTabHidden }),
}));

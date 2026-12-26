import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { storage } from '../../services/storage';

interface CinematicIntroProps {
  replayKey: number;
  onComplete?: () => void;
}

const BRAND_LETTERS = 'IjaraNazorat'.split('');

export function CinematicIntro({ replayKey, onComplete }: CinematicIntroProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !storage.hasSeenIntro();
  });

  useEffect(() => {
    if (replayKey > 0) {
      setVisible(true);
    }
  }, [replayKey]);

  useEffect(() => {
    if (!visible) return;
    storage.markIntroSeen();
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cinematic-intro"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.72, ease: [0.77, 0, 0.175, 1] },
          }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0B1220] text-white"
        >
          {/* Ambient sweeping light */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: [0, 0.65, 0.35], scale: [0.65, 1.15, 1.05] }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.38)_0%,rgba(16,185,129,0.12)_42%,transparent_70%)] blur-2xl"
          />

          <div className="relative flex flex-col items-center gap-6">
            {/* SVG Logo path draw */}
            <svg width="78" height="78" viewBox="0 0 72 72" fill="none" aria-hidden="true">
              <motion.rect
                x="4"
                y="4"
                width="64"
                height="64"
                rx="18"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.path
                d="M17 35L36 18L55 35V52C55 53.6569 53.6569 55 52 55H20C18.3431 55 17 53.6569 17 52V35Z"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.path
                d="M29 55V41C29 39.3431 30.3431 38 32 38H40C41.6569 38 43 39.3431 43 41V55"
                stroke="#3B82F6"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.circle
                cx="36"
                cy="29"
                r="2.8"
                fill="#10B981"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>

            {/* Letter-by-letter brand reveal */}
            <div className="flex overflow-hidden font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {BRAND_LETTERS.map((letter, idx) => (
                <motion.span
                  key={`${letter}-${idx}`}
                  initial={{ y: '110%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.48,
                    delay: 0.32 + idx * 0.042,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.72, y: 0 }}
              transition={{ duration: 0.5, delay: 0.95 }}
              className="text-sm text-slate-300"
            >
              O‘zbekiston ijara bozori uchun yangi yondashuv
            </motion.p>

            {/* Thin progress hairline */}
            <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#2563EB] to-[#10B981]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-8 text-xs font-medium text-slate-400 transition-colors hover:text-white"
          >
            O‘tkazib yuborish
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

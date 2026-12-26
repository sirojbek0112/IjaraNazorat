import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const smoothX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.4 });
  const spotX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.8 });
  const spotY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.8 });

  useEffect(() => {
    const isDesktopFine =
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isDesktopFine) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorHost = target?.closest('[data-cursor]') as HTMLElement | null;
      const label = cursorHost?.getAttribute('data-cursor') || null;
      setHoverLabel(label);

      const interactive = Boolean(
        target?.closest('a, button, input, select, textarea, [role="button"], [data-cursor]')
      );
      setHoveringInteractive(interactive);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
      {/* Subtle ambient spotlight */}
      <motion.div
        style={{
          x: spotX,
          y: spotY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: visible ? 1 : 0,
        }}
        className="h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.08)_0%,rgba(16,185,129,0.03)_45%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(37,99,235,0.14)_0%,rgba(16,185,129,0.05)_45%,transparent_72%)]"
      />

      {/* Precision cursor ring / label pill */}
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          width: hoverLabel ? 'auto' : hoveringInteractive ? 34 : 18,
          height: hoverLabel ? 30 : hoveringInteractive ? 34 : 18,
          scale: hoveringInteractive && !hoverLabel ? 1.15 : 1,
        }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className={`flex items-center justify-center rounded-full ${
          hoverLabel
            ? 'bg-[#101D32] px-3 text-[11px] font-medium tracking-wide text-white shadow-lg dark:bg-[#2563EB]'
            : hoveringInteractive
              ? 'border border-[#2563EB]/70 bg-[#2563EB]/10'
              : 'border border-[#101D32]/35 bg-[#101D32]/5 dark:border-white/40 dark:bg-white/10'
        }`}
      >
        {hoverLabel ? <span className="whitespace-nowrap">{hoverLabel}</span> : null}
      </motion.div>
    </div>
  );
}

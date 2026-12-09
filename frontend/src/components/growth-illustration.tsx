"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Original line-art illustration: bars, a rising line with an arrow, and two coins. Draws itself on scroll. */
export function GrowthIllustration() {
  const reduce = useReducedMotion();
  const draw = (delay: number) => ({
    initial: { pathLength: 0 },
    whileInView: { pathLength: 1 },
    viewport: { once: true, margin: "-60px" },
    transition: reduce ? { duration: 0 } : { duration: 1.4, delay, ease: "easeInOut" as const },
  });

  return (
    <svg viewBox="0 0 360 360" className="h-full w-full max-h-[340px]" role="img" aria-label="Illustration of a rising chart with coins">
      {/* bars */}
      <motion.path {...draw(0)} d="M54 322 V262 H92 V322 Z" fill="none" stroke="#0b1511" strokeWidth="3" strokeLinejoin="round" />
      <motion.path {...draw(0.15)} d="M120 322 V218 H158 V322 Z" fill="none" stroke="#0b1511" strokeWidth="3" strokeLinejoin="round" />
      <motion.path {...draw(0.3)} d="M186 322 V170 H224 V322 Z" fill="none" stroke="#0b1511" strokeWidth="3" strokeLinejoin="round" />
      <motion.path {...draw(0.45)} d="M252 322 V118 H290 V322 Z" fill="none" stroke="#0b1511" strokeWidth="3" strokeLinejoin="round" />
      {/* baseline */}
      <motion.path {...draw(0)} d="M30 322 H330" stroke="#0b1511" strokeWidth="3" strokeLinecap="round" />
      {/* rising line + arrow */}
      <motion.path
        {...draw(0.6)}
        d="M30 262 L96 214 L148 240 L230 130 L318 54"
        fill="none"
        stroke="#26c48c"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path {...draw(1.6)} d="M270 44 L322 48 L316 100" fill="none" stroke="#26c48c" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      {/* coins */}
      <motion.circle {...draw(0.9)} cx="84" cy="112" r="30" fill="none" stroke="#0b1511" strokeWidth="3" />
      <text x="84" y="124" textAnchor="middle" fontSize="32" fontWeight="800" fill="#0b1511" fontFamily="var(--font-display)">
        $
      </text>
      <motion.circle {...draw(1.1)} cx="300" cy="244" r="22" fill="none" stroke="#0b1511" strokeWidth="3" />
      <text x="300" y="255" textAnchor="middle" fontSize="24" fontWeight="800" fill="#0b1511" fontFamily="var(--font-display)">
        $
      </text>
      {/* sparkle ticks */}
      <path d="M150 90 l10 -16 M164 98 l18 -8 M146 76 l2 -18" stroke="#26c48c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

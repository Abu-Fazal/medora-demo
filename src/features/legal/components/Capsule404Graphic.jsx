import { motion } from 'motion/react';
import { MOTION_SPRING } from '../../../shared/animations';

export default function Capsule404Graphic() {
  return (
    <div
      className="flex items-center gap-3 sm:gap-4 select-none shrink-0"
      aria-label="Error 404"
    >
      <span className="font-display font-extrabold text-[68px] sm:text-[96px] lg:text-[112px] leading-none tracking-tight text-forest-pine">
        4
      </span>

      {/* Flat Architectural Capsule Pill Graphic ("0") with subtle Motion tilt */}
      <motion.div
        animate={{ rotate: [-4, 4, -4] }}
        transition={{
          duration: 4.8,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        whileHover={{ rotate: 12, scale: 1.05, transition: MOTION_SPRING }}
        whileTap={{ rotate: -8, scale: 0.97, transition: MOTION_SPRING }}
        className="shrink-0 cursor-pointer will-change-transform"
        title="Medora Apothecary 404"
      >
        <svg
          viewBox="0 0 78 104"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="w-[54px] h-[72px] sm:w-[70px] sm:h-[94px] lg:w-[78px] lg:h-[104px] block"
        >
          <rect
            x="2"
            y="2"
            width="74"
            height="100"
            rx="37"
            fill="#FAF9F6"
            stroke="#0B2E26"
            strokeWidth="2"
          />
          <path
            d="M2 39C2 18.5655 18.5655 2 39 2C59.4345 2 76 18.5655 76 39V52H2V39Z"
            fill="#E04F33"
            stroke="#0B2E26"
            strokeWidth="2"
          />
          <path
            d="M2 52H76V65C76 85.4345 59.4345 102 39 102C18.5655 102 2 85.4345 2 65V52Z"
            fill="#0F766E"
            stroke="#0B2E26"
            strokeWidth="2"
          />
          <line x1="2" y1="52" x2="76" y2="52" stroke="#0B2E26" strokeWidth="2" />
          <rect
            x="22"
            y="22"
            width="34"
            height="60"
            rx="17"
            fill="#FAF9F6"
            stroke="#0B2E26"
            strokeWidth="2"
          />
          <path
            d="M36 42H42V49H49V55H42V62H36V55H29V49H36V42Z"
            fill="#0F766E"
          />
        </svg>
      </motion.div>

      <span className="font-display font-extrabold text-[68px] sm:text-[96px] lg:text-[112px] leading-none tracking-tight text-forest-pine">
        4
      </span>
    </div>
  );
}

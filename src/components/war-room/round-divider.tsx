'use client';

import { motion } from 'framer-motion';

interface RoundDividerProps {
  roundNumber: number;
  totalRounds: number;
}

export function RoundDivider({ roundNumber, totalRounds }: RoundDividerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scaleX: 0.8 }}
      animate={{ opacity: 1, scaleX: 1 }}
      className="flex items-center gap-3 my-2"
    >
      <div className="flex-1 h-px bg-gradient-to-r from-transparent to-zinc-700/50" />
      <span className="text-xs font-medium text-zinc-500 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
        Round {roundNumber} of {totalRounds}
      </span>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent to-zinc-700/50" />
    </motion.div>
  );
}

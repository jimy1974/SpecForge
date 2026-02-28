'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import type { Session, SessionStatus } from '@/types/database';

interface SessionCardProps {
  session: Session;
}

const STATUS_CONFIG: Record<SessionStatus, { label: string; className: string }> = {
  pending: { label: 'Ready', className: 'bg-zinc-700 text-zinc-300' },
  debating: { label: 'Debating…', className: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  synthesizing: { label: 'Synthesizing…', className: 'bg-violet-500/20 text-violet-400 border-violet-500/30' },
  complete: { label: 'Blueprint ready', className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  error: { label: 'Error', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

export function SessionCard({ session }: SessionCardProps) {
  const statusConfig = STATUS_CONFIG[session.status] ?? STATUS_CONFIG.pending;
  const href = session.status === 'complete'
    ? `/session/${session.id}/blueprint`
    : `/session/${session.id}`;

  return (
    <motion.div
      whileHover={{ y: -1, boxShadow: '0 4px 20px rgba(139, 92, 246, 0.1)' }}
      transition={{ duration: 0.15 }}
    >
      <Link href={href}>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 hover:border-zinc-700 transition-colors cursor-pointer">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white truncate">{session.title}</h3>
              <p className="text-zinc-400 text-sm mt-1 line-clamp-2">{session.idea_text}</p>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusConfig.className}`}>
                {statusConfig.label}
              </span>
              <span className="text-xs text-zinc-600">{formatDate(session.created_at)}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

import { PERSONAS } from '@/lib/agents/personas';
import type { AgentRole } from '@/types/agents';
import { cn } from '@/lib/utils';

interface AgentAvatarProps {
  role: AgentRole;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-base',
  md: 'w-10 h-10 text-lg',
  lg: 'w-12 h-12 text-xl',
};

export function AgentAvatar({ role, size = 'md', pulse = false }: AgentAvatarProps) {
  const persona = PERSONAS[role];

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={cn(
          'rounded-full flex items-center justify-center ring-2',
          SIZE_CLASSES[size],
          persona.bgColor,
          `ring-${persona.color}-400/50`
        )}
      >
        <span>{persona.emoji}</span>
      </div>
      {pulse && (
        <span className={cn(
          'absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full',
          persona.bgColor,
          'animate-pulse'
        )} />
      )}
    </div>
  );
}

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface NoticeProps {
  tone: 'warn' | 'bad';
  icon: LucideIcon;
  children: ReactNode;
}

const TONE = {
  warn: {
    border: 'border-status-warn',
    bg: 'bg-status-warn-bg/70',
    icon: 'text-status-warn',
  },
  bad: {
    border: 'border-status-bad',
    bg: 'bg-status-bad-bg/70',
    icon: 'text-status-bad',
  },
};

export function Notice({ tone, icon: Icon, children }: NoticeProps) {
  const t = TONE[tone];
  return (
    <div className={`flex items-start gap-3.5 border-l-[3px] py-3.5 pl-4 pr-4 sm:pr-5 ${t.border} ${t.bg}`}>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${t.icon}`} />
      <div className="text-[14px] leading-[1.5] text-[#121b17]">{children}</div>
    </div>
  );
}

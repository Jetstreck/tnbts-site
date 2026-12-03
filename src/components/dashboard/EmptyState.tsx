import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel: string;
  actionTo: string;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, actionTo }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 py-10 text-center sm:items-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e8f1ec] text-[#14342b]">
        <Icon className="h-5 w-5" />
      </span>
      <div className="sm:max-w-xs">
        <p className="font-editorial text-[1.15rem] text-[#121b17]">{title}</p>
        <p className="mt-1 text-[13.5px] leading-[1.5] text-[#78827e]">{description}</p>
      </div>
      <Link
        to={actionTo}
        className="mt-1 rounded-full bg-[#14342b] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
      >
        {actionLabel}
      </Link>
    </div>
  );
}

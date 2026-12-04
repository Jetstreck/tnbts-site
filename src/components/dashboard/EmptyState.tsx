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
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e7eae1] text-[#183f34]">
        <Icon className="h-5 w-5" />
      </span>
      <div className="sm:max-w-xs">
        <p className="font-editorial text-[1.15rem] text-[#202820]">{title}</p>
        <p className="mt-1 text-[13.5px] leading-[1.5] text-[#7c8575]">{description}</p>
      </div>
      <Link
        to={actionTo}
        className="mt-1 rounded-full bg-[#183f34] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#285849]"
      >
        {actionLabel}
      </Link>
    </div>
  );
}

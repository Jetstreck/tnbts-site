import { FlaskConical } from 'lucide-react';
import type { ReactNode } from 'react';

export function SimulatedDataNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[#cdd4d1] bg-[#f2f7f4] px-4 py-3">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#49524f]" />
      <p className="text-[13px] leading-[1.5] text-[#49524f]">
        <span className="font-semibold text-[#121b17]">Data simulasi.</span> {children}
      </p>
    </div>
  );
}

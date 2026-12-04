import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({
  page,
  totalPages,
  totalLabel,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalLabel?: string;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1 && !totalLabel) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[13px] text-[#78827e]">
      <span>{totalLabel}</span>
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          Hal. {page} / {totalPages}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
            aria-label="Halaman sebelumnya"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#cdd4d1] text-[#29322e] transition-colors hover:border-[#14342b] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            aria-label="Halaman berikutnya"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#cdd4d1] text-[#29322e] transition-colors hover:border-[#14342b] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

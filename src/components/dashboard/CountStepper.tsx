import { Minus, Plus } from 'lucide-react';

interface CountStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}

export function CountStepper({ value, onChange, min = 0, max = 10 }: CountStepperProps) {
  return (
    <div className="flex h-10 items-center justify-between rounded-lg border border-[#cdd4d1] bg-white px-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#121b17] transition-colors hover:bg-[#e8f1ec] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-6 text-center text-[14.5px] font-semibold tabular-nums text-[#121b17]">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#121b17] transition-colors hover:bg-[#e8f1ec] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

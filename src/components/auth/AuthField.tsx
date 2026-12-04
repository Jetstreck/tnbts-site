import type { InputHTMLAttributes, ReactNode } from 'react';

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: ReactNode;
  rightSlot?: ReactNode;
}

export function AuthField({
  label,
  error,
  icon,
  rightSlot,
  id,
  className,
  ...inputProps
}: AuthFieldProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[14px] font-semibold text-[#202820]"
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-[#7c8575]">
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`h-12 w-full rounded-lg border bg-white text-[15.5px] text-[#202820] transition-colors placeholder:text-[#8c9186] focus:outline-none ${
            icon ? 'pl-11' : 'pl-3.5'
          } ${rightSlot ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-[#b42318] focus:border-[#b42318] focus:ring-2 focus:ring-[#b42318]/15'
              : 'border-[#d8cdb7] focus:border-[#183f34] focus:ring-2 focus:ring-[#183f34]/12'
          } ${className ?? ''}`}
          {...inputProps}
        />
        {rightSlot && (
          <span className="absolute inset-y-0 right-0 flex w-11 items-center justify-center">
            {rightSlot}
          </span>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[13px] leading-[1.4] text-[#b42318]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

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
        className="mb-1.5 block text-[14px] font-semibold text-[#121b17]"
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-[#78827e]">
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`h-12 w-full rounded-lg border bg-white text-[15.5px] text-[#121b17] transition-colors placeholder:text-[#a3aea7] focus:outline-none ${
            icon ? 'pl-11' : 'pl-3.5'
          } ${rightSlot ? 'pr-11' : 'pr-3.5'} ${
            error
              ? 'border-[#b42318] focus:border-[#b42318] focus:ring-2 focus:ring-[#b42318]/15'
              : 'border-[#cdd4d1] focus:border-[#14342b] focus:ring-2 focus:ring-[#14342b]/12'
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

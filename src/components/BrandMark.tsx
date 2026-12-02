interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-9 w-9' }: BrandMarkProps) {
  return (
    <img
      src="/images/logo-tnbts.png"
      alt="Logo Taman Nasional Bromo Tengger Semeru"
      className={`rounded-full object-contain ${className}`}
    />
  );
}

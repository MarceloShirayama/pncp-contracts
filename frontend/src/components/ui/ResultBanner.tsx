import type { ReactNode } from 'react';

const VARIANT_CLASSES = {
  success: 'bg-success-bg border-success/20 text-success',
  error: 'bg-danger-bg border-danger/20 text-danger',
  info: 'bg-info-bg border-info/20 text-info',
  warning: 'bg-warning-bg border-warning/20 text-warning',
} as const;

interface ResultBannerProps {
  variant: keyof typeof VARIANT_CLASSES;
  children: ReactNode;
  className?: string;
}

export default function ResultBanner({ variant, children, className = '' }: ResultBannerProps) {
  return (
    <div className={`mt-4 border rounded-lg px-4 py-2.5 text-sm ${VARIANT_CLASSES[variant]} ${className}`}>
      {children}
    </div>
  );
}

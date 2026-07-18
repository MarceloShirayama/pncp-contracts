import type { ReactNode } from 'react';

interface SectionCardProps {
  children: ReactNode;
  className?: string;
}

export default function SectionCard({ children, className = '' }: SectionCardProps) {
  return (
    <div className={`bg-surface border border-border rounded-lg p-4 sm:p-5 ${className}`}>
      {children}
    </div>
  );
}

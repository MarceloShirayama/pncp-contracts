import type { ReactNode } from 'react';

interface StatRowProps {
  label: string;
  value: ReactNode;
}

export default function StatRow({ label, value }: StatRowProps) {
  return (
    <p>
      {label}: <strong>{value}</strong>
    </p>
  );
}

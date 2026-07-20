import { useState } from 'react';
import ItemDetail from '../components/ItemDetail';
import ItensList from '../components/ItensList';
import type { ItemRow } from '../types';

interface Props {
  onViewContrato?: (contratoId: number) => void;
}

export default function ItensPage({ onViewContrato }: Props) {
  const [selectedItem, setSelectedItem] = useState<ItemRow | null>(null);

  if (selectedItem) {
    return <ItemDetail item={selectedItem} onBack={() => setSelectedItem(null)} />;
  }

  return <ItensList onViewContrato={onViewContrato} onSelectItem={setSelectedItem} />;
}

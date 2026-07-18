import ItensList from '../components/ItensList';

interface Props {
  onViewContrato?: (contratoId: number) => void;
}

export default function ItensPage({ onViewContrato }: Props) {
  return <ItensList onViewContrato={onViewContrato} />;
}

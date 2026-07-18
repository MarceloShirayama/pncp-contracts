import { useState } from 'react';
import ContractsList from '../components/ContractsList';
import ContractDetail from '../components/ContractDetail';
import type { Contrato } from '../types';

export default function ContratosPage() {
  const [selectedContrato, setSelectedContrato] = useState<Contrato | null>(null);

  return (
    <>
      <div className={selectedContrato ? 'hidden' : ''}>
        <ContractsList onSelect={setSelectedContrato} />
      </div>
      {selectedContrato && (
        <ContractDetail contrato={selectedContrato} onBack={() => setSelectedContrato(null)} />
      )}
    </>
  );
}

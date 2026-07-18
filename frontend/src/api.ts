import type {
  CheckResultadosResult,
  ContratoDetail,
  ExportParams,
  FetchContratacoesParams,
  FetchContratacoesResult,
  ListContratosParams,
  ListContratosResult,
  UnidadeResult,
} from './types';

const BASE = '/api/contratacoes';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchContratacoes(
  params: FetchContratacoesParams,
  onProgress?: (current: number, total: number) => void,
): Promise<FetchContratacoesResult> {
  const res = await fetch(`${BASE}/fetch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }

  if (!onProgress) {
    return res.json();
  }

  const reader = res.body?.getReader();
  if (!reader) {
    return res.json() as Promise<FetchContratacoesResult>;
  }
  const decoder = new TextDecoder();
  let buffer = '';
  let eventType = '';
  let eventData = '';

  return new Promise<FetchContratacoesResult>((resolve, reject) => {
    (async () => {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              eventData = line.slice(6);
            } else if (line === '') {
              if (eventType === 'total') {
                const d = JSON.parse(eventData);
                onProgress(0, d.total);
              } else if (eventType === 'progress') {
                const d = JSON.parse(eventData);
                onProgress(d.current, 0);
              } else if (eventType === 'complete') {
                resolve(JSON.parse(eventData));
                return;
              } else if (eventType === 'error') {
                reject(new Error(JSON.parse(eventData).message));
                return;
              }
              eventType = '';
              eventData = '';
            }
          }
        }
      } catch (err) {
        reject(err);
      }
    })();
  });
}

export async function listContratos(params: ListContratosParams = {}): Promise<ListContratosResult> {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')),
  ).toString();
  return request(BASE + (qs ? `?${qs}` : ''));
}

export async function searchUnidades(q: string, signal?: AbortSignal): Promise<UnidadeResult[]> {
  const res = await fetch(`/api/unidades?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) return [];
  return res.json();
}

export async function getContrato(id: number): Promise<ContratoDetail> {
  return request(`${BASE}/${id}`);
}

export async function checkResultados(): Promise<CheckResultadosResult> {
  return request(`${BASE}/check-resultados`, { method: 'POST' });
}

export async function updateItemObservacao(id: number, observacoes: string): Promise<void> {
  await fetch(`/api/itens/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ observacoes }),
  });
}

export async function updateItemStatus(id: number, statusCompra: string): Promise<void> {
  await fetch(`/api/itens/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ statusCompra }),
  });
}

export async function exportXlsx(params: ExportParams = {}): Promise<void> {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')),
  ).toString();
  const res = await fetch(`${BASE}/export${qs ? `?${qs}` : ''}`);
  if (!res.ok) throw new Error('Erro ao exportar');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const filename = params.ano ? `contratacoes-${params.ano}.xlsx` : 'contratacoes.xlsx';
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

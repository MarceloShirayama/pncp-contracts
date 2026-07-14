import type {
  FetchContratacoesParams,
  FetchContratacoesResult,
  ListContratosParams,
  ListContratosResult,
  ContratoDetail,
  CheckResultadosResult,
} from './types'

const BASE = '/api/contratacoes'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options)
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(body.error ?? `HTTP ${res.status}`)
  }
  return res.json()
}

export async function fetchContratacoes(
  params: FetchContratacoesParams
): Promise<FetchContratacoesResult> {
  return request(BASE + '/fetch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
}

export async function listContratos(
  params: ListContratosParams = {}
): Promise<ListContratosResult> {
  const qs = new URLSearchParams(
    Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    )
  ).toString()
  return request(BASE + (qs ? '?' + qs : ''))
}

export async function getContrato(id: number): Promise<ContratoDetail> {
  return request(BASE + '/' + id)
}

export async function checkResultados(): Promise<CheckResultadosResult> {
  return request(BASE + '/check-resultados', { method: 'POST' })
}

export async function exportXlsx(ano?: string): Promise<void> {
  const qs = ano ? '?ano=' + encodeURIComponent(ano) : ''
  const res = await fetch(BASE + '/export' + qs)
  if (!res.ok) throw new Error('Erro ao exportar')
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `contratacoes${ano ? '-' + ano : ''}.xlsx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

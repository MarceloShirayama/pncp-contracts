#!/usr/bin/env tsx
/**
 * Teste de integração manual: busca todos os itens de uma contratação PNCP
 * Uso: npm run test:integration:contract -- --cnpj=45331196000135 --ano=2026 --sequencial=96
 * Ou:  npx tsx scripts/integration/fetch-itens-contract.ts --cnpj=... --ano=... --sequencial=...
 */

import { PncpApiClient } from '../../src/infrastructure/http/pncp-api-client.js';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function parseArgs(): { cnpj: string; ano: number; sequencial: number; maxItems?: number; output?: string } {
  const args = process.argv.slice(2);
  const result: Record<string, string> = {};

  for (const arg of args) {
    if (arg.startsWith('--')) {
      const [key, ...valParts] = arg.slice(2).split('=');
      result[key] = valParts.join('=');
    }
  }

  if (!result.cnpj || !result.ano || !result.sequencial) {
    console.error(`
Uso: npm run test:integration:contract -- --cnpj=CNPJ --ano=ANO --sequencial=SEQ [--max-items=N] [--output=arquivo.json]

Exemplo:
  npm run test:integration:contract -- --cnpj=45331196000135 --ano=2026 --sequencial=96
  npx tsx scripts/integration/fetch-itens-contract.ts --cnpj=45331196000135 --ano=2026 --sequencial=96 --max-items=50 --output=result.json
`);
    process.exit(1);
  }

  return {
    cnpj: result.cnpj,
    ano: parseInt(result.ano, 10),
    sequencial: parseInt(result.sequencial, 10),
    maxItems: result['max-items'] ? parseInt(result['max-items'], 10) : undefined,
    output: result.output,
  };
}

async function main() {
  const { cnpj, ano, sequencial, maxItems, output } = parseArgs();

  console.log(`=== Teste Integração PNCP ===`);
  console.log(`Contratação: ${cnpj}/${ano}/${sequencial}`);
  if (maxItems) console.log(`Limite máximo: ${maxItems} itens`);
  console.log('');

  const client = new PncpApiClient();
  const start = Date.now();
  const itens: Awaited<ReturnType<typeof client.fetchItensContratacao>> = [];

  try {
    // Precisamos acessar o método privado ou replicar a lógica
    // Como fetchItensContratacao é público, vamos usá-lo
    // mas ele não expõe progresso. Vamos criar uma versão local com progresso.
    
    const MAX = maxItems ?? 2000;
    const API_URL = process.env.PNCP_API_URL || 'https://pncp.gov.br/api/pncp';
    
    for (let numeroItem = 1; numeroItem <= MAX; numeroItem++) {
      // Rate limit manual (copiado do PncpApiClient)
      await new Promise(r => setTimeout(r, 150));
      
      const url = `${API_URL}/v1/orgaos/${cnpj}/compras/${ano}/${sequencial}/itens/${numeroItem}`;
      
      // Usar fetchWithRetry do http-client
      const { fetchWithRetry } = await import('../../src/infrastructure/http/http-client.js');
      const response = await fetchWithRetry(url);

      if (response.status === 404) {
        console.log(`\n✅ Fim da lista: item ${numeroItem} retornou 404`);
        break;
      }

      if (!response.ok) {
        throw new Error(`Falha ao buscar item ${numeroItem}: ${response.status} ${response.statusText}`);
      }

      const text = await response.text();
      if (!text) {
        console.warn(`⚠️ Item ${numeroItem}: body vazio, pulando`);
        continue;
      }

      const item = JSON.parse(text);
      itens.push(item);

      // Progress log a cada 50 itens
      if (numeroItem % 50 === 0 || numeroItem <= 5) {
        const elapsed = (Date.now() - start) / 1000;
        console.log(`  Item ${numeroItem}... (${elapsed.toFixed(1)}s)`);
      }
    }

    const elapsed = (Date.now() - start) / 1000;
    
    console.log(`\n=== RESULTADO ===`);
    console.log(`Total de itens: ${itens.length}`);
    console.log(`Tempo total: ${elapsed.toFixed(1)}s`);
    console.log(`Média: ${(elapsed / itens.length).toFixed(2)}s/item`);
    
    if (itens.length > 0) {
      console.log(`Primeiro: #${itens[0].numeroItem} - ${itens[0].descricao?.substring(0, 60)}`);
      console.log(`Último:   #${itens[itens.length - 1].numeroItem} - ${itens[itens.length - 1].descricao?.substring(0, 60)}`);
    }

    // Verificar gaps na numeração
    const numeros = itens.map(i => i.numeroItem).sort((a, b) => a - b);
    const gaps: { esperado: number; encontrado: number }[] = [];
    for (let i = 1; i < numeros.length; i++) {
      if (numeros[i] !== numeros[i - 1] + 1) {
        gaps.push({ esperado: numeros[i - 1] + 1, encontrado: numeros[i] });
      }
    }
    
    if (gaps.length > 0) {
      console.log(`\n⚠️  Gaps na numeração (${gaps.length}):`);
      gaps.slice(0, 10).forEach(g => console.log(`   Esperado ${g.esperado}, encontrado ${g.encontrado}`));
      if (gaps.length > 10) console.log(`   ... e mais ${gaps.length - 10}`);
    } else {
      console.log(`\n✅ Numeração sequencial sem gaps`);
    }

    // Salvar output se solicitado
    if (output) {
      const fs = await import('fs');
      const outputPath = resolve(process.cwd(), output);
      fs.writeFileSync(outputPath, JSON.stringify({
        metadata: {
          cnpj,
          ano,
          sequencial,
          totalItens: itens.length,
          tempoSegundos: elapsed,
          gaps: gaps.length,
          timestamp: new Date().toISOString(),
        },
        itens,
      }, null, 2));
      console.log(`\n💾 Resultado salvo em: ${outputPath}`);
    }

    if (itens.length === MAX) {
      console.warn(`\n⚠️  Atingiu limite MAX_ITEMS (${MAX}). Verifique se há mais itens.`);
      process.exit(1);
    }

  } catch (err) {
    console.error('\n❌ ERRO:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

main();
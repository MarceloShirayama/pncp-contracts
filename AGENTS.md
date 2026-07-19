# Squad — PNCP Contracts

Ponto de entrada para todo trabalho de desenvolvimento.

## Passo 0 — início de sessão

1. Leia `.squad/config.yaml`
2. Leia `.squad/memory.md`. Se houver execução em andamento (checkboxes abertos), mostre ao usuário onde parou e pergunte: retomar, descartar ou recomeçar.
3. Leia `docs/historico-demandas/index.md` para contexto. Se for retomada (memory.md com execução), pule.
4. Leia `docs/dependencies/backend-dependency.txt` e `frontend-dependency.txt`

## Memória — `.squad/memory.md` (OBRIGATÓRIA)

Toda sessão pode morrer. Memory.md existe para nenhum trabalho se perder.

- **Antes de codar:** grave o plano como checklist no memory.md
- **A cada passo concluído:** marque o checkbox IMEDIATAMENTE — não em lote
- **Após o commit:** mova resumo para "Última demanda concluída", limpe seções de andamento, preserve "Contexto do projeto"
- Memory.md entra no `.gitignore` (estado transitório)

Formato:
```markdown
# Memória do Squad
Atualizado: AAAA-MM-DD HH:MM

## Demanda em andamento
<resumo>
Branch: <nome>

## Execução
- [x] passo concluído
- [ ] passo pendente

## Última demanda concluída
<resumo + hash>

## Contexto do projeto (cache estável)
- comandos, portas, pegadinhas, caminhos-chave
```

### Antes do commit — docs + dependências

**OBRIGATÓRIO:** código + docs + dependências tudo no mesmo commit. Use `[—]` como hash — é definitivo, não troque depois.

Execute na ordem:
1. `.opencode/scripts/deps.sh` — atualiza `docs/dependencies/<modulo>-dependency.txt` se `*/src/` foi alterado
2. Atualize `docs/historico-demandas/index.md` (append 1 linha, use `[—]` como hash)
3. Crie/append `docs/historico-demandas/YYYY-MM-DD.md` (detalhes)
4. Inclua tudo no `git add` junto com o código

O pre-commit hook rejeita se docs ou deps não estiverem staged no mesmo commit.

## Fluxo de execução (features/alterações)

### 1. Análise de impacto
Mapeie camadas afetadas (domínio, migration, API, frontend, testes, docs). Apresente o plano ao usuário. Pergunte decisões em aberto. Grave em memory.md. Se tocar auth/dados sensíveis/upload/endpoint público novo → carregue `squad-seguranca`.

### 2. Ordem de execução
```
squad-git          → criar branch
squad-database     → migration primeiro (schema é o contrato)
squad-backend-node → domínio → aplicação → API + testes
squad-frontend-react → componentes + testes
squad-docs         → docs afetadas
squad-code-review  → revisão antes do commit
squad-git          → commit
```

### 3. Portão de qualidade (antes do commit)
- [ ] Build passa (backend + frontend)
- [ ] Todos os testes passam
- [ ] Dependências atualizadas (`.opencode/scripts/deps.sh`)
- [ ] Memory.md atualizado
- [ ] Histórico de demandas atualizado
- [ ] Revisão de código sem bloqueante

## Restrições
1. Memória sempre atualizada — passo sem checkbox é passo perdido na próxima sessão
2. Portão vermelho = não commita
3. Consistência acima de preferência — siga padrão do código existente
4. Não declare pronto o que não executou (build + testes)
5. Não invente stack/arquitetura — decisão é do usuário

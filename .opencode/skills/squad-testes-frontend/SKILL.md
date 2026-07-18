---
name: squad-testes-frontend
description: Estratégia e qualidade de testes frontend — o que, quanto e como testar componentes, formulários e integração com API.
---

# Squad — Testes de Frontend

## Filosofia
Teste o que o usuário vê e faz: encontra pelo label/role/texto, não por classe CSS ou estado interno.

Query priority: `getByRole` → `getByLabelText` → `getByText` → `getByTestId` (último caso).

## Estratégia
- **Componente**: maioria — tela com API mockada na rede (MSW)
- **Unidade pura**: hooks customizados, formatação, validadores — sem renderizar
- **E2E**: poucos — jornadas críticas com Playwright

## Contrato mínimo por mudança
- Toda tela de dados: loading + sucesso + erro + vazio
- Todo formulário: válido → payload correto; cada regra → mensagem visível; erro API → feedback
- Toda condição de exibição: testa os dois lados
- Bug corrigido: teste que reproduz antes e passa depois

## Mock de API
- Mock na rede (MSW) — exercita fetch/parse/erro do código real
- Não mock seu próprio service/hook — isso testa o mock
- Handler reflete contrato real da API

## Responsabilidade
- Esta skill: estratégia, queries, mock, estados obrigatórios
- Frontend skills: ferramentas + "teste junto com componente"
- Code-review: confere no diff

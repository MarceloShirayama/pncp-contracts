---
name: squad-testes-backend
description: Estratégia e qualidade de testes backend — o que, quanto e como testar. Use ao escrever/revisar testes ou quando testes existentes quebrarem.
---

# Squad — Testes de Backend

## Estratégia (pirâmide)
- **Unidade**: muitas — invariantes, regras de negócio, validators. Rápidos, sem IO.
- **Integração**: alguns — endpoint → caso de uso → banco real → resposta. Prova a fiação.
- Regra: se dá pra provar em unidade, não gaste integração.

## Contrato mínimo por mudança
- Invariante de domínio: caminho feliz + rejeitado
- Caso de uso: feliz + cada falha de negócio
- Endpoint novo/alterado: 1 teste integração com banco real (status + corpo)
- Bug corrigido: teste que reproduz ANTES e passa DEPOIS

## Dados e mocks
- Builders/Object Mother para entidades — teste mostra só o relevante
- Mock só fronteiras externas (gateway, email, relógio)
- Não mock repositório em teste de integração — banco real
- Prefira asserção de estado a asserção de interação
- Banco em teste: engine real no Docker, nunca substituto em memória

## Responsabilidade
- Esta skill: estratégia, profundidade, qualidade
- Backend skills: ferramentas + "teste junto com código"
- Code-review: confere no diff

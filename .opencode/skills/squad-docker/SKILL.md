---
name: squad-docker
description: Diagnóstico e operações Docker para ambiente de desenvolvimento. Sobe/para containers, diagnose de porta ocupada, compose.
---

# Squad — Docker

Premissa: o usuário não precisa saber comandos — você verifica, executa e explica.

## Passo 0 — Docker está rodando?
`docker version --format '{{.Server.Version}}'`. Se falhar, sobe o daemon conforme o SO.

## Operações
| Pedido | Comando |
|---|---|
| "sobe o banco" | `docker compose up -d` + confirmar `healthy` |
| "para tudo" | `docker compose down` (dados no volume, preservados) |
| "deu erro" | `docker compose logs --tail=100 <serviço>` |
| "entra no banco" | `docker compose exec db psql -U <user>` |

## Problemas comuns
- **Porta ocupada**: `lsof -i :<porta>` → achar ocupante, parar ou trocar porta externa
- **Container reiniciando**: `docker compose logs <serviço>` — env faltando ou volume incompatível
- **App não conecta**: do host é `localhost:<porta exposta>`, de container é nome do serviço
- **Disco**: `docker system df` antes de qualquer limpeza

## Restrições
1. Comando destrutivo (`down -v`, `volume rm`, `system prune`) só com confirmação
2. Tag de imagem fixada (`postgres:16.4`), nunca `latest`
3. Segredo real nunca em compose ou Dockerfile
4. Escopo: ambiente de desenvolvimento apenas

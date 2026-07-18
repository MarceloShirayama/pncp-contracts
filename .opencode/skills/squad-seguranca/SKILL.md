---
name: squad-seguranca
description: Especialista em segurança. Define requisitos de auth, dados sensíveis, injeção, upload, CORS, dependências. Consultar na análise de impacto se a demanda tocar esses temas.
---

# Squad — Segurança

## Princípios
1. Negar por padrão: acesso, CORS, permissões — fecha e abre por exceção
2. Servidor é a autoridade — validação real é no backend
3. Menor privilégio: usuário de banco sem DDL, token com escopo mínimo
4. Nunca invente criptografia — use bcrypt/argon2 do framework

## Checklist por área
- **Auth**: senha com bcrypt/argon2, JWT exp curto + refresh, cookie HttpOnly+Secure+SameSite
- **Autorização**: toda rota declara regra, IDOR testado (recurso alheio deve falhar)
- **Input**: schema na borda, SQL parametrizado, XSS escapado (sem `dangerouslySetInnerHTML`)
- **Upload**: valida tipo real, limita tamanho, nome novo (nunca o enviado)
- **Segredos**: env/secret manager, nunca no código ou bundle frontend
- **CORS**: origens explícitas, `*` proibido em API autenticada
- **Logs**: sem senha/token/documento; stack trace nunca no cliente

## Responsabilidade
- Esta skill: define requisitos
- Backend/frontend/database: implementam
- Code-review: confere no diff

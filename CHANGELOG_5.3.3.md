# MiraFriends Web 5.3.3

- Mantém a API de produção MiraServer 5.3.0 e todas as funcionalidades existentes.
- Verificação de conexão agora tenta `/health`, `/api/version` e `/healthz`, usando também o cabeçalho `X-MiraFriends-API-Version` quando necessário.
- Atualiza identificadores de cache do PWA e parâmetros dos scripts para evitar reutilização de recursos antigos.
- Nenhuma migração ou alteração no banco de dados. Nenhum arquivo do servidor foi alterado.

## Validação

- `node --check app.js`: aprovado.
- Integridade dos ZIPs de origem: aprovada.
- Teste de login real no domínio de produção: pendente, pois requer requisição de navegador com CORS e credenciais válidas.

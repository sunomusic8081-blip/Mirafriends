# Relatório de integração — MiraFriends Web 5.3.4 + MiraServer API 5.3.0

## Arquivos de origem

O frontend foi reconstruído a partir das três partes recebidas (100 + 100 + 28 arquivos). As partes compartilham a mesma raiz e foram mescladas sem descartar arquivos. O servidor foi atualizado no mesmo pacote backend enviado, sem criar um segundo serviço.

## Contratos e compatibilidade

O servidor contido no ZIP anuncia `API_VERSION = 5.3.0`, e os dois clientes verificam essa versão. Alguns documentos históricos citam contrato 3.0.0; o código efetivamente entregue é 5.3.0, que mantém o fluxo de autenticação e os recursos anteriores. A URL da API permaneceu `https://mirafriends-big-update.onrender.com`; `https://mirasite.onrender.com` é a origem do site e deve constar em `CORS_ORIGINS`.

## Correções feitas

- Pool PostgreSQL: host, porta, usuário, senha e nome do banco agora são extraídos explicitamente da `DATABASE_URL`. O código não depende de `PGHOST` ou `PGDATABASE` herdados do Render para escolher o destino do banco.
- Validação PostgreSQL: protocolos inválidos, URL incompleta e host de exemplo como `base` são recusados antes da tentativa de DNS.
- TLS: SSL fica habilitado e com validação do certificado por padrão; só é desabilitado quando `PGSSLMODE=disable` estiver explicitamente configurado.
- Diagnóstico: logs mostram código de erro e destino (host, porta, banco, SSL e tamanho do pool), nunca usuário, senha ou URL completa.
- Utilitário `promote-admin.js`: usa o mesmo parser de URL e o mesmo destino do servidor.
- CORS: quando `CORS_ORIGINS` não existe, o backend adota uma lista restrita que inclui o site informado e origens locais/WebView conhecidas; quando a variável é configurada, ela continua sendo a fonte de verdade.
- MiraGames 3D: modelos de personagens articulados, expressões faciais, animação de caminhada, detalhes próprios dos cenários, saída X em tela integral e Escape para sair.

## Sistemas preservados

O pacote mantém os módulos presentes no material original: autenticação e sessão, perfis, MiraCode/Miraculous, amigos, solicitações, publicações, comentários, Stories, Vídeos, mensagens privadas e grupos, notificações, Push opcional, Kwamis, equipes, eventos, chamadas/WebRTC, MiraDM e administração, jogos offline/online, uploads e mídia. A existência do código/rota foi conferida; isso não substitui ensaios funcionais contra dados e contas reais.

## Testes realmente executados

- `npm run check`: aprovado.
- `npm test`: aprovado, incluindo testes novos de configuração PostgreSQL, verificações estáticas de rotas/schema/permissões e pipeline de mídia.
- `node --check` dos scripts frontend `app.js`, `MiraDM__app.js` e `miragames-3d.js`: aprovado.
- Conferência das referências locais da página inicial: aprovada.

## Testes não executados

Não foi possível instalar as dependências via `npm install` dentro do limite de execução do ambiente. Portanto, não foi iniciado o processo Express/Socket.IO. Também não houve acesso às variáveis privadas do Render, ao Neon, a contas de teste, nem a um navegador Android/WebGL. Cadastro/login real, migrações no banco real, endpoints autenticados, Socket.IO em produção, Push, upload real e a renderização visual em aparelho continuam pendentes de validação após o deploy. O ZIP não afirma que esses testes remotos foram realizados.

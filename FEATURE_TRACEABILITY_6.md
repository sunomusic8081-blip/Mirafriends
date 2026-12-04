# MiraFriends Revolution 6.0 — matriz de rastreabilidade frontend

Fonte: arquivos originais 5.3.4 recebidos nesta conversa. Status significa evidência no código-fonte, não aprovação de teste funcional remoto.

| Área | Evidência identificada | Status da auditoria | Observação |
|---|---|---|---|
| Autenticação | `auth-screen`, `auth-form`, sessão e configuração da API | Presente no cliente | Login/cadastro dependem do servidor central; não testados contra produção. |
| Seleção de Miraculous | seletor visual, 19 hotspots, grade e imagens por joia | Presente | Símbolos, Kwamis e wallpapers originais preservados. |
| Feed social | `view-home`, compositor e listas de publicação | Presente no cliente | Depende da API; requer teste de integração. |
| Explorar e busca | `view-explore`, formulários de busca | Presente no cliente | Busca remota não foi testada. |
| MiraStorys | `view-stories`, formulário e visualizador | Presente no cliente | Persistência/expiração exigem backend e banco ativos. |
| MiraVídeos | `view-videos`, formulário e pré-visualização | Presente no cliente | Upload e reprodução remota não foram testados. |
| Eventos | `view-events`, formulário de evento | Presente no cliente | Requer API e autorização. |
| Amigos | `view-friends`, busca e solicitações | Presente no cliente | Amizades e regras são aplicadas pelo backend. |
| Mensagens | `view-messages` e cliente MiraDM | Presente no cliente | Tempo real e mídia exigem testes em dispositivos e rede real. |
| Kwamis | `view-companion`, chat, cuidado e widget flutuante | Presente no cliente | IA externa opcional; fallback local precisa ser identificado como local. |
| Mirax | controles de chat/perfil e painel administrativo | Presente no cliente | Sistema separado dos Kwamis. |
| Curiosidades | `view-curiosidades` | Presente no cliente | Origem dos conteúdos e atualização dependem do runtime existente. |
| MiraGames | `view-games`, 6 experiências 3D | Parcial | Ver limitações no `MIRAGAMES_3D_UPDATE.md`. |
| Notificações | `view-notifications` | Presente no cliente | Push externo depende de VAPID, navegador e permissão. |
| Perfil | `view-profile`, edição e backup | Presente no cliente | Backup e edição remotos exigem teste de integração. |
| MiraDM | cliente independente e retorno integrado | Presente no cliente | Sessão administrativa derivada do backend, não é autorização apenas visual. |
| Administração | painel com 10 views: overview, users, labels, official, mirax, reports, holders, games, calls, audit | Presente no cliente | O servidor verifica os cargos em cada rota. |
| Temas | `miraculous-themes.css` | Presente | Camada visual 6.0 é aditiva e não remove as 19 paletas. |
| PWA | manifest, service worker, ícones | Presente | Cache renomeado para release 6.0; validação de instalação em aparelho pendente. |
| Câmera e uploads | compositor com câmera, captura, gravação e capa | Presente no cliente | Permissões, formatos e upload real não foram ensaiados. |
| Chamadas | overlay de chamada e controles de mídia | Presente no cliente | Sinalização não é prova de mídia WebRTC funcionando em toda rede. |

## Inventário quantitativo extraído

- Página principal: 304 IDs, 16 formulários, 201 botões, 12 views (`home`, `explore`, `stories`, `videos`, `events`, `friends`, `messages`, `companion`, `curiosidades`, `games`, `notifications`, `profile`).
- MiraDM: 51 IDs, 3 formulários e 17 botões.
- Painel MiraDM: 58 IDs, 3 formulários, 15 botões e 10 views administrativas.
- Mídia do catálogo: 19 símbolos, 19 imagens de Kwami, 19 wallpapers, 38 imagens decorativas e 20 ilustrações de alimentos.

## Não encontrado como implementação completa nos arquivos recebidos

Módulos citados em backlog/histórico que não devem ser considerados entregues nesta release: MiraGroups completo, MiraPages, MiraArchive, MiraProfile Studio completo, MiraWiki e MiraBoard. A camada de UI 6.0 não cria essas funcionalidades.

A extração detalhada de todos os IDs, formulários, botões e títulos está em `DOM_INVENTORY.json`. A lista de arquivos de mídia, tamanhos e SHA-256 está em `ASSET_INVENTORY.json`.

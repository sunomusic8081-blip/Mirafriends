# MiraFriends Revolution 6.0 — pacote frontend compatível

## O que este pacote contém

Este frontend é derivado dos três ZIPs enviados de MiraFriends Web 5.3.4. Os 230 arquivos de origem foram reunidos na mesma raiz, sem colisões ou substituição de recursos. Foram acrescentados a camada visual `revolution-6.css`, metadados de build e acessibilidade `revolution-6.js`, refinamentos de MiraDM e documentos de auditoria.

**Importante:** este pacote é uma evolução visual e de compatibilidade sobre o runtime 5.3.4. O núcleo de navegação e recursos continua no `app.js` original; o MiraDM e os mundos 3D continuam nos seus runtimes originais. Não é uma reescrita integral dos módulos de frontend. Isso evita afirmar uma migração funcional que ainda não aconteceu e evita quebrar IDs/contratos consumidos pelos scripts antigos.

## Estrutura de uso

Os arquivos permanecem na raiz do site, como exigido pelo pacote original e pelo `sw.js`. O nome `assets__...` faz parte dos caminhos de mídia esperados pelos scripts e folhas de estilo originais; não renomeie esses arquivos sem atualizar todas as referências.

- `index.html`: shell social principal, mantendo as 12 views e os contratos de DOM existentes.
- `app.js`: lógica principal e consumo da API 5.3.0.
- `miragames-3d.js` / `miragames-3d.css`: biblioteca e seis mundos 3D.
- `MiraDM__index.html`, `MiraDM__app.js`, `MiraDM__app.css`: cliente MiraDM independente.
- `MiraDM__admin__index.html`: painel administrativo MiraDM com dez áreas.
- `miraculous-themes.css`: temas cromáticos originais.
- `revolution-6.css`: camada visual adicional, mobile-first e com suporte a redução de movimento.
- `revolution-6.js`: identificação da release e pequenos reforços acessíveis, sem substituir os controladores legados.

## Compatibilidade

- Build do frontend: `6.0.0`.
- Contrato de API aceito: `5.3.0`.
- API configurada no arquivo original `mf-cloud-config.js`; não inserir chaves ou credenciais nesse arquivo.
- O MiraFriends e o MiraDM compartilham a API central existente.

## Publicação no site existente

1. Faça backup dos arquivos atualmente publicados.
2. Extraia todas as partes deste frontend para **a mesma raiz**, mantendo os caminhos dos arquivos dentro dos ZIPs.
3. Publique os arquivos no mesmo site/serviço estático já utilizado.
4. Confirme que `mf-cloud-config.js` aponta para a URL Render correta e que a origem do site está na allowlist `CORS_ORIGINS` do servidor.
5. Abra o app e confirme `/health` e `/api/version` antes de testar login e recursos autenticados.
6. Teste também a página MiraDM e o painel administrativo com uma conta de homologação autorizada.

## Testes executados nesta preparação

- Sintaxe JS (`node --check`) de `app.js`, `miragames-3d.js`, `MiraDM__app.js`, `kwami-local.js`, `ui-enhancements.js` e `revolution-6.js`.
- Integridade dos ZIPs de entrada e união sem colisões: aprovada.
- Conferência estática de 304 IDs no HTML principal, 16 formulários e 12 destinos de navegação; MiraDM: 51 IDs e 3 formulários; painel: 58 IDs, 3 formulários e 10 views.
- Conferência de 19 conjuntos de símbolo/Kwami/wallpaper.

Não foram executados testes de navegador real, Android/iOS, câmera, WebGL, chamadas com mídia, cadastro/login contra banco remoto ou sessão administrativa de produção.

## Limitações conhecidas herdadas

O documento original `MIRAGAMES_3D_UPDATE.md` reconhece que os cinco mundos além de Paris Life ainda não possuem gameplay específico completo; Paris Life também não contém todos os sistemas de mapa, interiores, rotina, lojas e inventário do plano original. A cena 3D usa geometria procedural, não modelos GLB/GLTF prontos. O release 6.0 visual não transforma essas limitações em recursos concluídos.

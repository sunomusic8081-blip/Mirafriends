# Release notes — MiraFriends Revolution 6.0

- Atualizada a identificação do build frontend para 6.0.0.
- Mantido o contrato de API 5.3.0 para compatibilidade com o MiraServer 5.3.2 e clientes já publicados.
- Adicionada nova camada visual `revolution-6.css` com refinamento de superfícies, foco acessível, responsividade e respeito a `prefers-reduced-motion`.
- Adicionado `revolution-6.js` para informar release/contrato em `window.MF_REVOLUTION` e refletir preferência de movimento reduzido.
- Aplicado refinamento visual adicional ao MiraDM e painel administrativo, sem alterar seus IDs funcionais.
- Atualizado o nome do cache do service worker para evitar reaproveitamento automático da shell 5.3.4.
- Mantidos os recursos originais e nomes dos arquivos `assets__...` para evitar quebra de caminhos.

Esta release não declara a reescrita completa dos módulos legados. A documentação de rastreabilidade registra os itens confirmados e as pendências herdadas.

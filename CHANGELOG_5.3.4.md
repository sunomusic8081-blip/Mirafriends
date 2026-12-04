# MiraFriends Web 5.3.4

- Mantém a API central configurada em `https://mirafriends-big-update.onrender.com`, com o backend fornecido identificado como API 5.3.0.
- Atualiza a identificação e o cache do PWA para que o navegador não reutilize a versão anterior dos recursos.
- Reconstrói os personagens das experiências 3D com modelos articulados e detalhes faciais, roupas, cabelos e animação de caminhada.
- Adiciona detalhes arquitetônicos e elementos próprios aos mundos de Paris, Templo, Academia e Ilha.
- Mantém os seis jogos 3D e seus objetivos/progresso local.
- Mantém a tela de jogo em viewport integral, adiciona botão X de saída e suporte à tecla Escape.
- Adiciona tratamento para indisponibilidade do WebGL em aparelhos/navegadores sem suporte.

## Validação local

- `node --check app.js`: aprovado.
- `node --check miragames-3d.js`: aprovado.
- `node --check MiraDM__app.js`: aprovado.
- Conferência de referências locais da página inicial: aprovada.
- O uso gráfico dos mundos não foi executado em um navegador Android/WebGL neste ambiente.

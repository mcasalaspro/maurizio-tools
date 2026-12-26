# maurizio-tools

Ferramentas e experimentos de uso pessoal: https://mcasalaspro.github.io/maurizio-tools/

- `calibrador-dpi/`: Calibrador de DPI
- `speed-chess/`: Speed Chess, com ranking
- `fita-de-mobius/`: Fita de Möbius em 3D
- `placas-de-chladni/`: Placas de Chladni

Para publicar mudanças, dê dois cliques em `publicar-no-github.bat`.
Toda página leva `<meta name="robots" content="noindex, nofollow">` para não aparecer no Google.

## Ranking geral do Speed Chess (opcional)

Sem configurar nada, o ranking fica guardado só no navegador de quem joga. Para ter um ranking único de todos:

1. Crie uma planilha no Google e abra Extensões > Apps Script.
2. Apague o que estiver lá, cole `speed-chess/apps-script/Codigo.gs` e salve.
3. Implantar > Nova implantação > App da Web. Executar como: Eu. Quem pode acessar: Qualquer pessoa.
4. Autorize e copie o endereço que termina em `/exec`.
5. Cole entre as aspas de `RANKING_URL`, no começo de `speed-chess/ranking.js`, e publique.

Os nomes ficam visíveis para quem abrir o jogo. Para apagar alguém, apague a linha na planilha.

## Créditos

Peças de xadrez: Colin M. L. Burnett (Wikimedia Commons, CC BY-SA 3.0). three.js e html2canvas: licença MIT.

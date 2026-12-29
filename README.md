# Site do AL-RORA

Site do AL-RORA, time de fut7: https://vitorghedin19.github.io/al-rora-site/

![Abertura do site](docs/abertura.webp)

HTML, CSS e JavaScript puros, sem instalar nada. O GitHub Pages publica a partir da `main`.

## O que tem

- Próximo jogo e a agenda em uma faixa, com filtro de casa, fora e datas livres.
- **Ver o ano inteiro**: jogos marcados e datas livres juntos, mês a mês. Tocar em uma data livre abre o WhatsApp com a mensagem pronta.
- Elenco, resultados, conquistas, galeria e apoiadores.

![Agenda completa, mês a mês](docs/agenda.webp)

## O que se atualiza sozinho
Próximo jogo, agenda, datas livres, resultados, artilharia, assistências, craques e elenco vêm do TeamPlay, o app de agenda do time
(`AGENDA` em `script.js`), em cerca de um minuto. Se ele estiver fora do ar, o site mostra a cópia de `reserva.js`.

## O que se muda aqui
- **Foto de jogador:** `img/atletas`, fundo transparente, e o nome em `FOTOS` no `script.js`.
- **Galeria:** foto em `img/galeria` e uma linha em `index.html`.
- **Conquista:** copie o bloco `conquista` em `index.html`.
- **Apoiador:** logo em `img/apoio` e uma linha em `index.html`, com a cor de fundo da logo.
- **Cores:** no começo do `style.css` (`--noite`, `--marinho`, `--ouro`).
- **Abertura:** `abertura-largo` (computador) e `abertura-alto` (celular). As versões `-frente` são o recorte do time que fica na frente do nome.

## Ver no computador
Na pasta do site, rode `python3 -m http.server 8090` e abra http://localhost:8090.

## Ao mudar `style.css`, `script.js` ou `reserva.js`
Troque o número depois de `?v=` nas linhas deles em `index.html` (pode ser a data). Sem isso, quem já visitou o site continua com a versão antiga por uns minutos.

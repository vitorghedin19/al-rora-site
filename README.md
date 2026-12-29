# Site do AL-RORA

Site do AL-RORA, time de fut7, com a agenda sempre em dia. No ar em https://vitorghedin19.github.io/al-rora-site/

![Abertura do site](docs/abertura.webp)

## O que tem

- **Jogos:** contagem para o próximo jogo e a agenda, com filtro de casa, fora e datas livres.
- **Ano inteiro:** jogos marcados e datas livres juntos, mês a mês. Tocar em uma data livre abre o WhatsApp com a mensagem pronta.
- **Elenco:** os jogadores em um carrossel, com filtro por posição.
- **O time:** resultados, conquistas, galeria e apoiadores.

![Agenda completa, mês a mês](docs/agenda.webp)

## Como se atualiza

A agenda, os resultados, o elenco, os gols, as assistências e os craques vêm do TeamPlay, o app de agenda do time. O que muda lá aparece aqui em cerca de um minuto. Se o app estiver fora do ar, o site mostra a última cópia guardada em `reserva.js`.

## Tecnologia

HTML, CSS e JavaScript puros, publicados pelo GitHub Pages.

## Rodar no computador

```bash
python3 -m http.server 8090
```

Abra http://localhost:8090.

Como trocar fotos, logos e cores: [docs/manutencao.md](docs/manutencao.md).

# AL-RORA — Site Oficial

Site institucional completo, construído em HTML5 + CSS3 + JavaScript puro
(sem frameworks), a partir do conteúdo real do site atual do clube
(`https://sites.google.com/view/al-rora`).

## Como abrir

Basta abrir `index.html` no navegador, ou usar a extensão **Live Server**
no VS Code (clique direito em `index.html` → "Open with Live Server").

Estrutura:
```
/index.html
/style.css
/script.js
/assets/images/   ← pasta pronta para receber as fotos reais
```

## O que já está com dados reais do clube

- Nome, cidade (Içara – SC), fundação (2025) e slogan
  ("Mais que um time, uma família.")
- Texto institucional (seção "O Time")
- Instagram real: `@al_rora26`
- WhatsApp real (via link `contate.me`)
- Elenco completo com nomes e posições reais (13 atletas)
- Comissão técnica real: Geovane (Técnico), Diego (Auxiliar),
  Leandro (Preparador Físico)
- Apoiadores reais: Aurora Material de Construção, SkynetTalk,
  TGR Elemento Sólar
- Um marco real na história: participação no Campeonato Agrovilla 2026

## O que está marcado como editável (não foi inventado)

Procure por `[...]`, comentários `<!-- editar -->` ou o texto **"editar"**
no HTML — eles indicam:

- Números de camisa dos jogadores (`.player-number`, hoje com `--`)
- Fotos dos jogadores, comissão e time (hoje com iniciais/ícones —
  troque o bloco `.player-photo` / `.about-image-placeholder` por
  `<img>` apontando para `assets/images/...`)
- Estatísticas do clube ainda não informadas (títulos, competições)
- Linha do tempo (anos futuros em branco)
- Conquistas/troféus (estrutura pronta, sem dados inventados)
- Próximo jogo e últimos resultados
- Notícias (títulos de exemplo do próprio briefing, resumos editáveis)
- E-mail de contato

## Como adicionar fotos reais

1. Salve as imagens em `assets/images/` com os nomes sugeridos nos
   comentários do `index.html` (`hero.jpg`, `team.jpg`, `player-01.jpg`,
   `gallery-01.jpg` etc.).
2. Troque o `div` de placeholder pela tag `<img>` correspondente, ou
   simplesmente adicione `background-image: url('assets/images/hero.jpg');`
   na classe indicada em `style.css` (`.hero-bg-image`, `.about-image-placeholder`
   etc. — cada uma tem um comentário indicando onde).

## Formulário de contato

É apenas visual (projeto front-end). Está pronto para ser conectado a um
serviço como **Formspree**, **EmailJS** ou um backend próprio — a lógica
de envio fica em `script.js`, na função do `contact-form`.

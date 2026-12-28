/* AL-RORA: a agenda, os resultados e o elenco vêm do TeamPlay. Aqui não precisa mudar nada a cada jogo. */
const AGENDA = 'https://teamplay.vitor-ghedin19.workers.dev/api/publico'
const WHATSAPP = '5548998112131'
/* Nome no TeamPlay e foto em img/atletas. Quem não está aqui aparece só com o número. */
const FOTOS = { Girlao: 'guilherme', Ghedin: 'gabriel', Vitor: 'vitor', Kelvyn: 'kelvyn', Kelvin: 'kelvin', Ramires: 'ramires', Kauan: 'kauan', Kaike: 'kaike', Evandro: 'evandro', Cauan: 'cauan' }
const CAPITAO = 'Ramires'
/* Aparecem até sair o primeiro resultado lançado na agenda. */
const RESULTADOS_2026 = [
  { adversario: 'The Strongest 4ª Linha', nos: 4, eles: 8 },
  { adversario: 'Cataúcho FC', nos: 4, eles: 6 },
  { adversario: 'Mercenários FC', nos: 3, eles: 4 },
]

const $ = (id) => document.getElementById(id)
/** Cria um elemento. O texto entra sempre como texto, nunca como HTML. */
function el(tag, props = {}, ...filhos) {
  const e = Object.assign(document.createElement(tag), props)
  e.append(...filhos.filter((f) => f !== null && f !== undefined && f !== ''))
  return e
}
const dia = (iso) => new Date(iso + 'T12:00:00')
const escrever = (iso, o) => dia(iso).toLocaleDateString('pt-BR', o)
const zap = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
const onde = (j) => [j.hora && `às ${j.hora}`, j.local].filter(Boolean).join(', ')
const hoje = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })

function mostrar(d) {
  const h = hoje()
  const agenda = d.agenda.filter((j) => j.data >= h)
  const p = agenda[0]
  const caixa = $('proximo')
  caixa.replaceChildren(caixa.querySelector('h2'))
  if (p) {
    const dias = Math.round((dia(p.data) - dia(h)) / 86400000)
    const falta = dias === 0 ? 'É hoje' : dias === 1 ? 'É amanhã' : `Faltam ${dias} dias`
    caixa.append(
      el('p', { className: 'rival', textContent: p.adversario }),
      el('p', { className: 'quando' }, el('strong', { textContent: escrever(p.data, { weekday: 'long', day: 'numeric', month: 'long' }) }), `, ${p.casa ? 'em casa' : 'fora de casa'}${onde(p) ? ', ' + onde(p) : ''}`),
      el('p', { textContent: falta }),
    )
  } else caixa.append(el('p', { className: 'rival', textContent: 'Em breve' }))

  const linha = (j) =>
    el('li', {},
      el('time', { dateTime: j.data }, el('b', { textContent: escrever(j.data, { day: '2-digit' }) }), escrever(j.data, { month: 'long' })),
      el('div', {}, el('strong', { textContent: j.adversario }), onde(j) ? el('small', { textContent: onde(j) }) : null),
      el('span', { className: j.casa ? 'local casa' : 'local', textContent: j.casa ? 'Em casa' : 'Fora' }),
    )
  const botao = $('ver-agenda')
  let tudo = false
  const pintar = () => {
    $('agenda').replaceChildren(...(tudo ? agenda : agenda.slice(0, 6)).map(linha))
    botao.hidden = agenda.length <= 6
    botao.textContent = tudo ? 'Mostrar menos' : `Ver os ${agenda.length} jogos`
  }
  botao.onclick = () => ((tudo = !tudo), pintar())
  pintar()
  if (!agenda.length) $('agenda').append(el('li', {}, 'Nenhum jogo marcado por enquanto.'))

  const livres = d.livres.filter((j) => j.data >= h)
  $('livres').hidden = !livres.length
  $('lista-livres').replaceChildren(
    ...livres.map((j) => {
      const quando = escrever(j.data, { day: 'numeric', month: 'long' })
      return el('li', {}, el('a', { href: zap(`Olá, AL-RORA! Vi no site que o dia ${escrever(j.data, { day: '2-digit', month: '2-digit', year: 'numeric' })} está livre. Bora marcar um jogo?`), target: '_blank', rel: 'noopener' }, el('div', {}, el('b', { textContent: quando }), j.casa ? ', em casa' : ', fora'), el('span', { textContent: 'Marcar jogo' })))
    }),
  )

  const jogou = d.resultados.length > 0
  $('t-resultados').textContent = jogou ? 'Resultados' : 'Últimos resultados de 2026'
  $('resultados').replaceChildren(
    ...(jogou ? d.resultados.slice(0, 6) : RESULTADOS_2026).map((j) => {
      const gols = (j.gols ?? []).map((g) => g.nome + (g.total > 1 ? ` (${g.total})` : '')).join(', ')
      const extra = [j.data && escrever(j.data, { day: 'numeric', month: 'long' }), gols && `Gols: ${gols}`, j.craque?.length && `Craque: ${j.craque.join(' e ')}`].filter(Boolean).join('. ')
      return el('li', {}, el('span', { textContent: 'AL-RORA' }), el('span', { className: 'placar', textContent: `${j.nos} x ${j.eles}` }), el('span', { textContent: j.adversario }), extra ? el('span', { className: 'extra', textContent: extra }) : null)
    }),
  )
  $('campanha').hidden = !jogou
  $('destaques').hidden = !jogou
  if (jogou) {
    const c = d.campanha
    $('campanha').replaceChildren(el('dl', { className: 'campanha' }, ...[['Jogos', c.jogos], ['Vitórias', c.vitorias], ['Empates', c.empates], ['Derrotas', c.derrotas], ['Gols marcados', c.golsPro], ['Aproveitamento', c.aproveitamento + '%']].map(([t, v]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: v })))))
    $('destaques').replaceChildren(...[['Artilharia', d.artilharia], ['Assistências', d.assistencias], ['Craque do jogo', d.craques]].filter((x) => x[1].length).map(([t, l]) => el('div', {}, el('h3', { textContent: t }), el('ol', {}, ...l.slice(0, 5).map((x) => el('li', {}, el('span', { textContent: x.nome }), el('b', { textContent: x.total })))))))
  }

  if (d.elenco?.length)
    $('lista-elenco').replaceChildren(
      ...d.elenco.map((j) => {
        const f = Object.hasOwn(FOTOS, j.nome) && FOTOS[j.nome]
        return el('li', { className: 'atleta' },
          el('div', { className: f ? 'retrato' : 'retrato sem-foto' }, el('b', { textContent: j.numero ?? '' }), f ? el('img', { src: `img/atletas/${f}.webp`, alt: '', loading: 'lazy' }) : null),
          el('p', {}, el('strong', { textContent: j.nome }), el('span', { textContent: [j.posicao, j.nome === CAPITAO && 'capitão'].filter(Boolean).join(', ') })),
        )
      }),
    )
  if (h < '2028' && agenda.length > 1) $('linha-2027').textContent = `${agenda.length} jogos marcados, em casa e fora.`
}

mostrar(window.RESERVA)
fetch(AGENDA, { signal: AbortSignal.timeout?.(8000) })
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((d) => mostrar({ ...d, elenco: d.elenco ?? window.RESERVA.elenco }))
  .catch(() => {}) // sem a agenda no ar, fica a cópia de reserva

/* Menu do celular */
const menu = $('menu')
const abrir = $('abrir-menu')
const trocar = (a) => {
  menu.classList.toggle('aberto', a)
  abrir.setAttribute('aria-expanded', a)
  abrir.textContent = a ? 'Fechar' : 'Menu'
}
abrir.onclick = () => trocar(!menu.classList.contains('aberto'))
menu.onclick = (e) => e.target.closest('a') && trocar(false)

/* Fotos ampliadas */
const fotos = [...document.querySelectorAll('#fotos button')]
let atual = 0
const ver = (i) => {
  atual = (i + fotos.length) % fotos.length
  const f = fotos[atual].querySelector('img')
  $('visor-foto').src = f.src
  $('visor-foto').alt = f.alt
  $('visor-legenda').textContent = fotos[atual].dataset.legenda
  if (!$('visor').open) $('visor').showModal()
}
fotos.forEach((b, i) => (b.onclick = () => ver(i)))
$('visor-antes').onclick = () => ver(atual - 1)
$('visor-depois').onclick = () => ver(atual + 1)
$('visor-fechar').onclick = () => $('visor').close()
$('visor').onclick = (e) => e.target === $('visor') && $('visor').close()
$('visor').onkeydown = (e) => {
  if (e.key === 'ArrowLeft') ver(atual - 1)
  if (e.key === 'ArrowRight') ver(atual + 1)
}

/* Contato: abre o WhatsApp com a mensagem pronta */
$('formulario').onsubmit = (e) => {
  e.preventDefault()
  window.open(zap(`Olá, AL-RORA! Aqui é ${$('f-nome').value.trim()}.\n\n${$('f-mensagem').value.trim()}`), '_blank', 'noopener')
}

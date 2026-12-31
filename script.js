/* AL-RORA: a agenda, os resultados e o elenco vêm do TeamPlay. Aqui não precisa mudar nada a cada jogo. */
const AGENDA = 'https://teamplay.vitor-ghedin19.workers.dev/api/publico'
const WHATSAPP = '5548998112131'
/* Nome no TeamPlay e foto em img/atletas. Quem não está aqui aparece com a camisa. */
const FOTOS = { Girlao: 'guilherme', Ghedin: 'gabriel', Vitor: 'vitor', Kelvyn: 'kelvyn', Kelvin: 'kelvin', Ramires: 'ramires', Kauan: 'kauan', Kaike: 'kaike', Evandro: 'evandro', Cauan: 'cauan' }
const CAPITAO = 'Ramires'
/* Aparecem até sair o primeiro resultado lançado na agenda. */
const RESULTADOS_2026 = [
  { data: '2026-12-12', adversario: 'Estação City', nos: 0, eles: 2 },
  { data: '2026-11-28', adversario: 'Ousadia & Alegria', nos: 5, eles: 7 },
  { data: '2026-11-21', adversario: 'Baianos FC', nos: 9, eles: 9 },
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
  if (p) {
    const dias = Math.round((dia(p.data) - dia(h)) / 86400000)
    caixa.replaceChildren(
      el('p', { className: 'dias' }, el('b', { textContent: dias || 'Hoje' }), dias ? (dias === 1 ? 'dia' : 'dias') : 'é dia de jogo'),
      el('div', {}, el('p', { className: 'rival' }, el('span', { textContent: 'AL-RORA x ' }), p.adversario), el('p', { className: 'quando', textContent: `${comeco(escrever(p.data, { weekday: 'long', day: 'numeric', month: 'long' }))}, ${p.casa ? 'em casa' : 'fora de casa'}${onde(p) ? ', ' + onde(p) : ''}` })),
      el('a', { className: 'botao', href: '#jogos', textContent: 'Ver os jogos' }),
    )
  } else caixa.replaceChildren(el('div', {}, el('p', { className: 'rival', textContent: 'Próximo jogo em breve' })))

  todosJogos = [...agenda, ...d.livres.filter((j) => j.data >= h)].sort((a, b) => a.data.localeCompare(b.data))
  pintarFaixa(tipoJogo)

  const jogou = d.resultados.length > 0
  $('t-resultados').textContent = jogou ? 'Resultados' : 'Últimos jogos de 2026'
  $('resultados').replaceChildren(
    ...(jogou ? d.resultados.slice(0, 6) : RESULTADOS_2026).map((j) => {
      const gols = (j.gols ?? []).map((g) => g.nome + (g.total > 1 ? ` (${g.total})` : '')).join(', ')
      const extra = [j.data && escrever(j.data, { day: 'numeric', month: 'long' }), gols && `Gols: ${gols}`, j.craque?.length && `Craque: ${j.craque.join(' e ')}`].filter(Boolean).join('. ')
      return el('li', {}, el('span', { className: 'placar', textContent: `${j.nos} x ${j.eles}` }), el('span', { textContent: j.adversario }), extra ? el('span', { className: 'extra', textContent: extra }) : null)
    }),
  )
  $('campanha').hidden = !jogou
  $('destaques').hidden = !jogou
  if (jogou) {
    const c = d.campanha
    $('campanha').replaceChildren(el('dl', { className: 'campanha' }, ...[['Jogos', c.jogos], ['Vitórias', c.vitorias], ['Empates', c.empates], ['Derrotas', c.derrotas], ['Gols marcados', c.golsPro], ['Aproveitamento', c.aproveitamento + '%']].map(([t, v]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: v })))))
    $('destaques').replaceChildren(...[['Artilharia', d.artilharia], ['Assistências', d.assistencias], ['Craque do jogo', d.craques]].filter((x) => x[1].length).map(([t, l]) => el('div', {}, el('h3', { textContent: t }), el('ol', {}, ...l.slice(0, 5).map((x) => el('li', {}, el('span', { textContent: x.nome }), el('b', { textContent: x.total })))))))
  }

  proximoJogo = p
  montarElenco(d.elenco ?? [])
  if (h < '2028' && agenda.length > 1) $('linha-2027').textContent = `${agenda.length} jogos marcados, em casa e fora.`
}

/* ===== Jogos: uma faixa só, com as datas livres no meio ===== */
const comeco = (t) => t[0].toUpperCase() + t.slice(1)
const TIPOS = [['Todos', () => true], ['Em casa', (j) => j.adversario && j.casa], ['Fora', (j) => j.adversario && !j.casa], ['Datas livres', (j) => !j.adversario]]
let todosJogos = []
const pedirData = (j) => zap(`Olá, AL-RORA! Vi no site que o dia ${escrever(j.data, { day: '2-digit', month: '2-digit', year: 'numeric' })} está livre. Bora marcar um jogo?`)
let tipoJogo = 0
function pintarFaixa(t) {
  tipoJogo = t
  $('filtros-jogos').replaceChildren(...TIPOS.map(([nome], i) => el('button', { type: 'button', textContent: nome, ariaPressed: String(i === t), onclick: () => (pintarFaixa(i), $('filtros-jogos').children[i].focus({ preventScroll: true })) })))
  const l = todosJogos.filter(TIPOS[t][1])
  $('faixa').replaceChildren(
    ...l.map((j) => {
      const data = el('time', { dateTime: j.data }, el('b', { textContent: escrever(j.data, { day: '2-digit' }) }), escrever(j.data, { month: 'long' }))
      if (j.adversario) return el('li', {}, el('div', { className: j.casa ? 'tile casa' : 'tile' }, data, el('strong', { textContent: j.adversario }), el('span', { textContent: [j.casa ? 'Em casa' : 'Fora', onde(j)].filter(Boolean).join(', ') })))
      return el('li', {}, el('a', { className: 'tile livre', href: pedirData(j), target: '_blank', rel: 'noopener' }, data, el('strong', { textContent: j.casa ? 'Livre, em casa' : 'Livre, fora' }), el('span', { textContent: 'Marcar jogo' })))
    }),
  )
  pintarAno()
  if (!l.length) $('faixa').append(el('li', { className: 'vazio', textContent: 'Nada marcado por aqui ainda.' }))
  $('faixa').scrollLeft = 0
}
/** Todas as datas que faltam, marcadas e livres, mês a mês. */
function pintarAno() {
  const livres = todosJogos.filter((j) => !j.adversario).length
  $('ano-resumo').textContent = `${todosJogos.length - livres} jogos marcados e ${livres} ${livres === 1 ? 'data livre' : 'datas livres'}. Toque em uma data livre para marcar.`
  $('meses').replaceChildren(
    ...[...new Set(todosJogos.map((j) => j.data.slice(0, 7)))].map((m) =>
      el('section', {},
        el('h3', { textContent: comeco(escrever(m + '-01', { month: 'long' })) }),
        el('ol', {}, ...todosJogos.filter((j) => j.data.startsWith(m)).map((j) => {
          const partes = [el('b', { textContent: j.data.slice(8) }), el('strong', { textContent: j.adversario || 'Livre, marcar' }), el('span', { textContent: j.casa ? 'Casa' : 'Fora' })]
          return el('li', { className: j.casa ? 'casa' : '' }, j.adversario ? el('div', {}, ...partes) : el('a', { href: pedirData(j), target: '_blank', rel: 'noopener' }, ...partes))
        })))),
  )
}
$('abrir-ano').onclick = () => ($('ano').showModal(), ($('ano').scrollTop = 0), (document.body.style.overflow = 'hidden'))
$('fechar-ano').onclick = () => $('ano').close()
$('ano').onclose = () => (document.body.style.overflow = '')
const correr = (n) => $('faixa').scrollBy({ left: n * $('faixa').clientWidth * 0.8, behavior: calmo.matches ? 'auto' : 'smooth' })
$('jogos-antes').onclick = () => correr(-1)
$('jogos-depois').onclick = () => correr(1)

/* ===== Elenco ===== */
const COMISSAO = [
  { nome: 'Geovane', posicao: 'Técnico', foto: 'comissao-geovane', comissao: true },
  { nome: 'Diego', posicao: 'Auxiliar técnico', foto: 'comissao-diego', comissao: true },
]
const GRUPOS = [['Todos', () => true], ['Goleiros', /goleiro/i], ['Defesa', /zagueiro/i], ['Alas', /ala\b/i], ['Meio', /meio|volante/i], ['Ataque', /atacante/i], ['Comissão', null]]
const calmo = matchMedia('(prefers-reduced-motion: reduce)')
let proximoJogo = null
let elenco = []
let visiveis = []
let foco = 0
let grupo = 0

const svg = (html) => {
  const t = document.createElement('template')
  t.innerHTML = html
  return t.content.firstChild
}
const desenhoEscudo = () => svg('<svg class="escudo" viewBox="0 0 300 380" aria-hidden="true"><path d="M150 0C240 0 300 60 300 150 300 250 230 320 150 380 70 320 0 250 0 150 0 60 60 0 150 0Z"/><path class="faixas" d="M8 104H292V116H8ZM4 124H296V136H4ZM1 144H299V149H1ZM0 156H300V159H0ZM110 6H122V346H110ZM130 2H142V368H130ZM150 0H154V380H150Z"/></svg>')
/** Quem ainda não tem foto recortada aparece com a camisa. */
function retrato(j) {
  if (j.foto) return el('img', { src: `img/atletas/${j.foto}.webp`, alt: '', draggable: false })
  const s = svg('<svg class="camisa" viewBox="0 0 240 250" aria-hidden="true"><path d="M82 8 22 34 4 104l42 12v126h148V116l42-12-18-70-60-26c-8 22-68 22-76 0Z"/><text x="120" y="172"></text></svg>')
  s.querySelector('text').textContent = j.numero ?? ''
  return s
}
const chave = (j) => j.nome + (j.numero ?? '') + !!j.comissao

function montarElenco(lista) {
  const antes = visiveis[foco] && chave(visiveis[foco])
  elenco = [...lista.map((j) => ({ ...j, foto: Object.hasOwn(FOTOS, j.nome) ? FOTOS[j.nome] : null })), ...COMISSAO]
  const inicio = elenco.findIndex((j) => (antes ? chave(j) === antes : j.nome === CAPITAO))
  filtrar(grupo, elenco[Math.max(inicio, 0)])
}
function filtrar(g, querido) {
  grupo = g
  const r = GRUPOS[g][1]
  visiveis = elenco.filter((j) => (r === null ? j.comissao : !j.comissao && (r instanceof RegExp ? r.test(j.posicao) : true)))
  foco = Math.max(0, visiveis.findIndex((j) => querido && chave(j) === chave(querido)))
  $('filtros').replaceChildren(...GRUPOS.map(([t], i) => el('button', { type: 'button', textContent: t, ariaPressed: String(i === g), onclick: () => (filtrar(i), $('filtros').children[i].focus()) })))
  $('cartas').replaceChildren(
    ...visiveis.map((j, i) =>
      el('li', { className: 'carta' },
        el('button', { type: 'button', ariaLabel: `Ver a ficha: ${j.nome}, ${j.posicao}`, onclick: () => !arrastou && (i === foco ? abrirFicha() : irPara(i)) },
          desenhoEscudo(), el('div', { className: 'pessoa' }, retrato(j)), j.foto && j.numero !== undefined && j.numero !== null ? el('span', { className: 'numero', textContent: j.numero }) : null, el('span', { className: 'nome-carta', textContent: j.nome }))),
    ),
  )
  $('camisas').hidden = r === null
  $('camisas').replaceChildren(...visiveis.map((j, i) => el('button', { type: 'button', textContent: j.numero ?? '–', ariaLabel: `Camisa ${j.numero ?? ''}, ${j.nome}`, onclick: () => irPara(i) })))
  posicionar()
}
function posicionar() {
  const n = visiveis.length
  ;[...$('cartas').children].forEach((c, i) => {
    let d = i - foco
    // Com bastante gente, a fila dá a volta
    if (n > 7) d = ((d + n + Math.floor(n / 2)) % n) - Math.floor(n / 2)
    c.style.setProperty('--d', d)
    c.style.setProperty('--a', Math.min(Math.abs(d), 4))
    c.classList.toggle('no-centro', d === 0)
    c.classList.toggle('longe', Math.abs(d) > 3)
    c.firstChild.tabIndex = d === 0 ? 0 : -1
    c.firstChild.style.cssText = ''
  })
  ;[...$('camisas').children].forEach((b, i) => (b.ariaPressed = String(i === foco)))
  const j = visiveis[foco]
  $('em-foco').textContent = j ? [j.posicao, !j.comissao && j.nome === CAPITAO && 'capitão'].filter(Boolean).join(', ') : ''
}
const irPara = (i) => ((foco = (i + visiveis.length) % visiveis.length), posicionar())

function preencherFicha() {
  const j = visiveis[foco]
  $('ficha-posicao').textContent = [j.posicao, !j.comissao && j.nome === CAPITAO && 'capitão'].filter(Boolean).join(', ')
  $('ficha-nome').textContent = j.nome
  $('ficha-numeros').hidden = !!j.comissao
  $('ficha-numeros').replaceChildren(...(j.comissao ? [] : [['Jogos', j.jogos], ['Gols', j.gols], ['Assistências', j.assistencias], ['Craque do jogo', j.craque]].map(([t, v]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: v ?? 0 })))))
  const p = proximoJogo
  $('ficha-jogo').replaceChildren(...(p ? [j.jogos || j.comissao ? 'Próximo jogo' : 'A temporada 2027 começa em', el('strong', { textContent: `${escrever(p.data, { day: 'numeric', month: 'long' })}, contra ${p.adversario}` })] : []))
  $('ficha-foto').replaceChildren(...(j.foto && j.numero ? [el('b', { textContent: j.numero, ariaHidden: 'true' })] : []), retrato(j))
}
/** A foto cresce do cartão até a ficha, quando o navegador sabe fazer isso. */
function comTransicao(mudar) {
  const foto = () => document.querySelector('.no-centro .pessoa img')
  if (!document.startViewTransition || calmo.matches) return mudar()
  const abrindo = !$('ficha').open
  if (abrindo && foto()) foto().style.viewTransitionName = 'jogador'
  const t = document.startViewTransition(() => {
    if (abrindo && foto()) foto().style.viewTransitionName = ''
    mudar()
    if (!abrindo && foto()) foto().style.viewTransitionName = 'jogador'
  })
  t.finished.finally(() => foto() && (foto().style.viewTransitionName = ''))
}
const abrirFicha = () => comTransicao(() => (preencherFicha(), $('ficha').showModal(), (document.body.style.overflow = 'hidden')))
const fecharFicha = () => comTransicao(() => $('ficha').close())
const outraFicha = (n) => (irPara(foco + n), preencherFicha())
$('ficha').onclose = () => {
  document.body.style.overflow = ''
  document.querySelector('.no-centro button')?.focus({ preventScroll: true })
}
$('ficha').oncancel = (e) => {
  e.preventDefault()
  fecharFicha()
}
$('ficha-fechar').onclick = fecharFicha
$('ficha-antes').onclick = () => outraFicha(-1)
$('ficha-depois').onclick = () => outraFicha(1)
$('ficha').onkeydown = (e) => {
  if (e.key === 'ArrowLeft') outraFicha(-1)
  if (e.key === 'ArrowRight') outraFicha(1)
}
$('ver-ficha').onclick = () => abrirFicha()
$('carta-antes').onclick = () => irPara(foco - 1)
$('carta-depois').onclick = () => irPara(foco + 1)

/* Arrastar com o dedo ou o mouse, setas do teclado e inclinação com o mouse */
let arrastou = false
let inicioX = null
const palco = $('palco')
palco.onpointerdown = (e) => {
  inicioX = e.clientX
  arrastou = false
}
palco.onpointermove = (e) => {
  if (e.pointerType !== 'mouse' || calmo.matches) return
  const b = document.querySelector('.no-centro button')
  const r = b?.parentElement.getBoundingClientRect()
  if (!r) return
  const dentro = e.clientX > r.left && e.clientX < r.right
  b.style.setProperty('--ry', dentro ? `${((e.clientX - r.left) / r.width - 0.5) * 26}deg` : '0deg')
  b.style.setProperty('--rx', dentro ? `${(0.5 - (e.clientY - r.top) / r.height) * 14}deg` : '0deg')
}
palco.onpointerleave = () => document.querySelector('.no-centro button')?.style.removeProperty('--ry')
window.addEventListener('pointerup', (e) => {
  if (inicioX === null) return
  const dx = e.clientX - inicioX
  inicioX = null
  if (Math.abs(dx) < 40) return
  arrastou = true
  irPara(foco + (dx < 0 ? 1 : -1))
  setTimeout(() => (arrastou = false), 0)
})
window.addEventListener('pointercancel', () => (inicioX = null))
palco.onkeydown = (e) => {
  const n = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
  if (!n) return
  irPara(foco + n)
  document.querySelector('.no-centro button').focus({ preventScroll: true })
}

mostrar(window.RESERVA)
fetch(AGENDA, { signal: AbortSignal.timeout?.(8000) })
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((d) => mostrar({ ...d, elenco: d.elenco ?? window.RESERVA.elenco }))
  .catch(() => {}) // sem a agenda no ar, fica a cópia de reserva

/* O topo fica marinho depois da abertura */
const pintarTopo = () => document.querySelector('.topo').classList.toggle('solido', scrollY > 40)
addEventListener('scroll', pintarTopo, { passive: true })
pintarTopo()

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
  if (!$('visor').open) { $('visor').showModal(); $('visor').focus() }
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

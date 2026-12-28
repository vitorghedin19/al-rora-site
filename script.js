/* AL-RORA: a agenda, os resultados e o elenco vêm do TeamPlay. Aqui não precisa mudar nada a cada jogo. */
const AGENDA = 'https://teamplay.vitor-ghedin19.workers.dev/api/publico'
const WHATSAPP = '5548998112131'
/* Nome no TeamPlay e foto em img/atletas. Quem não está aqui aparece com a camisa. */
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

  proximoJogo = p
  montarElenco(d.elenco ?? [])
  if (h < '2028' && agenda.length > 1) $('linha-2027').textContent = `${agenda.length} jogos marcados, em casa e fora.`
}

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

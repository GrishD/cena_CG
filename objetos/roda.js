import * as THREE from 'three'
import { criaCilindro } from './cilindro.js'

// proporcoes do dente, em fracao do raio exterior
// Altura do dente em unidades, nao em fracao do raio: assim o dente e
// igual em todas as rodas, em vez de encolher com as mais pequenas.
const ALTURA_DENTE = 0.42
const FRACAO_FURO = 0.06 // furo do eixo

// Reflexo escuro e pouco concentrado: superficie mate, como na referencia.
// Com specular igual a cor da roda, o metal ficava lustroso de mais.
const BRILHO_COR = 0x1e1e1e
const BRILHO = 8

// Raio por dente. Tem de ser igual em todas as rodas, senao os dentes saem
// de tamanhos diferentes e as rodas nao engrenam. Por isso o raio nao se
// passa: calcula-se daqui.
const MODULO = 0.125

// Ponto de marca: cilindro achatado em cima da roda, fora do centro.
// Entra como filho da roda, por isso acompanha-a ao mover e ao girar.
const PONTO_ESPESSURA = 0.06
const PONTO_FRACAO_RAIO = 0.6 // distancia ao eixo, em fracao do raio

// Braco motor: pilar preto ao centro, barra por cima e pino na ponta.
// Tambem entra como filho da roda, por isso gira com ela.
const BRACO_PILAR_RAIO = 0.13
const BRACO_PILAR_SALIENCIA = 0.1 // quanto o pilar assoma acima da barra
const BRACO_ALTURA_BARRA = 0.65 // altura da barra acima da roda
const BRACO_BARRA_LARGURA = 0.22
const BRACO_BARRA_ESPESSURA = 0.12
const BRACO_PINO_RAIO = 0.12
const BRACO_PINO_COMPRIMENTO = 0.75
const BRACO_PINO_SALIENCIA = 0.08 // quanto assoma acima da barra

// reparticao do passo angular de cada dente: sobe, topo, desce, vale.
// Dente estreito e vale largo, como na referencia: topo 30%, vale 46%.
const SOBE = 0.12
const TOPO = 0.42
const DESCE = 0.54

// Contorno 2D esticado em espessura com ExtrudeGeometry.
export function criaRoda({
  x,
  y,
  z,
  dentes = 20,
  espessura = 0.4,
  cor = 0xc9a227,
  pontoCor,
  braco,
}) {
  const raio = MODULO * dentes

  const roda = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilDentado({ dentes, raio }), {
      depth: espessura,
      bevelEnabled: false, // dentes de aresta viva
    }),
    new THREE.MeshPhongMaterial({
      color: cor,
      specular: BRILHO_COR,
      shininess: BRILHO,
    }),
  )

  roda.rotation.x = -Math.PI / 2 // deitar: a espessura passa a crescer em Y
  roda.position.set(x, y, z)
  roda.castShadow = true
  roda.receiveShadow = true

  if (pontoCor !== undefined) {
    roda.add(criaPonto({ raio, espessura, cor: pontoCor }))
  }
  if (braco !== undefined) {
    roda.add(criaBraco({ espessura, ...braco }))
  }

  return roda
}

// O raio nao se passa a criaRoda, sai dos dentes. Quem precisar dele ca fora
// (para posicionar coisas em cima da roda) pede-o aqui, em vez de o repetir.
export function calculaRaioRoda({ dentes }) {
  return MODULO * dentes
}

// Raio do furo do eixo. Serve de bitola para os pontos de cor.
export function calculaRaioFuro({ dentes }) {
  return calculaRaioRoda({ dentes }) * FRACAO_FURO
}

// Pilar + barra + pino, no referencial da roda (plano XY, espessura em Z).
// O angulo mede-se a partir do ponto de cor, que esta em 0.
function criaBraco({
  espessura,
  raioPino,
  angulo = 0,
  corBarra = 0xe8e8e8, // branco
  corPilar = 0x6a6a6e, // cinzento escuro, nao preto
  corPino = 0xe8e8e8, // branco, como a barra
}) {
  const grupo = new THREE.Group()
  const material = (cor) =>
    new THREE.MeshPhongMaterial({ color: cor, specular: BRILHO_COR, shininess: BRILHO })

  // A barra fica a esta altura; o pilar atravessa-a e assoma por cima.
  const zBarra = espessura + BRACO_ALTURA_BARRA + BRACO_BARRA_ESPESSURA / 2
  const topoPilar = zBarra + BRACO_BARRA_ESPESSURA / 2 + BRACO_PILAR_SALIENCIA

  // pilar central: da face de cima da roda ate acima da barra
  const alturaPilar = topoPilar - espessura
  const pilar = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_PILAR_RAIO,
    altura: alturaPilar,
    cor: corPilar,
    reageALuz: true,
  })
  pilar.rotation.x = Math.PI / 2
  pilar.position.set(0, 0, espessura)
  grupo.add(pilar)

  // barra, do eixo ate ao pino
  const barra = new THREE.Mesh(
    new THREE.BoxGeometry(raioPino, BRACO_BARRA_LARGURA, BRACO_BARRA_ESPESSURA),
    material(corBarra),
  )
  barra.position.set(raioPino / 2, 0, zBarra)
  grupo.add(barra)

  // pino na ponta: atravessa a barra, assoma por cima e desce ate
  // ao plano da roda de Genebra
  const topoPino =
    zBarra + BRACO_BARRA_ESPESSURA / 2 + BRACO_PINO_SALIENCIA
  const pino = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_PINO_RAIO,
    altura: BRACO_PINO_COMPRIMENTO,
    cor: corPino,
    reageALuz: true,
  })
  pino.rotation.x = Math.PI / 2
  pino.position.set(raioPino, 0, topoPino - BRACO_PINO_COMPRIMENTO)
  grupo.add(pino)

  for (const peca of grupo.children) peca.castShadow = true
  grupo.rotation.z = angulo

  return grupo
}

// No referencial da roda, o plano dela e o XY e a espessura cresce em Z.
// Por isso o cilindro do ponto leva rotacao em X para o eixo dele ficar
// em Z, e assenta na face de cima, em z = espessura.
function criaPonto({ raio, espessura, cor }) {
  const ponto = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: raio * FRACAO_FURO, // do tamanho do furo do eixo
    altura: PONTO_ESPESSURA,
    cor,
    reageALuz: true,
  })
  // o criaCilindro cria-o ao longo do Y, com a base na origem; aqui o
  // eixo tem de ficar em Z, e a base assenta na face de cima da roda
  ponto.rotation.x = Math.PI / 2
  ponto.position.set(raio * PONTO_FRACAO_RAIO, 0, espessura)
  return ponto
}

// Contorno fechado, quatro pontos por dente: da-lhe forma de trapezio.
function desenhaPerfilDentado({ dentes, raio }) {
  const perfil = new THREE.Shape()
  const raioRaiz = raio - ALTURA_DENTE
  const passo = (Math.PI * 2) / dentes // angulo de cada dente

  for (let i = 0; i < dentes; i++) {
    const base = i * passo
    juntaPonto({ perfil, raio: raioRaiz, angulo: base, primeiro: i === 0 })
    juntaPonto({ perfil, raio, angulo: base + passo * SOBE })
    juntaPonto({ perfil, raio, angulo: base + passo * TOPO })
    juntaPonto({ perfil, raio: raioRaiz, angulo: base + passo * DESCE })
  }
  perfil.closePath()

  // sentido contrario ao do contorno: e assim que o three ve um buraco
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

function juntaPonto({ perfil, raio, angulo, primeiro = false }) {
  const px = Math.cos(angulo) * raio
  const py = Math.sin(angulo) * raio
  if (primeiro) perfil.moveTo(px, py)
  else perfil.lineTo(px, py)
}

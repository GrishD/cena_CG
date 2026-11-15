import * as THREE from 'three'
import { criaCilindro } from './cilindro.js'
import { criaParalelepipedo } from './paralelepipedo.js'
import { MARCA_RAIO, MARCA_ESPESSURA } from '../marca.js'

// altura do dente em unidades (e nao em fracao do raio): igual em todas as rodas
const ALTURA_DENTE = 0.46
const FRACAO_FURO = 0.06 // furo do eixo

// phong das rodas: reflexo fraco e concentrado
const RODA_BRILHO_COR = 0x2e2e2e
const RODA_BRILHO = 80

// latao: metal polido, nao espelho
const LATAO_METALICO = 0.85
const LATAO_RUGOSIDADE = 0.35

// aco/aluminio acetinado: metal de rugosidade media
const ACO_METALICO = 0.9
const ACO_RUGOSIDADE = 0.5

// pecas do braco: reflexo escuro
const BRILHO_COR = 0x1e1e1e
const BRILHO = 8

/*
 * marca: cilindro achatado em cima da roda, alinhado com o dente 0. folga ao topo do dente = fixa +
 * fracao * raio (mistura que varia pouco entre rodas de raios diferentes).
 */
const MARCA_FOLGA_FIXA = 0.6
const MARCA_FOLGA_FRACAO_RAIO = 0.12

// bandeirinha: haste preta com uma barra branca e vermelha, ao lado da marca
const BANDEIRA_AFASTAMENTO = 0.2 // da marca, para o lado dos dentes
const BANDEIRA_RAIO_HASTE = 0.05
const BANDEIRA_ALTURA_HASTE = 0.5
const BANDEIRA_COMPRIMENTO = 0.9 // metade de cada cor
const BANDEIRA_LARGURA = 0.32
const BANDEIRA_ESPESSURA = 0.08
const BANDEIRA_COR_HASTE = 0x1a1a1a
const BANDEIRA_COR_BRANCA = 0xf4f4f4
const BANDEIRA_COR_VERMELHA = 0xe8674c

// braco motor: pilar ao centro, barra por cima e pino na ponta
const BRACO_PILAR_RAIO = 0.13
// cabeca do pilar: disco achatado em cima da barra
const BRACO_CABECA_RAIO = 0.18
const BRACO_CABECA_ESPESSURA = 0.08
const BRACO_ALTURA_BARRA = 0.85 // altura da barra acima da roda
const BRACO_BARRA_LARGURA = 0.22
const BRACO_BARRA_ESPESSURA = 0.12
// quanto a barra passa do pilar para tras
const BRACO_BARRA_RECUO = 0.4
// metade da largura das ranhuras da genebra: o pino cabe nelas
const BRACO_PINO_RAIO = 0.13

/*
 * reparticao do passo de cada dente: sobe, topo, desce, vale. a base (61%) e mais estreita que o
 * vale; o topo (31%) mais estreito que a base, com flancos de 15%. sobe e topo ficam simetricos em
 * torno do centro da base.
 */
const SOBE = 0.15
const TOPO = 0.46
const DESCE = 0.61

export function criaRoda({
  x,
  y,
  z,
  dentes = 20,
  raio,
  espessura = 0.4,
  cor = 0xc9a227,
  pontoCor,
  braco,
  bandeira = false,
  latao = false,
  aco = false,
  rotacaoYGraus = 0,
}) {
  const roda = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilDentado({ dentes, raio }), {
      depth: espessura,
      bevelEnabled: false, // dentes de aresta viva
    }),
    criaMaterial({ cor, latao, aco }),
  )

  /*
   * deitar a roda: a rotacao pedida e em torno do eixo vertical, e vai para o z local (o que fica
   * vertical depois de deitar; a ordem xyz aplica o z primeiro)
   */
  roda.rotation.x = -Math.PI / 2
  roda.rotation.z = (rotacaoYGraus * Math.PI) / 180 // o three usa radianos
  roda.position.set(x, y, z)
  roda.userData = { dentes, fase: roda.rotation.z } // para a animacao
  // sem sombras: na referencia so os postes e a esfera as projetam

  if (pontoCor !== undefined) {
    roda.add(criaPonto({ dentes, raio, espessura, cor: pontoCor }))
  }
  if (bandeira) {
    const pecaBandeira = criaBandeira({ dentes, raio, espessura })
    roda.add(pecaBandeira)
    roda.userData.bandeira = pecaBandeira // para a animacao
  }
  if (braco !== undefined) {
    roda.add(criaBraco({ dentes, espessura, ...braco }))
    // para a animacao da genebra saber onde fica o pino
    roda.userData.braco = {
      raio: braco.raioPino,
      angulo:
        calculaAnguloDente0({ dentes }) + ((braco.anguloGraus ?? 0) * Math.PI) / 180,
    }
  }

  return roda
}

/*
 * haste ao lado da marca, junto ao dente 0, com a barra centrada nela, ao longo do eixo x da roda:
 * metade branca, metade vermelha
 */
function criaBandeira({ dentes, raio, espessura }) {
  const bandeira = new THREE.Group()
  const anguloDente = calculaAnguloDente0({ dentes })
  const distancia =
    raio -
    (MARCA_FOLGA_FIXA + MARCA_FOLGA_FRACAO_RAIO * raio) +
    BANDEIRA_AFASTAMENTO
  bandeira.position.set(
    Math.cos(anguloDente) * distancia,
    Math.sin(anguloDente) * distancia,
    espessura,
  )

  const haste = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BANDEIRA_RAIO_HASTE,
    altura: BANDEIRA_ALTURA_HASTE,
    material: criaMaterialDifuso({ cor: BANDEIRA_COR_HASTE }),
  })
  haste.rotation.x = Math.PI / 2 // o eixo passa de y para z
  bandeira.add(haste)

  const meio = BANDEIRA_COMPRIMENTO / 2
  for (const { cor, x } of [
    { cor: BANDEIRA_COR_BRANCA, x: -meio / 2 },
    { cor: BANDEIRA_COR_VERMELHA, x: meio / 2 },
  ]) {
    const metade = criaParalelepipedo({
      x,
      y: 0,
      z: 0,
      largura: meio,
      altura: BANDEIRA_ESPESSURA, // vira-se para z logo a seguir
      profundidade: BANDEIRA_LARGURA,
      cor,
    })
    metade.rotation.x = Math.PI / 2
    metade.position.z = BANDEIRA_ALTURA_HASTE
    bandeira.add(metade)
  }

  return bandeira
}

// centro do topo do dente 0, em radianos: onde fica a marca de cor
function calculaAnguloDente0({ dentes }) {
  return ((2 * Math.PI) / dentes) * ((SOBE + TOPO) / 2)
}

/*
 * pilar, barra e pino. o angulo mede-se em graus a partir da marca (dente 0): positivo para os
 * dentes seguintes, negativo para os anteriores.
 */
function criaBraco({
  dentes,
  espessura,
  raioPino,
  alturaFundoPino, // z do fundo do pino, a partir da base da roda
  anguloGraus = 0,
  corBarra = 0xe8e8e8, // branco
  corPilar = 0x6a6a6e,
  corPino = 0xe8e8e8,
}) {
  const grupo = new THREE.Group()
  const material = (cor) =>
    new THREE.MeshPhongMaterial({ color: cor, specular: BRILHO_COR, shininess: BRILHO })

  // o pilar sobe ate ao topo da barra e a cabeca assenta por cima
  const zBarra = espessura + BRACO_ALTURA_BARRA + BRACO_BARRA_ESPESSURA / 2
  const topoBarra = zBarra + BRACO_BARRA_ESPESSURA / 2
  const topoPilar = topoBarra + BRACO_CABECA_ESPESSURA

  // pilar central: da face de cima da roda ate ao topo da barra
  const pilar = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_PILAR_RAIO,
    altura: topoBarra - espessura,
    material: material(corPilar),
  })
  pilar.rotation.x = Math.PI / 2
  pilar.position.set(0, 0, espessura)
  grupo.add(pilar)

  const cabeca = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_CABECA_RAIO,
    altura: BRACO_CABECA_ESPESSURA,
    material: material(corPilar),
  })
  cabeca.rotation.x = Math.PI / 2
  cabeca.position.set(0, 0, topoBarra)
  grupo.add(cabeca)

  // barra: do recuo, atras do pilar, ate ao pino
  const barra = new THREE.Mesh(
    new THREE.BoxGeometry(
      raioPino + BRACO_BARRA_RECUO,
      BRACO_BARRA_LARGURA,
      BRACO_BARRA_ESPESSURA,
    ),
    material(corBarra),
  )
  barra.position.set((raioPino - BRACO_BARRA_RECUO) / 2, 0, zBarra)
  grupo.add(barra)

  // pino: da face de cima da barra ate alturaFundoPino, logo abaixo da genebra
  const topoPino = topoBarra
  const comprimentoPino = topoBarra - alturaFundoPino
  const pino = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_PINO_RAIO,
    altura: comprimentoPino,
    material: material(corPino),
  })
  pino.rotation.x = Math.PI / 2
  pino.position.set(raioPino, 0, topoPino - comprimentoPino)
  grupo.add(pino)

  grupo.rotation.z =
    calculaAnguloDente0({ dentes }) + (anguloGraus * Math.PI) / 180

  return grupo
}

// a espessura da roda cresce em z: o cilindro roda em x e assenta na face de cima, em z = espessura
function criaPonto({ dentes, raio, espessura, cor }) {
  const ponto = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: MARCA_RAIO,
    altura: MARCA_ESPESSURA,
    material: criaMaterialDifuso({ cor }),
  })
  // alinhada com o dente 0 (o topo dele vai de sobe a topo do passo)
  const anguloDente = calculaAnguloDente0({ dentes })
  const distancia = raio - (MARCA_FOLGA_FIXA + MARCA_FOLGA_FRACAO_RAIO * raio)

  // o criaCilindro cria-o ao longo do y: aqui o eixo tem de ficar em z
  ponto.rotation.x = Math.PI / 2
  ponto.position.set(
    Math.cos(anguloDente) * distancia,
    Math.sin(anguloDente) * distancia,
    espessura,
  )
  return ponto
}

// contorno fechado, quatro pontos por dente (trapezio)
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

  // sentido contrario ao do contorno: assim o three le um buraco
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

/*
 * phong por omissao. o latao e standard metalico: precisa do mapa de ambiente da cena, senao sai
 * preto.
 */
function criaMaterial({ cor, latao, aco }) {
  if (aco) {
    return new THREE.MeshStandardMaterial({
      color: cor,
      metalness: ACO_METALICO,
      roughness: ACO_RUGOSIDADE,
    })
  }
  if (latao) {
    return new THREE.MeshStandardMaterial({
      color: cor,
      metalness: LATAO_METALICO,
      roughness: LATAO_RUGOSIDADE,
    })
  }
  return new THREE.MeshPhongMaterial({
    color: cor,
    specular: RODA_BRILHO_COR,
    shininess: RODA_BRILHO,
  })
}

// lambert: as marcas e a haste nao tem brilho
function criaMaterialDifuso({ cor }) {
  return new THREE.MeshLambertMaterial({ color: cor })
}

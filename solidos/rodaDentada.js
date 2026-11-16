import * as THREE from 'three'
import {
  ACO_METALICO,
  ACO_RUGOSIDADE,
  BRACO_BRILHO,
  BRACO_BRILHO_COR,
  COR_RODAS_DOURADAS,
  COR_RODAS_PRATEADAS,
  ESPESSURA_RODAS_DENTADAS,
  LATAO_METALICO,
  LATAO_RUGOSIDADE,
  MARCA_ESPESSURA,
  MARCA_FRACAO_LUZ,
  MARCA_RAIO,
  RODA_FRACAO_EMISSIVA,
  RODA_ALTURA_DENTE,
} from '../cena.js'
import { criaCilindro } from './cilindro.js'
import { criaParalelepipedo } from './paralelepipedo.js'

const RODA_FRACAO_FURO = 0.06 // furo do eixo
/*
 * marca: cilindro achatado em cima da roda, alinhado com o dente 0. folga ao topo do dente = fixa +
 * fração * raio (mistura que varia pouco entre rodas de raios diferentes).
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
// braço motor: pilar ao centro, barra por cima e pino na ponta
const BRACO_COR_PILAR = 0x6a6a6e
const BRACO_COR_CLARA = 0xe8e8e8 // barra e pino
const BRACO_PILAR_RAIO = 0.13
// cabeça do pilar: disco achatado em cima da barra
const BRACO_CABECA_RAIO = 0.18
const BRACO_CABECA_ESPESSURA = 0.08
const BRACO_ALTURA_BARRA = 0.85 // altura da barra acima da roda
const BRACO_BARRA_LARGURA = 0.22
const BRACO_BARRA_ESPESSURA = 0.12
// quanto a barra passa do pilar para trás
const BRACO_BARRA_RECUO = 0.4
// metade da largura das ranhuras da genebra: o pino cabe nelas
const BRACO_PINO_RAIO = 0.13
/*
 * repartição do passo de cada dente: sobe, topo, desce, vale. a base (61%) é mais estreita que o
 * vale; o topo (31%) mais estreito que a base, com flancos de 15%. sobe e topo ficam simetricos em
 * torno do centro da base.
 */
const DENTE_SOBE = 0.15
const DENTE_TOPO = 0.46
const DENTE_DESCE = 0.61

export function criaRodaDentada({
  x,
  y,
  z,
  dentes,
  raio,
  espessura = ESPESSURA_RODAS_DENTADAS,
  latao, // latão dourado; sem isto, aço prateado
  cor = latao ? COR_RODAS_DOURADAS : COR_RODAS_PRATEADAS,
  rugosidade = latao ? LATAO_RUGOSIDADE : ACO_RUGOSIDADE,
  fracaoEmissiva = RODA_FRACAO_EMISSIVA,
  pontoCor,
  braco,
  bandeira,
  rotacaoYGraus,
}) {
  const roda = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilDentado({ dentes, raio }), {
      depth: espessura,
      bevelEnabled: false, // dentes de aresta viva
    }),
    // a extrusão tem dois grupos: as faces de cima e de baixo, e as paredes dos dentes
    [
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(cor).multiplyScalar(1 - fracaoEmissiva),
        emissive: new THREE.Color(cor).multiplyScalar(fracaoEmissiva),
        metalness: latao ? LATAO_METALICO : ACO_METALICO,
        roughness: rugosidade,
      }),
      new THREE.MeshStandardMaterial({
        color: cor,
        metalness: latao ? LATAO_METALICO : ACO_METALICO,
        roughness: rugosidade,
      }),
    ],
  )

  /*
   * deitar a roda: a rotação pedida é em torno do eixo vertical, e vai para o z local (o que fica
   * vertical depois de deitar; a ordem xyz aplica o z primeiro)
   */
  roda.rotation.x = -Math.PI / 2
  roda.rotation.z = (rotacaoYGraus * Math.PI) / 180 // o three usa radianos
  roda.position.set(x, y, z)
  roda.userData = { dentes, fase: roda.rotation.z } // para a animação
  // sem sombras: na referência só os postes e a esfera as projetam

  if (pontoCor !== undefined) {
    roda.add(criaPontoRodaDentada({ dentes, raio, espessura, cor: pontoCor }))
  }
  if (bandeira) {
    const pecaBandeira = criaBandeira({ dentes, raio, espessura })
    roda.add(pecaBandeira)
    roda.userData.bandeira = pecaBandeira // para a animação
  }
  if (braco !== undefined) {
    roda.add(criaBraco({ dentes, espessura, ...braco }))
    // para a animação da genebra saber onde fica o pino
    roda.userData.braco = {
      raio: braco.raioPino,
      angulo:
        calculaAnguloDente0({ dentes }) + (braco.anguloGraus * Math.PI) / 180,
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
    raio: BANDEIRA_RAIO_HASTE,
    altura: BANDEIRA_ALTURA_HASTE,
    material: new THREE.MeshLambertMaterial({ color: BANDEIRA_COR_HASTE }),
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
  return ((2 * Math.PI) / dentes) * ((DENTE_SOBE + DENTE_TOPO) / 2)
}

/*
 * pilar, barra e pino. o ângulo mede-se em graus a partir da marca (dente 0): positivo para os
 * dentes seguintes, negativo para os anteriores.
 */
function criaBraco({
  dentes,
  espessura,
  raioPino,
  alturaFundoPino, // z do fundo do pino, a partir da base da roda
  anguloGraus,
}) {
  const grupo = new THREE.Group()
  const material = (cor) =>
    new THREE.MeshPhongMaterial({ color: cor, specular: BRACO_BRILHO_COR, shininess: BRACO_BRILHO })

  // o pilar sobe até ao topo da barra e a cabeça assenta por cima
  const zBarra = espessura + BRACO_ALTURA_BARRA + BRACO_BARRA_ESPESSURA / 2
  const topoBarra = zBarra + BRACO_BARRA_ESPESSURA / 2
  const topoPilar = topoBarra + BRACO_CABECA_ESPESSURA

  // pilar central: da face de cima da roda até ao topo da barra
  const pilar = criaCilindro({
    raio: BRACO_PILAR_RAIO,
    altura: topoBarra - espessura,
    material: material(BRACO_COR_PILAR),
  })
  pilar.rotation.x = Math.PI / 2
  pilar.position.set(0, 0, espessura)
  grupo.add(pilar)

  const cabeca = criaCilindro({
    raio: BRACO_CABECA_RAIO,
    altura: BRACO_CABECA_ESPESSURA,
    material: material(BRACO_COR_PILAR),
  })
  cabeca.rotation.x = Math.PI / 2
  cabeca.position.set(0, 0, topoBarra)
  grupo.add(cabeca)

  // barra: do recuo, atrás do pilar, até ao pino
  const barra = new THREE.Mesh(
    new THREE.BoxGeometry(
      raioPino + BRACO_BARRA_RECUO,
      BRACO_BARRA_LARGURA,
      BRACO_BARRA_ESPESSURA,
    ),
    material(BRACO_COR_CLARA),
  )
  barra.position.set((raioPino - BRACO_BARRA_RECUO) / 2, 0, zBarra)
  grupo.add(barra)

  // pino: da face de cima da barra até alturaFundoPino, logo abaixo da genebra
  const topoPino = topoBarra
  const comprimentoPino = topoBarra - alturaFundoPino
  const pino = criaCilindro({
    raio: BRACO_PINO_RAIO,
    altura: comprimentoPino,
    material: material(BRACO_COR_CLARA),
  })
  pino.rotation.x = Math.PI / 2
  pino.position.set(raioPino, 0, topoPino - comprimentoPino)
  grupo.add(pino)

  grupo.rotation.z =
    calculaAnguloDente0({ dentes }) + (anguloGraus * Math.PI) / 180

  return grupo
}

// a espessura da roda cresce em z: o cilindro roda em x e assenta na face de cima, em z = espessura
function criaPontoRodaDentada({ dentes, raio, espessura, cor }) {
  const ponto = criaCilindro({
    raio: MARCA_RAIO,
    altura: MARCA_ESPESSURA,
    // lambert com parte da cor emissiva: a marca reage pouco à luz, para se distinguir na sombra
    material: new THREE.MeshLambertMaterial({
      color: new THREE.Color(cor).multiplyScalar(MARCA_FRACAO_LUZ),
      emissive: new THREE.Color(cor).multiplyScalar(1 - MARCA_FRACAO_LUZ),
    })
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
  const raioRaiz = raio - RODA_ALTURA_DENTE
  const passo = (Math.PI * 2) / dentes // ângulo de cada dente

  for (let i = 0; i < dentes; i++) {
    const base = i * passo
    juntaPontoRodaDentada({ perfil, raio: raioRaiz, angulo: base, primeiro: i === 0 })
    juntaPontoRodaDentada({ perfil, raio, angulo: base + passo * DENTE_SOBE })
    juntaPontoRodaDentada({ perfil, raio, angulo: base + passo * DENTE_TOPO })
    juntaPontoRodaDentada({ perfil, raio: raioRaiz, angulo: base + passo * DENTE_DESCE })
  }
  perfil.closePath()

  // sentido contrário ao do contorno: assim o three lê um buraco
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * RODA_FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

function juntaPontoRodaDentada({ perfil, raio, angulo, primeiro = false }) {
  const px = Math.cos(angulo) * raio
  const py = Math.sin(angulo) * raio
  if (primeiro) perfil.moveTo(px, py)
  else perfil.lineTo(px, py)
}

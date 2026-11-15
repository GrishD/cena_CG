import * as THREE from 'three'
import { criaCilindro } from './cilindro.js'
import { criaParalelepipedo } from './paralelepipedo.js'
import { MARCA_RAIO, MARCA_ESPESSURA } from '../marca.js'
import { criaMaterialAco } from '../materialAco.js'

// proporcoes do dente, em fracao do raio exterior
// Altura do dente em unidades, nao em fracao do raio: assim o dente e
// igual em todas as rodas, em vez de encolher com as mais pequenas.
const ALTURA_DENTE = 0.46
const FRACAO_FURO = 0.06 // furo do eixo

// Rodas metalicas, mas bacas: reflexo especular fraco e concentrado.
const RODA_BRILHO_COR = 0x2e2e2e
const RODA_BRILHO = 80

// Latao: metal polido, mas nao espelho.
const LATAO_METALICO = 0.85
const LATAO_RUGOSIDADE = 0.35

// Pecas pequenas do braco: reflexo escuro e pouco concentrado.
const BRILHO_COR = 0x1e1e1e
const BRILHO = 8

// Marca: cilindro achatado em cima da roda, alinhado com o dente 0.
// Entra como filho da roda, por isso acompanha-a ao mover e ao girar.
// Folga da marca ao topo do dente = FIXA + FRACAO * raio.
// Puramente proporcional ao raio, a folga varia 1.7x entre a roda maior e a
// mais pequena (o dente tem altura fixa, pesa mais numa roda pequena). Puramente
// fixa, e igual em todas. Esta mistura fica a meio: varia so 1.15x.
const MARCA_FOLGA_FIXA = 0.6
const MARCA_FOLGA_FRACAO_RAIO = 0.12

// Bandeirinha: haste preta fina com uma barra por cima, metade branca e metade
// vermelha, ao lado da marca. Filha da roda: gira com ela. As medidas vieram
// da referencia, em unidades da cena.
const BANDEIRA_AFASTAMENTO = 0.2 // da marca, para fora (para o lado dos dentes)
const BANDEIRA_RAIO_HASTE = 0.05
const BANDEIRA_ALTURA_HASTE = 0.5
const BANDEIRA_COMPRIMENTO = 0.9 // da barra, metade de cada cor
const BANDEIRA_LARGURA = 0.32
const BANDEIRA_ESPESSURA = 0.08
const BANDEIRA_COR_HASTE = 0x1a1a1a
const BANDEIRA_COR_BRANCA = 0xf4f4f4
const BANDEIRA_COR_VERMELHA = 0xe8674c

// Braco motor: pilar preto ao centro, barra por cima e pino na ponta.
// Tambem entra como filho da roda, por isso gira com ela.
const BRACO_PILAR_RAIO = 0.13
// Cabeca do pilar, como a de um prego: disco mais largo e achatado, pousado
// em cima da barra. Na referencia tem cerca do dobro da largura do pilar.
const BRACO_CABECA_RAIO = 0.18
const BRACO_CABECA_ESPESSURA = 0.08
const BRACO_ALTURA_BARRA = 0.85 // altura da barra acima da roda
const BRACO_BARRA_LARGURA = 0.22
const BRACO_BARRA_ESPESSURA = 0.12
// A barra passa um pouco do pilar para o lado de tras (o lado da roda de
// Genebra). Com 1.55 chegava a borda dela, que ficava a ~2.6 do eixo: era de
// mais, so se usa um quarto.
const BRACO_BARRA_RECUO = 0.4
// Metade da largura das ranhuras da Genebra (0.16 do raio 1.672, ver genebra.js):
// o pino cabe na ranhura sem folga nem aperto.
const BRACO_PINO_RAIO = 0.13

// Reparticao do passo angular de cada dente: sobe, topo, desce, vale.
// A base do dente (0 a DESCE, 61%) e um pouco mais estreita que o vale, para
// entrar nele com folga mas sem bailar. O topo e mais estreito que a base,
// por isso os flancos sao inclinados: topo 31%, flancos de 15% cada.
// SOBE e TOPO ficam simetricos em torno do centro da base, 30.5% do passo.
const SOBE = 0.15
const TOPO = 0.46
const DESCE = 0.61

// Contorno 2D esticado em espessura com ExtrudeGeometry.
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

  // Deitar a roda: a espessura passa a crescer em Y.
  //
  // A rotacao pedida e em torno do eixo vertical do mundo, mas aqui poe-se
  // no Z local — que e o que fica vertical depois de a roda ser deitada.
  // Com a ordem XYZ do three, o Z e aplicado primeiro: a roda gira no seu
  // proprio plano e so depois tomba.
  roda.rotation.x = -Math.PI / 2
  roda.rotation.z = (rotacaoYGraus * Math.PI) / 180 // o three usa radianos
  roda.position.set(x, y, z)
  roda.userData = { dentes, fase: roda.rotation.z } // para a animacao
  // sem sombras (castShadow e receiveShadow ficam em false, por omissao): na
  // referencia so os postes e a esfera as projetam, e so o chao as recebe

  if (pontoCor !== undefined) {
    roda.add(criaPonto({ dentes, raio, espessura, cor: pontoCor }))
  }
  if (bandeira) {
    const pecaBandeira = criaBandeira({ dentes, raio, espessura })
    roda.add(pecaBandeira)
    roda.userData.bandeira = pecaBandeira // para a animacao a rodar sobre si
  }
  if (braco !== undefined) {
    roda.add(criaBraco({ dentes, espessura, ...braco }))
    // para a animacao da Genebra saber onde fica o pino, em torno do eixo
    roda.userData.braco = {
      raio: braco.raioPino,
      angulo:
        calculaAnguloDente0({ dentes }) + ((braco.anguloGraus ?? 0) * Math.PI) / 180,
    }
  }

  return roda
}

// Haste e barra, no referencial da roda (plano XY, espessura em Z). A haste
// fica ao lado da marca, junto ao dente 0. A barra fica centrada na haste,
// ao longo do eixo X da roda (na referencia nao segue o raio): a metade
// branca de um lado, a vermelha do outro.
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
  haste.rotation.x = Math.PI / 2 // o eixo passa de Y para Z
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
      altura: BANDEIRA_ESPESSURA, // vira-se para Z logo a seguir
      profundidade: BANDEIRA_LARGURA,
      cor,
    })
    metade.rotation.x = Math.PI / 2
    metade.position.z = BANDEIRA_ALTURA_HASTE
    bandeira.add(metade)
  }

  return bandeira
}

// Centro do topo do dente 0, em radianos. E onde fica a marca de cor, e a
// partir daqui medem-se os dentes seguintes (positivo) e anteriores (negativo).
function calculaAnguloDente0({ dentes }) {
  return ((2 * Math.PI) / dentes) * ((SOBE + TOPO) / 2)
}

// Pilar + barra + pino, no referencial da roda (plano XY, espessura em Z).
// O angulo mede-se em graus a partir da marca, ou seja, do dente 0:
// positivo vai para os dentes seguintes, negativo para os anteriores.
function criaBraco({
  dentes,
  espessura,
  raioPino,
  alturaFundoPino, // z do fundo do pino, a partir da base da roda (como a barra)
  anguloGraus = 0,
  corBarra = 0xe8e8e8, // branco
  corPilar = 0x6a6a6e, // cinzento escuro, nao preto
  corPino = 0xe8e8e8, // branco, como a barra
}) {
  const grupo = new THREE.Group()
  const material = (cor) =>
    new THREE.MeshPhongMaterial({ color: cor, specular: BRILHO_COR, shininess: BRILHO })

  // A barra fica a esta altura; o pilar sobe ate ao topo dela e a cabeca
  // assenta por cima.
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

  // cabeca: mais larga que o pilar, e achatada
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

  // pino na ponta: comeca na face de cima da barra e desce ate alturaFundoPino,
  // que passa um pouco da face de baixo da roda de Genebra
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

// No referencial da roda, o plano dela e o XY e a espessura cresce em Z.
// Por isso o cilindro do ponto leva rotacao em X para o eixo dele ficar
// em Z, e assenta na face de cima, em z = espessura.
function criaPonto({ dentes, raio, espessura, cor }) {
  const ponto = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: MARCA_RAIO,
    altura: MARCA_ESPESSURA,
    material: criaMaterialDifuso({ cor }),
  })
  // Alinhada com o dente 0: o topo dele ocupa de SOBE a TOPO do passo,
  // logo o centro esta a meio desses dois. Assim a marca diz onde a roda
  // tem o primeiro dente, em vez de ficar num angulo qualquer.
  const anguloDente = calculaAnguloDente0({ dentes })
  const distancia = raio - (MARCA_FOLGA_FIXA + MARCA_FOLGA_FRACAO_RAIO * raio)

  // o criaCilindro cria-o ao longo do Y, com a base na origem; aqui o
  // eixo tem de ficar em Z, e a base assenta na face de cima da roda
  ponto.rotation.x = Math.PI / 2
  ponto.position.set(
    Math.cos(anguloDente) * distancia,
    Math.sin(anguloDente) * distancia,
    espessura,
  )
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

// Phong por omissao. O latao e um Standard metalico: so mostra o que reflete,
// por isso precisa do mapa de ambiente da cena (ver cena.js), senao saia preto.
function criaMaterial({ cor, latao, aco }) {
  if (aco) return criaMaterialAco({ cor })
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

// Difuso (Lambert): as marcas e a haste da bandeira nao tem brilho.
function criaMaterialDifuso({ cor }) {
  return new THREE.MeshLambertMaterial({ color: cor })
}

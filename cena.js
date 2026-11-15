/*
 * =============================================================================
 * e-folio a de computacao grafica — analisar e reproduzir uma cena
 * =============================================================================
 *
 * 1. medicoes
 * unidade: 1 ladrilho do chao = 1 unidade da cena. eixos: o monitor olha para
 * +x, o lado comprido do tabuleiro corre em z, y e a vertical.
 *
 * video        | 30 s, 900 frames (f 000 a f 899) a 30 fps
 * camara       | fov 45 graus (pontos de fuga do chao, autocalibracao e cantos
 *              |   do ecra: 44.8 a 46); posicao em t = 0 (13.18, 12.42, 6.70),
 *              |   alvo (-0.77, 1.18, 0.01); orbita em torno do eixo vertical
 *              |   do alvo entre os 12.0 s e os 24.0 s, parada antes e depois
 * ecra         | 7.5 x ~3.45, vertical, de 2.3 a 5.7 de altura, centrado no
 *              |   eixo comprido do tabuleiro (cantos triangulados em t = 0 e
 *              |   24 s, 1280x720: (357.3; 66.4) (631.0; 30.9) (631.0; 148.0)
 *              |   (381.9; 193.2) e (795.8; 41.3) (1054.0; 117.2)
 *              |   (1016.3; 258.3) (782.2; 161.2))
 * moldura      | no chao, sem pe; barra e ecra com 7.5 de largura; ~1.1 de
 *              |   moldura entre a barra e o ecra
 * nuvens       | para a esquerda, 0.0234 larguras do ecra por segundo,
 *              |   constante nos 30 s; em t = 0 o deslocamento e 0
 * tabuleiro    | ~19.4 x 12.6 (a cena usa 19 x 12.5); nenhuma imagem mostra
 *              |   os 4 cantos, o 4o foi extrapolado
 * postes       | alturas 2.94 (esquerda-tras), 3.35 (direita-tras), 2.38 (direita)
 * rodas        | dentes 20, 12, 24 e 16 (mesmo eixo), 15; genebra de 4 ranhuras
 *              |   razoes 1->2: 20/12, 2->16: 12/16, 24->5: 24/15, em sentido
 *              |   contrario; roda 1 a -36 graus/s, roda 2 +60, 16 e 24 -45,
 *              |   roda 5 +72 (a genebra avanca de 5 em 5 s)
 * bandeirinha  | na roda 1, roda sobre si em sentido contrario ao da roda
 * luz          | PointLight com sombras e decay 2 (a cena usa 1.25), mais
 *              |   AmbientLight; oscila numa reta, centro (x -0.42, z 0.44),
 *              |   direcao (0.85, 0, -0.53), amplitude 5.7, periodo 6 s, a
 *              |   partir do centro; para aos 12.0 s e retoma aos 24.0 s na
 *              |   mesma fase; altura ~6.5 (baixa confianca)
 * sombras      | so os postes e a esfera as projetam, so o chao as recebe
 *
 * materiais e cores (entre parenteses, o valor ajustado a olho na cena):
 * tabuleiro    | difuso, ligeiramente refletor; #5C4D3F (#4A3E33)
 * chao         | difuso, xadrez de dois cinzentos
 * postes       | difuso; #D9BC95
 * esfera       | plastico/porcelana polida, brilho pequeno e nitido; #F4EBDE
 * rodas douradas | latao; #FFC063 (#D9A94C)
 * rodas prateadas e genebra | aco/aluminio acetinado; #D8D9D4 (#C4C6C7)
 * moldura      | quase nao reage a luz, cinzento quase preto
 * ecra e faixa | emissivos; faixa #e4541f #e89a20 #c9c528 #55cc2a (estimada)
 *
 * 2. o que ficou por explicar
 * - luz: altura, intensidade e decay ajustados a olho (com decay 2 as sombras quase desapareciam).
 *   a fase depois de a camara parar assume-se igual.
 * - sombras: na referencia esbatem-se ao longo do comprimento e tem contornos mais suaves; a cena
 *   (PCFShadowMap) nao o reproduz.
 * - cores e brilhos: o tabuleiro e as rodas douradas diferem da referencia (mais pastel, com mais
 *   azul no centro das rodas).
 * - nuvens: o padrao e gerado, nao copiado do video.
 * - dentes: as rodas que engrenam tem passos diferentes (8 a 13 %), por isso os dentes sobrepoem-se
 *   ao rodar.
 * - genebra: movida 0.72 em x (medida (1.876, -5.7)) e com o braco a r = a / raiz(2) = 1.84, para o
 *   engate ser exato. os instantes dos passos nao foram medidos: o 1.o cai entre 2.22 e 3.33 s,
 *   depois de 5 em 5 s.
 * - camara: a orbita acaba a -25.6 graus, a imagem dos 24 s pede ~-49.7.
 *
 * 3. ferramentas
 * three.js r160 (0.160.1) e o seu RoomEnvironment, como ambiente dos metais.
 * claude code (anthropic):  rever o codigo, e comparar renders com a
 *   referencia. node, google chrome sem janela e sips: calculos, capturas e
 *   recortes.
 *
 * =============================================================================
 */

import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { criaCamara } from './camara.js'
import { criaLuz } from './luz.js'
import { criaPainel } from './solidos/painel.js'
import { criaParalelepipedo } from './solidos/paralelepipedo.js'
import { criaCilindro } from './solidos/cilindro.js'
import { criaEsfera } from './solidos/esfera.js'
import { criaRetangulo } from './solidos/retangulo.js'
import { criaTexturaDegrade } from './degrade.js'
import { criaTexturaNuvens } from './nuvens.js'
import { criaRoda } from './solidos/roda.js'
import { criaGenebra } from './solidos/genebra.js'
import { atualizaRodas } from './animacoes/rodas.js'
import { atualizaCamara } from './animacoes/camara.js'
import { atualizaGenebra } from './animacoes/genebra.js'
import { atualizaBandeira } from './animacoes/bandeira.js'
import { atualizaNuvens } from './animacoes/nuvens.js'
import { atualizaLuz } from './animacoes/luz.js'
import { criaPainelInformativo, atualizaPainelInformativo } from './painelInformativo.js'

const cena = new THREE.Scene()
cena.background = new THREE.Color(0x202030)

const camara = criaCamara({ proporcao: 16 / 9 })
const relogio = new THREE.Clock()
const DURACAO_VIDEO_S = 30 // o video recomeca ao chegar ao fim
const INICIO_CAMARA_S = 12.05 // a orbita da camara
const DURACAO_CAMARA_S = 12
const FIM_CAMARA_S = INICIO_CAMARA_S + DURACAO_CAMARA_S
// fases da luz: voltas inteiras de "periodo" s; entre fases fica no centro
const FASES_LUZ = [
  { inicio: 0, fim: 12, periodo: 6 },
  {
    inicio: FIM_CAMARA_S,
    fim: DURACAO_VIDEO_S,
    periodo: DURACAO_VIDEO_S - FIM_CAMARA_S, // uma volta so
  },
]

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
// palco: o painel informativo fica no canto do canvas, nao no da janela
const palco = document.createElement('div')
palco.id = 'palco'
const painelInformativo = criaPainelInformativo()
palco.append(renderer.domElement, painelInformativo)
document.body.appendChild(palco)
ajustaTamanho()

// ambiente para os metais terem o que refletir
cena.environment = new THREE.PMREMGenerator(renderer).fromScene(
  new RoomEnvironment(),
  0.04,
).texture
cena.environmentIntensity = 1

const luz = criaLuz()
cena.add(luz)
cena.add(criaPainel({ renderer }))

// tabuleiro
const LADO_CASA = 1 // uma casa do xadrez do chao
const LARGURA_TABULEIRO = 12.5 * LADO_CASA // em x
const PROFUNDIDADE_TABULEIRO = 19 * LADO_CASA // em z
// a luz anda entre os cantos do tabuleiro, reduzidos a esta fracao
const FRACAO_PERCURSO_LUZ = 0.5
const LIMITES_LUZ = {
  xMin: (-LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  xMax: (LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMin: (-PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMax: (PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
}
const ALTURA_TABULEIRO = 0.3
cena.add(
  criaParalelepipedo({
    x: 0,
    y: 0, // base
    z: 0,
    largura: LARGURA_TABULEIRO,
    altura: ALTURA_TABULEIRO,
    profundidade: PROFUNDIDADE_TABULEIRO,
    cor: 0x4a3e33,
    rugosidade: 0.75,
  }),
)

// monitor: moldura
const moldura = criaParalelepipedo({
  x: -10,
  y: 0, // base
  z: 0,
  largura: 0.3,
  altura: 5.95, // topo do ecra (5.7) mais 0.25
  profundidade: 8.5, // 7.5 de ecra e 0.5 de moldura de cada lado
  cor: 0x2e2f33,
  recebeLuz: 0.4,
})

// monitor: faixa do espetro de cor
const faixa = criaRetangulo({
  x: -9.7,
  y: 0.42, // o topo (1.15) fica 1.1 abaixo do ecra
  z: 0,
  largura: 7.5,
  altura: 0.81,
  rotacaoYGraus: 90,
  textura: criaTexturaDegrade({
    cores: ['#e4541f', '#e89a20', '#c9c528', '#55cc2a'],
  }),
})

// monitor: ecra
const texturaNuvens = criaTexturaNuvens({
  cores: ['#e5c78d', '#2a6384', '#f0dba8'],
})
const ecra = criaRetangulo({
  x: -9.7,
  y: 2.26, // base
  z: 0,
  largura: 7.5,
  altura: 3.44,
  rotacaoYGraus: 90,
  textura: texturaNuvens,
})

cena.add(moldura, faixa, ecra)

// pilares
const materialPilares = new THREE.MeshLambertMaterial({ color: 0xd9bc95 })
for (const pilar of [
  { x: -6.5, z: 10, altura: 2.94 }, // esquerda-tras
  { x: -4.5, z: -10.5, altura: 3.35 }, // direita-tras
  { x: 2.4, z: -11.2, altura: 2.38 }, // direita
]) {
  const poste = criaCilindro({
    x: pilar.x,
    y: 0, // base
    z: pilar.z,
    raio: 0.33,
    altura: pilar.altura,
    material: materialPilares,
  })
  poste.castShadow = true // so os pilares e a esfera projetam sombra
  cena.add(poste)
}

cena.add(criaEsfera({ x: 1.2, y: 0.1, z: 9.5, raio: 1.25, cor: 0xf4ebde }))

// rodas dentadas
const ELEVACAO_RODAS = 0.1 // acima do topo do tabuleiro
const ESPESSURA_RODAS_DENTADAS = 0.3
const COR_RODAS_DOURADAS = 0xd9a94c // roda 1 e as duas compostas
const COR_RODAS_PRATEADAS = 0xc4c6c7 // rodas 2 e 5 e genebra
const Y_RODAS_DENTADAS_DE_BAIXO = ALTURA_TABULEIRO + ELEVACAO_RODAS
const Y_RODAS_DENTADAS_DE_CIMA = ALTURA_TABULEIRO + ELEVACAO_RODAS

// eixo de cada roda (o composto e partilhado pelas rodas de 24 e de 16)
const EIXO_RODA_1_X = -1.35
const EIXO_RODA_1_Z = 4.9
const EIXO_RODA_2_X = -3.6
const EIXO_RODA_2_Z = 1.6
const EIXO_COMPOSTO_X = -1.70
const EIXO_COMPOSTO_Z = -1.2
const EIXO_RODA_5_X = 2.6
const EIXO_RODA_5_Z = -3.2
/*
 * genebra de 4 ranhuras: so engata bem a r x raiz(2) da roda 5, na linha de um
 * dos eixos da cena, e o pino do braco precisa de saber onde ela esta
 */
const RAIO_PINO_BRACO = 1.84
const DISTANCIA_GENEBRA = RAIO_PINO_BRACO * Math.SQRT2
const EIXO_GENEBRA_X = EIXO_RODA_5_X
const EIXO_GENEBRA_Z = EIXO_RODA_5_Z - DISTANCIA_GENEBRA
const ALTURA_EXTRA_GENEBRA = 0.4
// z da face de baixo da genebra, a partir da base da roda 5
const Z_BASE_GENEBRA_NA_RODA_5 =
  Y_RODAS_DENTADAS_DE_CIMA +
  ESPESSURA_RODAS_DENTADAS +
  ALTURA_EXTRA_GENEBRA -
  Y_RODAS_DENTADAS_DE_BAIXO
const PINO_ABAIXO_DA_GENEBRA = 0.05

const roda1 = criaRoda({
  x: EIXO_RODA_1_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS,
  z: EIXO_RODA_1_Z,
  dentes: 20,
  rotacaoYGraus: 90, // fase da roda
  raio: 2.6,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: 0x98443e,
  bandeira: true,
})
cena.add(roda1)

const roda2 = criaRoda({
  x: EIXO_RODA_2_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + 0.02, // um pouco acima das outras
  z: EIXO_RODA_2_Z,
  dentes: 12,
  rotacaoYGraus: -32,
  raio: 1.69,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: 0x4474a7,
})
cena.add(roda2)

const roda24 = criaRoda({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_COMPOSTO_Z,
  dentes: 24,
  rotacaoYGraus: 22,
  raio: 2.978,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
})
cena.add(roda24)

const roda16 = criaRoda({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO + ESPESSURA_RODAS_DENTADAS, // sobre a de 24 dentes
  z: EIXO_COMPOSTO_Z,
  dentes: 16,
  rotacaoYGraus: 30,
  raio: 1.985,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  pontoCor: 0x447d3b,
})
cena.add(roda16)

const roda5 = criaRoda({
  x: EIXO_RODA_5_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_RODA_5_Z,
  dentes: 15,
  rotacaoYGraus: 183,
  raio: 2.09,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: 0xb3569c,
  // o braco fica num vale entre dentes: a 2.5 dentes (24 graus cada) da marca
  braco: {
    raioPino: RAIO_PINO_BRACO,
    alturaFundoPino: Z_BASE_GENEBRA_NA_RODA_5 - PINO_ABAIXO_DA_GENEBRA,
    anguloGraus: (2.5 * 360) / 15,
  },
})
cena.add(roda5)

const genebra = criaGenebra({
  x: EIXO_GENEBRA_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + ALTURA_EXTRA_GENEBRA,
  z: EIXO_GENEBRA_Z,
  espessura: ESPESSURA_RODAS_DENTADAS,
  rotacaoYGraus: 45,
  cor: COR_RODAS_PRATEADAS,
  pontoCor: 0xa37043, // laranja
})
cena.add(genebra)

// pilar da genebra: do tabuleiro ate a face de baixo da roda
const PILAR_GENEBRA_RAIO = 0.16 // maior que o furo da roda
cena.add(
  criaCilindro({
    x: EIXO_GENEBRA_X,
    y: ALTURA_TABULEIRO,
    z: EIXO_GENEBRA_Z,
    raio: PILAR_GENEBRA_RAIO,
    altura:
      Y_RODAS_DENTADAS_DE_CIMA +
      ESPESSURA_RODAS_DENTADAS +
      ALTURA_EXTRA_GENEBRA -
      ALTURA_TABULEIRO,
    material: new THREE.MeshLambertMaterial({ color: 0x1a1a1a }), // preto
  }),
)

// desenha sempre num retangulo 16:9, o maior que caiba na janela
function ajustaTamanho() {
  let largura = window.innerWidth
  let altura = largura / (16 / 9)

  if (altura > window.innerHeight) {
    altura = window.innerHeight
    largura = altura * (16 / 9)
  }

  renderer.setSize(largura, altura)
  palco.style.fontSize = `${largura * 0.0125}px` // o painel escala com o canvas
}

renderer.setAnimationLoop(() => {
  const tempo = relogio.getElapsedTime() % DURACAO_VIDEO_S
  atualizaPainelInformativo({ painelInformativo, tempo })
  atualizaCamara({
    camara,
    progresso: Math.min(
      Math.max((tempo - INICIO_CAMARA_S) / DURACAO_CAMARA_S, 0),
      1,
    ),
  })
  atualizaRodas({
    tempo,
    roda1,
    roda2,
    roda16,
    roda24,
    roda5,
  })
  // a bandeira e a genebra leem a rotacao das rodas: vao depois delas
  atualizaBandeira({ roda: roda1 })
  atualizaGenebra({ genebra, roda5 })
  atualizaNuvens({ textura: texturaNuvens, tempo })
  atualizaLuz({
    luz,
    tempo,
    limites: LIMITES_LUZ,
    fases: FASES_LUZ,
  })
  renderer.render(cena, camara)
})

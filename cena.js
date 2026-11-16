/*
 * =============================================================================
 * e-fólio a de computação gráfica — analisar e reproduzir uma cena
 * =============================================================================
 *
 * 1. medições
 * unidade: 1 ladrilho do chão = 1 unidade da cena. eixos: o monitor olha para
 * +x, o lado comprido do tabuleiro corre em z, y é a vertical.
 *
 * vídeo        | 30 s, 900 frames (f 000 a f 899) a 30 fps
 * câmara       | fov 45 graus (pontos de fuga do chão, autocalibração e cantos
 *              |   do ecrã: 44.8 a 46); posição em t = 0 (13.18, 12.42, 6.70),
 *              |   alvo (-0.77, 1.18, 0.01); órbita em torno do eixo vertical
 *              |   do alvo entre os 12.0 s e os 24.0 s, parada antes e depois
 * ecrã         | 7.5 x ~3.45, vertical, de 2.3 a 5.7 de altura, centrado no
 *              |   eixo comprido do tabuleiro (cantos triangulados em t = 0 e
 *              |   24 s, 1280x720: (357.3; 66.4) (631.0; 30.9) (631.0; 148.0)
 *              |   (381.9; 193.2) e (795.8; 41.3) (1054.0; 117.2)
 *              |   (1016.3; 258.3) (782.2; 161.2))
 * moldura      | no chão, sem pé; barra e ecrã com 7.5 de largura; ~1.1 de
 *              |   moldura entre a barra e o ecrã
 * nuvens       | para a esquerda, 0.0234 larguras do ecrã por segundo,
 *              |   constante nos 30 s; em t = 0 o deslocamento e 0
 * tabuleiro    | ~19.4 x 12.6 (a cena usa 19 x 12.5); nenhuma imagem mostra
 *              |   os 4 cantos, o 4o foi extrapolado
 * postes       | alturas 2.94 (esquerda-trás), 3.35 (direita-trás), 2.38 (direita)
 * rodas        | dentes 20, 12, 24 e 16 (mesmo eixo), 15; genebra de 4 ranhuras
 *              |   razões 1->2: 20/12, 2->16: 12/16, 24->5: 24/15, em sentido
 *              |   contrário; roda 1 a -36 graus/s, roda 2 +60, 16 e 24 -45,
 *              |   roda 5 +72 (a genebra avança de 5 em 5 s)
 * bandeirinha  | na roda 1, roda sobre si em sentido contrário ao da roda
 * luz          | PointLight com sombras e decay 2 (a cena usa 1.2), mais
 *              |   AmbientLight; oscila numa reta, centro (x -0.42, z 0.44),
 *              |   direção (0.85, 0, -0.53), amplitude 5.7, período 6 s, a
 *              |   partir do centro; para aos 12.0 s e retoma aos 24.0 s na
 *              |   mesma fase; altura ~6.5 (baixa confiança)
 * sombras      | só os postes e a esfera as projetam, só o chão as recebe
 *
 * materiais e cores (entre parênteses, o valor ajustado a olho na cena):
 * tabuleiro    | difuso, ligeiramente refletor; #5C4D3F (#4A3E33)
 * chão         | difuso, xadrez de dois cinzentos
 * postes       | difuso; #D9BC95
 * esfera       | plástico/porcelana polida, brilho pequeno e nítido; #F4EBDE
 * rodas douradas | latão; #FFC063 (#D9A94C)
 * rodas prateadas e genebra | aço/alumínio acetinado; #D8D9D4 (#C4C6C7)
 * moldura      | plástico preto polido, reflete a luz; cinzento quase preto
 * ecrã e faixa | emissivos; faixa #e4541f #e89a20 #c9c528 #55cc2a (estimada)
 *
 * 2. o que ficou por explicar
 * - luz: altura, intensidade e decay ajustados a olho (com decay 2 as sombras quase desapareciam).
 *   a fase depois de a câmara parar assume-se igual.
 * - sombras: na referência esbatem-se ao longo do comprimento e têm contornos mais suaves; a cena
 *   (PCFShadowMap) não o reproduz.
 * - cores e brilhos: o tabuleiro e as rodas douradas diferem da referência (mais pastel, com mais
 *   azul no centro das rodas).
 * - nuvens: o padrão é gerado, não copiado do vídeo.
 * - dentes: as rodas que engrenam têm passos diferentes (8 a 13 %), por isso os dentes sobrepõem-se
 *   ao rodar.
 * - genebra: movida 0.72 em x (medida (1.876, -5.7)) e com o braço a r = a / raiz(2) = 1.84, para o
 *   engate ser exato. os instantes dos passos não foram medidos: o 1.o cai entre 2.22 e 3.33 s,
 *   depois de 5 em 5 s.
 * - câmara: a órbita acaba a -25.6 graus, a imagem dos 24 s pede ~-49.7.
 *
 * 3. ferramentas
 * three.js r160 (three.min.js, em 0.160.1). o ambiente dos metais é feito por código.
 * claude code (anthropic):  rever o código, e comparar renders com a
 *   referência. node, google chrome sem janela e sips: cálculos, capturas e
 *   recortes.
 *
 * =============================================================================
 */

import * as THREE from 'three'
import { criaAmbiente } from './ambiente.js'
import { atualizaBandeira } from './animacoes/bandeira.js'
import { atualizaCamara } from './animacoes/camara.js'
import { atualizaLuz } from './animacoes/luz.js'
import { atualizaNuvens } from './animacoes/nuvens.js'
import { atualizaRodaDeGenebra } from './animacoes/rodaDeGenebra.js'
import { atualizaRodasDentadas } from './animacoes/rodasDentadas.js'
import { criaCamara } from './camara.js'
import {
  ALTURA_EXTRA_GENEBRA,
  ALTURA_TABULEIRO,
  AMBIENTE_COR,
  AMBIENTE_INTENSIDADE,
  BRACO_DENTES_DA_MARCA,
  CAMARA_ALVO,
  CAMARA_FOV_GRAUS,
  CAMARA_POSICAO,
  CORES_FAIXA_ESPETRO,
  CORES_NUVENS,
  COR_ESFERA,
  COR_FUNDO,
  COR_MARCA_GENEBRA,
  COR_MARCA_RODA_1,
  COR_MARCA_RODA_16,
  COR_MARCA_RODA_2,
  COR_MARCA_RODA_5,
  COR_MOLDURA,
  COR_PILARES,
  COR_PILAR_GENEBRA,
  COR_RODAS_DOURADAS,
  COR_RODAS_PRATEADAS,
  COR_TABULEIRO,
  DURACAO_CAMARA_S,
  DURACAO_VIDEO_S,
  ECRA_ALTURA,
  ECRA_BASE_Y,
  ECRA_LARGURA,
  ECRA_X,
  EIXO_COMPOSTO_X,
  EIXO_COMPOSTO_Z,
  EIXO_GENEBRA_X,
  EIXO_GENEBRA_Z,
  EIXO_RODA_1_X,
  EIXO_RODA_1_Z,
  EIXO_RODA_2_X,
  EIXO_RODA_2_Z,
  EIXO_RODA_5_X,
  EIXO_RODA_5_Z,
  ESFERA,
  ESPESSURA_RODAS_DENTADAS,
  FAIXA_ALTURA,
  FAIXA_BASE_Y,
  FASES_LUZ,
  FPS_VIDEO,
  GENEBRA_FASE_GRAUS,
  INICIO_CAMARA_S,
  INTENSIDADE_AMBIENTE_METAIS,
  LARGURA_TABULEIRO,
  LIMITES_LUZ,
  LUZ_COR,
  LUZ_ALCANCE,
  LUZ_DECAY,
  LUZ_INTENSIDADE,
  LUZ_POSICAO,
  MOLDURA_ALTURA,
  MOLDURA_LARGURA,
  MOLDURA_PROFUNDIDADE,
  MOLDURA_RUGOSIDADE,
  MOLDURA_X,
  PAINEL_FONTE_FRACAO_LARGURA,
  PILARES,
  PILAR_GENEBRA_RAIO,
  PINO_ABAIXO_DA_GENEBRA,
  PIXEL_RATIO_MAXIMO,
  PROFUNDIDADE_TABULEIRO,
  PROPORCAO_ECRA,
  RAIO_PILARES,
  RAIO_PINO_BRACO,
  RODA_16_DENTES,
  RODA_16_FASE_GRAUS,
  RODA_16_RAIO,
  RODA_1_DENTES,
  RODA_1_FASE_GRAUS,
  RODA_1_RAIO,
  RODA_24_DENTES,
  RODA_24_FASE_GRAUS,
  RODA_24_RAIO,
  RODA_2_DENTES,
  RODA_2_ELEVACAO_EXTRA,
  RODA_2_FASE_GRAUS,
  RODA_2_RAIO,
  RODA_5_DENTES,
  RODA_5_FASE_GRAUS,
  RODA_5_RAIO,
  RUGOSIDADE_TABULEIRO,
  VELOCIDADE_NUVENS_LARGURAS_POR_S,
  VELOCIDADE_RODA_1_GRAUS_POR_S,
  Y_RODAS_DENTADAS_DE_BAIXO,
  Y_RODAS_DENTADAS_DE_CIMA,
  Z_BASE_GENEBRA_NA_RODA_5,
} from './constantes.js'
import { criaTexturaDegrade } from './degrade.js'
import { criaLuz } from './luz.js'
import { criaTexturaNuvens } from './nuvens.js'
import { atualizaPainelInformativo, criaPainelInformativo } from './painelInformativo.js'
import { criaCilindro } from './solidos/cilindro.js'
import { criaEsfera } from './solidos/esfera.js'
import { criaPainel } from './solidos/painel.js'
import { criaParalelepipedo } from './solidos/paralelepipedo.js'
import { criaRetangulo } from './solidos/retangulo.js'
import { criaRodaDeGenebra } from './solidos/rodaDeGenebra.js'
import { criaRodaDentada } from './solidos/rodaDentada.js'

// ----- montagem da cena
const cena = new THREE.Scene()
cena.background = new THREE.Color(COR_FUNDO)

const camara = criaCamara({
  proporcao: PROPORCAO_ECRA,
  fovGraus: CAMARA_FOV_GRAUS,
  posicao: CAMARA_POSICAO,
  alvo: CAMARA_ALVO,
})
const relogio = new THREE.Clock()

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, PIXEL_RATIO_MAXIMO))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
// palco: o painel informativo fica no canto do canvas, não no da janela
const palco = document.createElement('div')
palco.id = 'palco'
const painelInformativo = criaPainelInformativo({ fps: FPS_VIDEO })
palco.append(renderer.domElement, painelInformativo)
document.body.appendChild(palco)
ajustaTamanho()

// ambiente para os metais terem o que refletir
cena.environment = criaAmbiente({ renderer })
cena.environmentIntensity = INTENSIDADE_AMBIENTE_METAIS

const luz = criaLuz({
  cor: LUZ_COR,
  intensidade: LUZ_INTENSIDADE,
  decay: LUZ_DECAY,
  alcance: LUZ_ALCANCE,
  posicao: LUZ_POSICAO,
  corAmbiente: AMBIENTE_COR,
  intensidadeAmbiente: AMBIENTE_INTENSIDADE,
})
cena.add(luz)
cena.add(criaPainel({ renderer }))

cena.add(
  criaParalelepipedo({
    x: 0,
    y: 0, // base
    z: 0,
    largura: LARGURA_TABULEIRO,
    altura: ALTURA_TABULEIRO,
    profundidade: PROFUNDIDADE_TABULEIRO,
    cor: COR_TABULEIRO,
    rugosidade: RUGOSIDADE_TABULEIRO,
  }),
)

const moldura = criaParalelepipedo({
  x: MOLDURA_X,
  y: 0, // base
  z: 0,
  largura: MOLDURA_LARGURA,
  altura: MOLDURA_ALTURA,
  profundidade: MOLDURA_PROFUNDIDADE,
  cor: COR_MOLDURA,
  rugosidade: MOLDURA_RUGOSIDADE,
})

const faixa = criaRetangulo({
  x: ECRA_X,
  y: FAIXA_BASE_Y,
  z: 0,
  largura: ECRA_LARGURA,
  altura: FAIXA_ALTURA,
  rotacaoYGraus: 90,
  textura: criaTexturaDegrade({ cores: CORES_FAIXA_ESPETRO }),
})

const texturaNuvens = criaTexturaNuvens({ cores: CORES_NUVENS })
const ecra = criaRetangulo({
  x: ECRA_X,
  y: ECRA_BASE_Y,
  z: 0,
  largura: ECRA_LARGURA,
  altura: ECRA_ALTURA,
  rotacaoYGraus: 90,
  textura: texturaNuvens,
})

cena.add(moldura, faixa, ecra)

const materialPilares = new THREE.MeshLambertMaterial({ color: COR_PILARES })
for (const pilar of PILARES) {
  const poste = criaCilindro({
    x: pilar.x,
    y: 0, // base
    z: pilar.z,
    raio: RAIO_PILARES,
    altura: pilar.altura,
    material: materialPilares,
  })
  poste.castShadow = true
  cena.add(poste)
}

cena.add(criaEsfera({ ...ESFERA, cor: COR_ESFERA }))

const roda1 = criaRodaDentada({
  x: EIXO_RODA_1_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS,
  z: EIXO_RODA_1_Z,
  dentes: RODA_1_DENTES,
  rotacaoYGraus: RODA_1_FASE_GRAUS,
  raio: RODA_1_RAIO,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: COR_MARCA_RODA_1,
  bandeira: true,
})
cena.add(roda1)

const roda2 = criaRodaDentada({
  x: EIXO_RODA_2_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + RODA_2_ELEVACAO_EXTRA,
  z: EIXO_RODA_2_Z,
  dentes: RODA_2_DENTES,
  rotacaoYGraus: RODA_2_FASE_GRAUS,
  raio: RODA_2_RAIO,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: COR_MARCA_RODA_2,
})
cena.add(roda2)

const roda24 = criaRodaDentada({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_COMPOSTO_Z,
  dentes: RODA_24_DENTES,
  rotacaoYGraus: RODA_24_FASE_GRAUS,
  raio: RODA_24_RAIO,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
})
cena.add(roda24)

const roda16 = criaRodaDentada({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO + ESPESSURA_RODAS_DENTADAS, // sobre a de 24 dentes
  z: EIXO_COMPOSTO_Z,
  dentes: RODA_16_DENTES,
  rotacaoYGraus: RODA_16_FASE_GRAUS,
  raio: RODA_16_RAIO,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  pontoCor: COR_MARCA_RODA_16,
})
cena.add(roda16)

const roda5 = criaRodaDentada({
  x: EIXO_RODA_5_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_RODA_5_Z,
  dentes: RODA_5_DENTES,
  rotacaoYGraus: RODA_5_FASE_GRAUS,
  raio: RODA_5_RAIO,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: COR_MARCA_RODA_5,
  braco: {
    raioPino: RAIO_PINO_BRACO,
    alturaFundoPino: Z_BASE_GENEBRA_NA_RODA_5 - PINO_ABAIXO_DA_GENEBRA,
    anguloGraus: (BRACO_DENTES_DA_MARCA * 360) / RODA_5_DENTES,
  },
})
cena.add(roda5)

const genebra = criaRodaDeGenebra({
  x: EIXO_GENEBRA_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + ALTURA_EXTRA_GENEBRA,
  z: EIXO_GENEBRA_Z,
  espessura: ESPESSURA_RODAS_DENTADAS,
  rotacaoYGraus: GENEBRA_FASE_GRAUS,
  cor: COR_RODAS_PRATEADAS,
  pontoCor: COR_MARCA_GENEBRA,
})
cena.add(genebra)

// pilar da genebra: do tabuleiro até a face de baixo da roda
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
    material: new THREE.MeshLambertMaterial({ color: COR_PILAR_GENEBRA }),
  }),
)

// desenha sempre num retangulo 16:9, o maior que caiba na janela
function ajustaTamanho() {
  let largura = window.innerWidth
  let altura = largura / PROPORCAO_ECRA

  if (altura > window.innerHeight) {
    altura = window.innerHeight
    largura = altura * PROPORCAO_ECRA
  }

  renderer.setSize(largura, altura)
  // o painel escala com o canvas
  palco.style.fontSize = `${largura * PAINEL_FONTE_FRACAO_LARGURA}px`
}

window.addEventListener('resize', ajustaTamanho)

renderer.setAnimationLoop(() => {
  const tempo = relogio.getElapsedTime() % DURACAO_VIDEO_S
  atualizaPainelInformativo({ painelInformativo, tempo, fps: FPS_VIDEO })
  atualizaCamara({
    camara,
    progresso: Math.min(
      Math.max((tempo - INICIO_CAMARA_S) / DURACAO_CAMARA_S, 0),
      1,
    ),
  })
  atualizaRodasDentadas({
    tempo,
    velocidadeRoda1GrausPorSegundo: VELOCIDADE_RODA_1_GRAUS_POR_S,
    roda1,
    roda2,
    roda16,
    roda24,
    roda5,
  })
  // a bandeira e a genebra leem a rotação das rodas: vão depois delas
  atualizaBandeira({ roda: roda1 })
  atualizaRodaDeGenebra({ genebra, roda5 })
  atualizaNuvens({
    textura: texturaNuvens,
    tempo,
    velocidadeLarguras: VELOCIDADE_NUVENS_LARGURAS_POR_S,
  })
  atualizaLuz({
    luz,
    tempo,
    limites: LIMITES_LUZ,
    fases: FASES_LUZ,
  })
  renderer.render(cena, camara)
})

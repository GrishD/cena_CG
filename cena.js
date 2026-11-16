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

// ===== constantes =====
/*
 * critério: aqui ficam os valores medidos ou observados no vídeo (tempos, velocidades, posições,
 * dentes, raios, fases, cores) e os que se ajustam a olho (luz, materiais). os pormenores internos
 * de construção, que ninguém tem de ajustar (lados do cilindro, resolução e oitavas das texturas,
 * perfil do dente, dimensões do braço e da bandeira), são constantes com nome e comentário, mas
 * ficam no início da secção que as usa, para este bloco se ler de uma vez.
 *
 * unidades: comprimentos em ladrilhos (1 ladrilho = 1 unidade da cena), ângulos em graus, tempos
 * em segundos. cores em hexadecimal. eixos: o monitor olha para +x, o lado comprido do tabuleiro
 * corre em z, y é a vertical.
 */

// tempo
export const DURACAO_VIDEO_S = 30 // o vídeo recomeça ao chegar ao fim
export const FPS_VIDEO = 30
export const INICIO_CAMARA_S = 12.05 // a órbita da câmara
export const DURACAO_CAMARA_S = 12
export const FIM_CAMARA_S = INICIO_CAMARA_S + DURACAO_CAMARA_S

// ecrã e fundo
export const PROPORCAO_ECRA = 16 / 9
export const PIXEL_RATIO_MAXIMO = 2
export const PAINEL_FONTE_FRACAO_LARGURA = 0.0125 // tamanho do texto do painel, em fração da largura
export const COR_FUNDO = 0x202030

// câmara (medida na referência)
export const CAMARA_FOV_GRAUS = 45
export const CAMARA_POSICAO = { x: 13.18, y: 12.42, z: 6.7 }
export const CAMARA_ALVO = { x: -0.77, y: 1.18, z: 0.01 }

// luz: posição em t = 0 (centro medido, x = z medido e z = -x medido)
export const LUZ_POSICAO = { x: 0.44, y: 6, z: 0.42 }
export const LUZ_COR = 0xfff4e0
export const LUZ_INTENSIDADE = 69
export const LUZ_ALCANCE = 30 // a luz esbate-se até 0 a esta distância; a sombra acaba aí também
export const LUZ_DECAY = 1.2 // abaixo do físico (2): com 2 as sombras dos postes quase desapareciam
export const AMBIENTE_COR = 0xe6eeff
export const AMBIENTE_INTENSIDADE = 0.4
export const INTENSIDADE_AMBIENTE_METAIS = 1 // mapa de ambiente que os metais refletem
export const FRACAO_PERCURSO_LUZ = 0.5 // a luz anda entre os cantos do tabuleiro, reduzidos a esta fração
// fases da luz: voltas inteiras de "período" s; entre fases fica no centro
export const FASES_LUZ = [
  { inicio: 0, fim: 12, periodo: 6 },
  {
    inicio: FIM_CAMARA_S,
    fim: DURACAO_VIDEO_S,
    periodo: DURACAO_VIDEO_S - FIM_CAMARA_S, // uma volta só
  },
]

// tabuleiro
export const LADO_CASA = 1 // uma casa do xadrez do chão
export const LARGURA_TABULEIRO = 12.5 * LADO_CASA // em x
export const PROFUNDIDADE_TABULEIRO = 19 * LADO_CASA // em z
export const ALTURA_TABULEIRO = 0.3
export const COR_TABULEIRO = 0x4a3e33
export const RUGOSIDADE_TABULEIRO = 0.75
export const LIMITES_LUZ = {
  xMin: (-LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  xMax: (LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMin: (-PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMax: (PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
}

// monitor: moldura, faixa do espetro e ecrã
export const MOLDURA_X = -10
export const MOLDURA_LARGURA = 0.3
export const MOLDURA_ALTURA = 5.95 // topo do ecrã (5.7) mais 0.25
export const MOLDURA_PROFUNDIDADE = 8.5 // 7.5 de ecrã e 0.5 de moldura de cada lado
export const COR_MOLDURA = 0x2e2f33
export const MOLDURA_RUGOSIDADE = 0.55 // plástico preto polido: reflete a luz
export const ECRA_X = -9.7
export const ECRA_LARGURA = 7.5
export const ECRA_BASE_Y = 2.26
export const ECRA_ALTURA = 3.44
export const FAIXA_BASE_Y = 0.42 // o topo (1.15) fica 1.1 abaixo do ecrã
export const FAIXA_ALTURA = 0.81
export const CORES_FAIXA_ESPETRO = ['#e4541f', '#e89a20', '#c9c528', '#55cc2a']
export const CORES_NUVENS = ['#e5c78d', '#2a6384', '#f0dba8'] // creme, azul, creme claro
export const VELOCIDADE_NUVENS_LARGURAS_POR_S = 0.0234 // para a esquerda, medida no vídeo

// pilares (a esfera e os pilares são os únicos a projetar sombra)
export const RAIO_PILARES = 0.33
export const COR_PILARES = 0xd9bc95
export const PILARES = [
  { x: -6.5, z: 10, altura: 2.94 }, // esquerda-trás
  { x: -4.5, z: -10.5, altura: 3.35 }, // direita-trás
  { x: 2.4, z: -11.2, altura: 2.38 }, // direita
]

// esfera
export const ESFERA = { x: 1.2, y: 0.1, z: 9.5, raio: 1.25 }
export const COR_ESFERA = 0xf4ebde

// rodas dentadas
export const ELEVACAO_RODAS = 0.1 // acima do topo do tabuleiro
export const ESPESSURA_RODAS_DENTADAS = 0.3
export const COR_RODAS_DOURADAS = 0xc4923f // roda 1 e as duas compostas
export const COR_RODA_16 = 0xdcb260 // a de cima da composta: um pouco mais clara que a de baixo
export const COR_RODAS_PRATEADAS = 0xa0a2a3 // rodas 2 e 5 e genebra
export const Y_RODAS_DENTADAS_DE_BAIXO = ALTURA_TABULEIRO + ELEVACAO_RODAS
export const Y_RODAS_DENTADAS_DE_CIMA = ALTURA_TABULEIRO + ELEVACAO_RODAS
export const VELOCIDADE_RODA_1_GRAUS_POR_S = -36 // positivo: anti-horário visto de cima

// eixo, dentes, raio, fase (graus) e cor da marca de cada roda
export const EIXO_RODA_1_X = -1.35
export const EIXO_RODA_1_Z = 4.9
export const RODA_1_DENTES = 20
export const RODA_1_RAIO = 2.6
export const RODA_1_FASE_GRAUS = 90
export const COR_MARCA_RODA_1 = 0x98443e
export const EIXO_RODA_2_X = -3.6
export const EIXO_RODA_2_Z = 1.6
export const RODA_2_DENTES = 12
export const RODA_2_RAIO = 1.69
export const RODA_2_FASE_GRAUS = -32
export const RODA_2_ELEVACAO_EXTRA = 0.02 // um pouco acima das outras
export const COR_MARCA_RODA_2 = 0x4474a7
export const EIXO_COMPOSTO_X = -1.7 // partilhado pelas rodas de 24 e de 16
export const EIXO_COMPOSTO_Z = -1.2
export const RODA_24_DENTES = 24
export const RODA_24_RAIO = 2.978
export const RODA_24_FASE_GRAUS = 22
export const RODA_16_DENTES = 16
export const RODA_16_RAIO = 1.985
export const RODA_16_FASE_GRAUS = 30
export const RODA_16_ESPESSURA = 0.4 // mais grossa que as outras (0.3): sobressai da de 24 dentes
export const COR_MARCA_RODA_16 = 0x447d3b
export const EIXO_RODA_5_X = 2.6
export const EIXO_RODA_5_Z = -3.2
export const RODA_5_DENTES = 15
export const RODA_5_RAIO = 2.09
export const RODA_5_FASE_GRAUS = 183
export const COR_MARCA_RODA_5 = 0xb3569c
export const BRACO_DENTES_DA_MARCA = 2.5 // o braço fica num vale entre dentes

/*
 * genebra de 4 ranhuras: só engata bem a r x raiz(2) da roda 5, na linha de um dos eixos da
 * cena, e o pino do braço precisa de saber onde ela está
 */
export const RAIO_PINO_BRACO = 1.84
export const DISTANCIA_GENEBRA = RAIO_PINO_BRACO * Math.SQRT2
export const EIXO_GENEBRA_X = EIXO_RODA_5_X
export const EIXO_GENEBRA_Z = EIXO_RODA_5_Z - DISTANCIA_GENEBRA
export const ALTURA_EXTRA_GENEBRA = 0.4
export const GENEBRA_FASE_GRAUS = 45
export const COR_MARCA_GENEBRA = 0xa37043
export const PINO_ABAIXO_DA_GENEBRA = 0.05
// z da face de baixo da genebra, a partir da base da roda 5
export const Z_BASE_GENEBRA_NA_RODA_5 =
  Y_RODAS_DENTADAS_DE_CIMA +
  ESPESSURA_RODAS_DENTADAS +
  ALTURA_EXTRA_GENEBRA -
  Y_RODAS_DENTADAS_DE_BAIXO
export const PILAR_GENEBRA_RAIO = 0.16 // maior que o furo da roda
export const COR_PILAR_GENEBRA = 0x1a1a1a

// materiais, chão e peças que se ajustam a olho
// luz: sombras
export const LUZ_SOMBRA_RESOLUCAO = 2048

// chão em xadrez (textura)
export const CHAO_TAMANHO = 2000 // lado do chão, em unidades
export const CHAO_CASA = 1 // lado de cada casa do xadrez

// cinzentos da referência, aclarados ~23%
export const CHAO_COR_CASA_CLARA = '#909097'
export const CHAO_COR_CASA_ESCURA = '#75757a'
export const CHAO_COR_LINHA = '#a2a2aa' // separadora, mais clara que as duas casas

export const CHAO_COR_MALHA = '#c0c0c7' // malha: mais clara e grossa que a separadora, mas baca

// tabuleiro e moldura
/*
 * o ambiente da cena (feito para o metal) também ilumina as peças standard: no tabuleiro só pode
 * entrar um pouco.
 */
export const ENV_PARALELEPIPEDO = 0.12

// marcas de cor
// tamanho das marcas de cor, igual em todas as rodas e na genebra
export const MARCA_RAIO = 0.12
export const MARCA_ESPESSURA = 0.06
export const MARCA_FRACAO_LUZ = 0.3 // fração da cor que depende da luz; o resto é emissivo

// rodas dentadas
// altura do dente em unidades (e não em fração do raio): igual em todas as rodas
export const RODA_ALTURA_DENTE = 0.46

// rodas: parte da cor das faces de cima e de baixo é emissiva, por isso não escurecem quando a luz
// está longe. as paredes dos dentes não: ficam sempre na sombra, como na referência
export const RODA_FRACAO_EMISSIVA = 0.6

// latão: metal polido, não espelho
export const LATAO_METALICO = 0.1 // quase não metálico: parece tinta ou plástico, não metal polido
export const LATAO_RUGOSIDADE = 0.65

// aço/alumínio acetinado: metal de rugosidade média
export const ACO_METALICO = 0.45
export const ACO_RUGOSIDADE = 0.35
export const RODA_5_RUGOSIDADE = 0.7 // a roda 5 (a do braço) fica mais baça que as outras de aço
export const RODA_5_FRACAO_EMISSIVA = 0.85 // e reage menos à luz

// peças do braço: reflexo escuro
export const BRACO_BRILHO_COR = 0x1e1e1e
export const BRACO_BRILHO = 8

// roda de genebra
// um pouco menor (80%) que a roda dentada que o aciona (raio 2.09)
export const GENEBRA_RAIO = 1.672

export const GENEBRA_RANHURAS = 4 // ranhuras radiais, a 90 graus

// ===== fim das constantes =====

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
    largura: LARGURA_TABULEIRO,
    altura: ALTURA_TABULEIRO,
    profundidade: PROFUNDIDADE_TABULEIRO,
    cor: COR_TABULEIRO,
    rugosidade: RUGOSIDADE_TABULEIRO,
  }),
)

const moldura = criaParalelepipedo({
  x: MOLDURA_X,
  largura: MOLDURA_LARGURA,
  altura: MOLDURA_ALTURA,
  profundidade: MOLDURA_PROFUNDIDADE,
  cor: COR_MOLDURA,
  rugosidade: MOLDURA_RUGOSIDADE,
})

const faixa = criaRetangulo({
  x: ECRA_X,
  y: FAIXA_BASE_Y,
  largura: ECRA_LARGURA,
  altura: FAIXA_ALTURA,
  textura: criaTexturaDegrade({ cores: CORES_FAIXA_ESPETRO }),
})

const texturaNuvens = criaTexturaNuvens({ cores: CORES_NUVENS })
const ecra = criaRetangulo({
  x: ECRA_X,
  y: ECRA_BASE_Y,
  largura: ECRA_LARGURA,
  altura: ECRA_ALTURA,
  textura: texturaNuvens,
})

cena.add(moldura, faixa, ecra)

const materialPilares = new THREE.MeshLambertMaterial({ color: COR_PILARES })
for (const pilar of PILARES) {
  const poste = criaCilindro({
    x: pilar.x,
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
  latao: true,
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
  latao: true,
})
cena.add(roda24)

const roda16 = criaRodaDentada({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO + ESPESSURA_RODAS_DENTADAS, // sobre a de 24 dentes
  z: EIXO_COMPOSTO_Z,
  dentes: RODA_16_DENTES,
  rotacaoYGraus: RODA_16_FASE_GRAUS,
  raio: RODA_16_RAIO,
  latao: true,
  cor: COR_RODA_16,
  espessura: RODA_16_ESPESSURA,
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
  rugosidade: RODA_5_RUGOSIDADE,
  fracaoEmissiva: RODA_5_FRACAO_EMISSIVA,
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
  rotacaoYGraus: GENEBRA_FASE_GRAUS,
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

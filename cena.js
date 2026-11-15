/*
 * =============================================================================
 * E-folio A de Computacao Grafica — analisar e reproduzir uma cena
 * =============================================================================
 *
 * -----------------------------------------------------------------------------
 * 1. MEDICOES
 * -----------------------------------------------------------------------------
 * Formato: o que | valor | como obtido | confianca
 * Unidade: 1 ladrilho do chao = 1 unidade da cena. Eixos da cena: o monitor
 * olha para +X, o lado comprido do tabuleiro corre em Z, Y e a vertical.
 * (Nas medicoes sobre a imagem o lado comprido era x e o monitor ficava em
 * z negativo; a conversao e x_cena = z_medido, z_cena = -x_medido.)
 *
 * Camara
 * Campo de visao vertical     | 45 graus (medido 45.2; intervalo 45-46)
 *                             |   pontos de fuga das linhas do chao em 9
 *                             |   imagens (0 a 29 s), 6 limpas: 44.8-45.7;
 *                             |   autocalibracao por homografias do chao ao
 *                             |   longo da orbita: 46.0; cantos do ecra
 *                             |   triangulados (t = 0 e 24 s): consistente
 *                             |   com 45 | ALTA. 50 e 60 ficam excluidos
 * Posicao em t = 0 s          | (13.18, 12.42, 6.70)
 *                             |   triangulacao dos cantos do ecra e do
 *                             |   tabuleiro nas imagens de 0 s e 24 s | MEDIA
 * Alvo do lookAt              | (-0.77, 1.18, 0.01) | idem | MEDIA
 * Verificacao                 | cantos do tabuleiro e do ecra da cena,
 *                             |   projetados com esta camara, ficam a menos
 *                             |   de ~8 px dos medidos (imagem de 1280x720);
 *                             |   o canto de baixo, fora da imagem, a ~20 px
 *
 * Monitor (zona clara emissiva do ecra, nao a moldura)
 * Ecra                        | 7.5 x 3.4-3.47 ladrilhos (razao ~2.2 : 1)
 *                             |   quatro cantos triangulados, angulos
 *                             |   89.0 / 89.7 / 90.4 / 90.8, planaridade
 *                             |   0.16, reprojecao < 1.6 px | ALTA
 * Posicao                     | centrado no eixo comprido do tabuleiro (desvio
 *                             |   0.05); ~9.4 ladrilhos atras do centro, ~3
 *                             |   alem do bordo de tras | MEDIA
 * Altura                      | centro do ecra a ~4.0 do chao; de 2.3 a 5.7
 * Inclinacao                  | ~2 graus, dentro do erro: vertical
 * Orientacao                  | paralelo ao lado comprido, virado a frente
 * Moldura                    | assenta no chao, sem pe visivel; margem de ~0.5
 *                             |   de cada lado e ~0.25 em cima; barra e ecra
 *                             |   com a mesma largura (7.5); ~1.1 de moldura
 *                             |   entre a barra e o ecra
 * Pixeis medidos (1280x720)   | t = 0 s: (357.3; 66.4) (631.0; 30.9)
 *                             |   (631.0; 148.0) (381.9; 193.2)
 *                             |   t = 24 s: (795.8; 41.3) (1054.0; 117.2)
 *                             |   (1016.3; 258.3) (782.2; 161.2)
 *                             |   (ordem: sup. esq., sup. dir., inf. dir.,
 *                             |   inf. esq.) ~0.5-1 px para dentro: a orla
 *                             |   da textura e suave
 *
 * Tabuleiro (topo, a ~0.18 acima do chao)
 * Cantos em t = 0 s           | (175.5; 369.5) (843; 216) (1199; 466) +-1 a 3 px
 *                             |   o da frente-esquerda fica fora da imagem
 * Cantos em t = 24 s          | (191.5; 328) (585; 192) (1182.5; 517.5) +-1 px
 *                             |   o da frente-direita fica fora da imagem
 * Dimensoes                   | ~19.4 x 12.6 ladrilhos (a cena usa 19 x 12.5)
 * Confianca                   | MEDIA: nenhuma imagem mostra os 4 cantos;
 *                             |   o 4o foi extrapolado e difere ~6 px do medido
 *
 * Cores
 * Faixa do espetro            | #e4541f #e89a20 #c9c528 #55cc2a | amostragem
 *                             |   visual da imagem de referencia | BAIXA
 *
 * Video
 * Duracao                     | 30 s, 900 frames (f 000 a f 899) a 30 fps
 *                             |   f 720 aos 24 s | ALTA
 *
 * Nuvens do ecra
 * Movimento                   | translacao pura na horizontal, para a esquerda, a
 *                             |   0.0234 larguras do ecra por segundo, constante nos 30 s
 *                             |   (nem a camera a mexer a para); em t = 0 o deslocamento
 *                             |   e 0 | medido no video
 *
 * Rodas dentadas (contagem sobre a imagem)
 * Dentes                      | 20 (roda 1), 12 (roda 2), 24 e 16 (compostas,
 *                             |   mesmo eixo), 15 (roda 5, a do braco)
 * Roda de Genebra             | 4 ranhuras
 * Razoes de transmissao       | dentes_motora / dentes_movida, sentido
 *                             |   contrario em cada engrenamento:
 *                             |   1 -> 2: 20/12; 2 -> 16: 12/16; 24 -> 5: 24/15
 * Velocidade angular          | roda 1: -36 graus/s (anti-horario e positivo);
 *                             |   roda 2: +60; 16 e 24: -45; roda 5: +72
 *                             |   Calculada a partir do video: a Genebra avanca de
 *                             |   5 em 5 s (dois passos separados por 5 periodos de
 *                             |   5 s), logo a roda 5 da uma volta em 5 s.
 *
 * Luz
 * Tipo                        | uma PointLight branca ou ligeiramente quente, com
 *                             |   decay 1.2 e sombras; mais uma AmbientLight
 *                             |   fraca e so ligeiramente azulada de preenchimento.
 *                             |   O decay 1 da a poca de luz no centro e sombras compridas
 *                             |   que se esbatem ao longe (com 2 quase desapareciam)
 * Trajetoria horizontal       | PARCIAL: a luz anda de canto a canto do tabuleiro ate aos
 *                             |   12 s (3 movimentos) e fica no centro. Medido no video:
 *                             |   oscila numa reta: centro (x -0.42, z 0.44)
 *                             |   medido, direcao (0.85, 0, -0.53), amplitude
 *                             |   5.7 ladrilhos, periodo 6 s medido, em t = 0 no
 *                             |   centro a ir para tras-direita | ALTA
 *                             |   confirmado: sobre o centro em t = 0 e 3 s, atras-direita
 *                             |   aos 1.5 s, frente-esquerda aos 4.5 s; o minimo de
 *                             |   luminancia repete-se aos 25.5 s, o que confirma a fase
 *                             |   Pausa: para de repente aos 12.0 s (sobre o centro) e retoma
 *                             |   aos 24.0 s na mesma fase (pausa de 2 periodos); so a luz
 *                             |   para, as rodas e a Genebra continuam. POR REPRODUZIR a
 *                             |   retoma: por agora a luz anda ate aos 12 s e fica no centro
 * Altura                      | ~4.5 ladrilhos, constante (ajustada para as sombras dos
 *                             |   postes e a poca do tabuleiro baterem com a referencia) | BAIXA
 * Sombras                     | so os postes e a esfera as projetam, e so o chao as
 *                             |   recebe: o tabuleiro, o monitor e as rodas nao
 *                             |   tem sombras (comparado com a referencia)
 * Intensidade                 | ajustada comparando o brilho do chao e das rodas com
 *                             |   a referencia (render e imagem com o mesmo tamanho)
 *
 * [POR MEDIR]
 * Periodo da roda de Genebra  | ... s | ... | ...
 *
 * -----------------------------------------------------------------------------
 * 2. O QUE FICOU POR EXPLICAR
 * -----------------------------------------------------------------------------
 * Por medir: em que instantes a roda de Genebra avanca no video. Hoje avanca
 * um quarto de volta a cada volta da roda rosa (5 s), pelo que decorre da
 * fase das rodas em t = 0 e nao de uma medicao.
 *
 * Passos dos dentes: as rodas que engrenam tem o raio por dente diferente
 * (1 -> 2: 8 %; 2 -> 16: 13 %; 24 -> 5: 12 %), por isso os dentes sobrepoem-se
 * ao rodar. As posicoes e as fases foram afinadas a mao para o frame 0. A
 * alternativa e igualar o passo (raio = passo x dentes / 2 pi) e recalcular
 * distancias e fases; fica por decidir, depende de como o movimento se vir.
 *
 * Diferencas entre a cena e as medicoes:
 *  - ecra e barra: ja ajustados as medidas (7.5 de largura, ecra de 2.26 a
 *    5.70, barra a 1.1 abaixo). A posicao em X do monitor ficou como estava.
 *  - tabuleiro da cena: 19 x 12.5; medido: ~19.4 x 12.6.
 *
 * Genebra: o pino do braco (raio 0.13, a largura da ranhura) desce ate 0.05 abaixo
 * da face de baixo da Genebra. O braco mede r = 1.84 = a / raiz(2), com a = 2.6:
 * a relacao ideal de uma Genebra de 4 ranhuras, em que o pino varre 89.4 graus
 * e a Genebra arranca e para sem solavancos (8 a 175 graus/s, 1.1 s por passo).
 * Posicao da Genebra: a mesma linha do eixo X da roda rosa, a r x raiz(2) = 2.6 dela,
 * com a orientacao de t = 0 (45 graus): o pino entra na ranhura a 315 e a
 * Genebra deixa-a a 225. Primeiro passo entre os 2.22 s e os 3.33 s, depois de 5 em 5 s. A posicao
 * medida na referencia era (1.876, -5.7); mudou 0.72 em x, para o engate ser exato.
 *
 * Camara: a posicao ja nao e estimada a olho. Usa-se a medida acima, com o
 * fov de 45 graus; a perspetiva do tabuleiro bate com a referencia a menos
 * de ~8 px nos cantos visiveis.
 *
 * -----------------------------------------------------------------------------
 * 3. FERRAMENTAS
 * -----------------------------------------------------------------------------
 * three.js r160   — biblioteca de render 3D (WebGL). Versao fixa em 0.160.1
 *                    no package.json, sem intervalo, para nao derivar.
 * Vite 8           — servidor de desenvolvimento, recarga automatica.
 * Claude Code      — assistente (Anthropic). Usado para escrever e rever os
 *                    modulos de solidos/, explicar a API do three.js, e
 *                    calcular projeccoes de coordenadas.
 * Node             — scripts pontuais de calculo, usando Vector3.project() com
 *                    a mesma camara do projeto, para comparar tamanhos
 *                    aparentes e enquadramento; e o ajuste da pose da camara
 *                    aos cantos medidos.
 *
 * Como foi verificado:
 *  - Cada alteracao foi confirmada servindo o modulo pelo Vite e verificando
 *    que arranca sem erros de sintaxe nem erros de consola.
 *  - As contas de projeccao foram refeitas com a camara real do projeto,
 *    nao com valores assumidos.
 *  - [POR PREENCHER] A verificacao visual — comparar o resultado com a imagem
 *    de referencia — foi feita por mim, abrindo a cena no browser. Descrever
 *    aqui o que se comparou e o que se ajustou em consequencia.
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

const CAMARA_DE_CIMA = false // true: vista a pique e sem orbita, para ver a disposicao
const camara = criaCamara({ proporcao: 16 / 9, deCima: CAMARA_DE_CIMA })
const relogio = new THREE.Clock()
const PARAR_NO_T0 = false // true: tudo fica em t = 0, para comparar com a referencia
const DURACAO_VIDEO_S = 30 // f 000 a f 899, a 30 fps: ao chegar ao fim, recomeca
const INICIO_CAMARA_S = 12.05 // a orbita da camara: antes fica parada no inicio,
const DURACAO_CAMARA_S = 12 // e termina aos 24.05 s, onde fica parada ate ao fim
const FIM_CAMARA_S = INICIO_CAMARA_S + DURACAO_CAMARA_S
// Fases do movimento da luz, todas com o mesmo padrao: meia ida, idas
// completas e meia ida, ou seja, voltas inteiras (centro, minimo, centro,
// maximo, centro) de `periodo` segundos. Entre fases a luz fica no centro.
// A segunda ocupa o resto do video e tem uma volta, para acabar no centro.
const FASES_LUZ = [
  { inicio: 0, fim: 12, periodo: 6 }, // ate a camara comecar a mexer-se
  {
    inicio: FIM_CAMARA_S,
    fim: DURACAO_VIDEO_S,
    periodo: DURACAO_VIDEO_S - FIM_CAMARA_S, // uma volta so
  }, // depois de a camara parar
]

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
// sombras: desligadas por omissao. PCFShadowMap e o tipo por omissao:
// contornos mais definidos que os da PCFSoftShadowMap.
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
// palco: o canvas com o painel informativo por cima, para o painel informativo ficar no canto do canvas
// e nao no da janela (que tem barras pretas a volta)
const palco = document.createElement('div')
palco.id = 'palco'
const painelInformativo = criaPainelInformativo()
palco.append(renderer.domElement, painelInformativo)
document.body.appendChild(palco)
ajustaTamanho()

// Mapa de ambiente: so as pecas metalicas (o latao) o usam, para terem o que
// refletir. Nao acrescenta luz as pecas difusas nem ao chao.
cena.environment = new THREE.PMREMGenerator(renderer).fromScene(
  new RoomEnvironment(),
  0.04,
).texture
cena.environmentIntensity = 1

// montagem da cena
const luz = criaLuz()
cena.add(luz)
cena.add(criaPainel({ renderer }))

// tabuleiro
const LADO_CASA = 1 // uma casa do xadrez do chao = 1 unidade da cena
const LARGURA_TABULEIRO = 12.5 * LADO_CASA // em X
const PROFUNDIDADE_TABULEIRO = 19 * LADO_CASA // em Z
// Cantos entre os quais a luz anda (ver animacoes/luz.js): os do tabuleiro,
// recuados 20% para ela nao chegar a borda.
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
    cor: 0x4a3e33, // #5C4D3F escurecido 20%
    rugosidade: 0.75, // reflete um pouco
  }),
)

// monitor: moldura
const moldura = criaParalelepipedo({
  x: -10,
  y: 0, // base
  z: 0,
  largura: 0.3,
  altura: 5.95, // topo do ecra (5.7) mais 0.25 de moldura
  profundidade: 8.5, // a largura vista cai no eixo Z: 7.5 de ecra e 0.5 de moldura de cada lado
  cor: 0x2e2f33, // cinzento quase preto, sem sombreado (medido na referencia)
  recebeLuz: 0.4, // a moldura do monitor so aproveita parte da luz
})

// monitor: faixa do espetro de cor
const faixa = criaRetangulo({
  x: -9.7,
  y: 0.42, // base: o topo (1.15) fica 1.1 abaixo do ecra
  z: 0,
  largura: 7.5, // a mesma do ecra
  altura: 0.81,
  rotacaoYGraus: 90,
  textura: criaTexturaDegrade({
    cores: ['#e4541f', '#e89a20', '#c9c528', '#55cc2a'],
  }),
})

// monitor: ecra
// A textura fica numa constante porque o loop de render a anda de lado.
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

// O monitor nao projeta sombra no chao: na referencia nao ha, e estes solidos
// nascem sem sombras.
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
const ELEVACAO_RODAS = 0.1 // quanto todas as rodas estao acima de onde pousariam no tabuleiro
const ESPESSURA_RODAS_DENTADAS = 0.3 // espessura de cada roda dentada, no eixo Y
const COR_RODAS_DOURADAS = 0xd9a94c // a roda 1 e as duas compostas (24 e 16 dentes)
const COR_RODAS_PRATEADAS = 0xc4c6c7 // as rodas 2 e 5 e a roda de Genebra
// Base das rodas de baixo: o topo do tabuleiro, mais a elevacao. As de cima
// assentam em cima destas, a uma espessura de distancia.
const Y_RODAS_DENTADAS_DE_BAIXO = ALTURA_TABULEIRO + ELEVACAO_RODAS
const Y_RODAS_DENTADAS_DE_CIMA = ALTURA_TABULEIRO + ELEVACAO_RODAS

// Eixo de cada roda. Tanto a roda como o seu ponto de cor leem daqui,
// por isso nao e possivel deixar o ponto para tras ao mover a roda.
// O EIXO_COMPOSTO e partilhado pelas rodas de 24 e de 16.
const EIXO_RODA_1_X = -1.35
const EIXO_RODA_1_Z = 4.9
const EIXO_RODA_2_X = -3.6
const EIXO_RODA_2_Z = 1.6
const EIXO_COMPOSTO_X = -1.70
const EIXO_COMPOSTO_Z = -1.2
const EIXO_RODA_5_X = 2.6
const EIXO_RODA_5_Z = -3.2
// Genebra: eixo e altura. Ficam aqui em cima porque o pino do braco da roda 5
// desce ate a roda de Genebra, e precisa de saber onde ela esta.
// Posicao: a roda de Genebra de 4 ranhuras so engata bem se a distancia entre
// eixos for raio do pino x raiz(2), e se a linha entre os eixos for paralela
// a um dos eixos da cena: com a Genebra a 45 graus, as ranhuras ficam entao a
// meio caminho dessa linha e o pino entra nelas de topo. Fica atras da roda 5,
// do lado do -Z (a direita na imagem), com a orientacao que tinha em t = 0.
const RAIO_PINO_BRACO = 1.84
const DISTANCIA_GENEBRA = RAIO_PINO_BRACO * Math.SQRT2
const EIXO_GENEBRA_X = EIXO_RODA_5_X
const EIXO_GENEBRA_Z = EIXO_RODA_5_Z - DISTANCIA_GENEBRA
const ALTURA_EXTRA_GENEBRA = 0.4
// z da face de baixo da Genebra, a partir da base da roda 5 (o z local, que
// e o mesmo da barra do braco)
const Z_BASE_GENEBRA_NA_RODA_5 =
  Y_RODAS_DENTADAS_DE_CIMA +
  ESPESSURA_RODAS_DENTADAS +
  ALTURA_EXTRA_GENEBRA -
  Y_RODAS_DENTADAS_DE_BAIXO
const PINO_ABAIXO_DA_GENEBRA = 0.05 // quanto o pino passa da face de baixo
//roda ponto vermelho
const roda1 = criaRoda({
  x: EIXO_RODA_1_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS, // eixo da roda dentada de cima, acima do tabuleiro
  z: EIXO_RODA_1_Z,
  dentes: 20,
  rotacaoYGraus: 90, // fase da roda, em torno do eixo vertical
  raio: 2.6, // ligeiramente menor que a terceira roda (raio 2.978)
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: 0x98443e,
  bandeira: true, // haste preta com barra branca e vermelha ao lado da marca
})
cena.add(roda1)
// roda ponto azul
const roda2 = criaRoda({
  x: EIXO_RODA_2_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + 0.02, // um nadinha acima das outras do mesmo plano
  z: EIXO_RODA_2_Z,
  dentes: 12,
  rotacaoYGraus: -32, // fase da roda, em torno do eixo vertical
  raio: 1.69,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: 0x4474a7,
})
cena.add(roda2)
// roda de baixo, eixo abaixo do tabuleiro, roda de 24 dentes
const roda24 = criaRoda({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_COMPOSTO_Z,
  dentes: 24,
  rotacaoYGraus: 22, // fase da roda, em torno do eixo vertical
  raio: 2.978,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
})
cena.add(roda24)
// empilhada sobre a de 24: mesmo eixo, por isso rodam juntas
//roda ponto verde
const roda16 = criaRoda({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO + ESPESSURA_RODAS_DENTADAS, // assenta na face de cima da de 24
  z: EIXO_COMPOSTO_Z,
  dentes: 16,
  rotacaoYGraus: 30, // fase da roda, em torno do eixo vertical
  raio: 1.985,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  pontoCor: 0x447d3b,
})
cena.add(roda16)
// roda ponto rosa
const roda5 = criaRoda({
  x: EIXO_RODA_5_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_RODA_5_Z,
  dentes: 15,
  rotacaoYGraus: 183, // fase da roda, em torno do eixo vertical
  raio: 2.09,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: 0xb3569c,
  // Braco motor da roda de Genebra. Numa Genebra de 4 ranhuras o pino
  // gira a (distancia entre eixos) x sen(45), que da o mesmo valor que
  // o raio da propria Genebra: r = R = 1.6.
  // O angulo mede-se a partir da marca rosa, que esta no dente 0:
  // Esta roda tem 15 dentes, cada um vale 24 graus. O braco fica no
  // espaco entre dentes: o centro de um vale esta meio dente depois do
  // centro do dente anterior, a 1.5, 2.5, 3.5... dentes da marca. Usa-se o de
  // 2.5 dentes: em t = 0 a referencia tem o braco quase horizontal, para a
  // esquerda, e o de 1.5 apontava uns 20 graus mais para tras.
  braco: {
    raioPino: RAIO_PINO_BRACO,
    alturaFundoPino: Z_BASE_GENEBRA_NA_RODA_5 - PINO_ABAIXO_DA_GENEBRA,
    anguloGraus: (2.5 * 360) / 15,
  },
})
cena.add(roda5)

// Roda de Genebra: as ranhuras recebem o pino do braco motor da roda rosa.
// Fica a DISTANCIA_GENEBRA (~2.6) do eixo da rosa, o que o braco tem de respeitar.
const genebra = criaGenebra({
  x: EIXO_GENEBRA_X,
  // plano de cima: o braco assenta no topo da roda rosa, e o pino
  // so alcanca as ranhuras se a genebra estiver a essa altura
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + ALTURA_EXTRA_GENEBRA,
  z: EIXO_GENEBRA_Z,
  espessura: ESPESSURA_RODAS_DENTADAS,
  rotacaoYGraus: 45, // fase da roda, em torno do eixo vertical
  cor: COR_RODAS_PRATEADAS,
  pontoCor: 0xa37043, // laranja
})
cena.add(genebra)

// Pilar da roda de Genebra: e o eixo em torno do qual ela gira, e tambem
// o que a segura — por baixo dela so ha ar ate ao tabuleiro.
//
// Vai do tabuleiro ate a face de baixo da roda, sem sobressair: de cima
// fica tapado por ela, e so se ve de lado quando a camara roda.
const PILAR_GENEBRA_RAIO = 0.16 // maior que o furo da roda, para o tapar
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

// Desenha sempre num retangulo 16:9 — o maior que caiba na janela.
// Sobra fica preta a volta, como as barras de um filme. Assim o
// enquadramento da cena e identico em qualquer ecra ou janela.
function ajustaTamanho() {
  let largura = window.innerWidth
  let altura = largura / (16 / 9)

  if (altura > window.innerHeight) {
    // janela mais alta do que larga: manda a altura
    altura = window.innerHeight
    largura = altura * (16 / 9)
  }

  renderer.setSize(largura, altura)
  palco.style.fontSize = `${largura * 0.0125}px` // o painel informativo escala com o canvas
  // o aspect nao muda, por isso nao e preciso updateProjectionMatrix()
}

renderer.setAnimationLoop(() => {
  const tempo = PARAR_NO_T0 ? 0 : relogio.getElapsedTime() % DURACAO_VIDEO_S
  atualizaPainelInformativo({ painelInformativo, tempo })
  if (!CAMARA_DE_CIMA) {
    atualizaCamara({
      camara,
      progresso: Math.min(
        Math.max((tempo - INICIO_CAMARA_S) / DURACAO_CAMARA_S, 0),
        1,
      ),
    })
  }
  atualizaRodas({
    tempo,
    roda1,
    roda2,
    roda16,
    roda24,
    roda5,
  })
  atualizaBandeira({ roda: roda1 }) // depois das rodas: usa a rotacao da roda 1
  atualizaGenebra({ genebra, roda5 }) // depois das rodas: usa a rotacao da roda 5
  atualizaNuvens({ textura: texturaNuvens, tempo })
  atualizaLuz({
    luz,
    tempo,
    limites: LIMITES_LUZ,
    fases: FASES_LUZ,
  })
  renderer.render(cena, camara)
})

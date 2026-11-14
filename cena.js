/*
 * =============================================================================
 * E-folio A de Computacao Grafica — analisar e reproduzir uma cena
 * =============================================================================
 *
 * -----------------------------------------------------------------------------
 * 1. MEDICOES
 * -----------------------------------------------------------------------------
 * Formato: o que | valor | como obtido | confianca
 *
 * [POR PREENCHER — as linhas abaixo sao estimativas visuais, nao medicoes.
 *  Substituir por medicoes proprias, ou manter identificadas como estimativas.]
 *
 * Proporcao do monitor        | ~1.3 : 1 (largura/altura) | razao medida a olho
 *                             |   sobre a imagem de referencia | BAIXA, estimativa
 * Cores da faixa do espetro   | #e4541f #e89a20 #c9c528 #55cc2a | amostragem
 *                             |   visual da imagem de referencia | BAIXA, estimativa
 *
 * [POR MEDIR — quando as rodas dentadas existirem:]
 * Numero de dentes de cada roda   | ... | contagem sobre a imagem | ...
 * Razoes de transmissao           | ... | dentes_saida / dentes_entrada | ...
 * Velocidade angular de cada roda | ... graus/s | ... | ...
 * Periodo da roda de Genebra      | ... s | ... | ...
 * Periodo da luz                  | ... s | ... | ...
 *
 * -----------------------------------------------------------------------------
 * 2. O QUE FICOU POR EXPLICAR
 * -----------------------------------------------------------------------------
 * [POR PREENCHER — o que se observou na cena original e nao se conseguiu
 *  explicar ou reproduzir, e o que se tentou.]
 *
 * Por reproduzir ate agora: rodas dentadas, roda de Genebra e braco motor,
 * textura de nuvens do ecra, HUD de tempo, e os movimentos.
 *
 * Posicao da camara: a imagem de referencia foi tirada de um ponto de vista
 * que nao foi possivel determinar. As posicoes do monitor sao aproximadas
 * por esse motivo. Tentou-se estimar por projecao inversa dos cantos do
 * tabuleiro, sem resultado conclusivo.
 *
 * -----------------------------------------------------------------------------
 * 3. FERRAMENTAS
 * -----------------------------------------------------------------------------
 * three.js r160   — biblioteca de render 3D (WebGL). Versao fixa em 0.160.1
 *                    no package.json, sem intervalo, para nao derivar.
 * Vite 8           — servidor de desenvolvimento, recarga automatica.
 * Claude Code      — assistente (Anthropic). Usado para escrever e rever os
 *                    modulos de objetos/, explicar a API do three.js, e
 *                    calcular projeccoes de coordenadas.
 * Node             — scripts pontuais de calculo, usando Vector3.project() com
 *                    a mesma camara do projeto, para comparar tamanhos
 *                    aparentes e enquadramento.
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
import { criaCamara } from './objetos/camara.js'
import { criaLuz } from './objetos/luz.js'
import { criaPainel } from './objetos/painel.js'
import { criaParalelepipedo } from './objetos/paralelepipedo.js'
import { criaCilindro } from './objetos/cilindro.js'
import { criaEsfera } from './objetos/esfera.js'
import { criaEixos } from './objetos/eixos.js'
import { criaRetangulo } from './objetos/retangulo.js'
import { criaTexturaDegrade } from './objetos/degrade.js'
import { criaTexturaNuvens } from './objetos/nuvens.js'
import { criaRoda } from './objetos/roda.js'
import { criaGenebra } from './objetos/genebra.js'

const cena = new THREE.Scene()
cena.background = new THREE.Color(0x202030)

const camara = criaCamara({ proporcao: 16 / 9 })

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
// sombras: desligadas por omissao. PCFSoft suaviza os contornos.
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)
ajustaTamanho()

// montagem da cena
cena.add(criaLuz())
cena.add(criaPainel({ renderer }))

// tabuleiro
const LADO_CASA = 1 // uma casa do xadrez do chao = 1 unidade da cena
const ALTURA_TABULEIRO = 0.3
cena.add(
  criaParalelepipedo({
    x: 0,
    y: 0, // base
    z: 0,
    largura: 12.5 * LADO_CASA,
    altura: ALTURA_TABULEIRO,
    profundidade: 19 * LADO_CASA,
    cor: 0x6c5c4d,
  }),
)

// monitor: moldura
cena.add(
  criaParalelepipedo({
    x: -9.5,
    y: 0, // base
    z: -0.8,
    largura: 0.3,
    altura: 5,
    profundidade: 8.5, // a largura vista cai no eixo Z
    cor: 0x1a110a,
  }),
)

// monitor: faixa do espetro de cor
cena.add(
  criaRetangulo({
    x: -9.34,
    y: 0.4, // base
    z: -0.8,
    largura: 7,
    altura: 0.55,
    rotacaoYGraus: 90,
    textura: criaTexturaDegrade({
      cores: ['#e4541f', '#e89a20', '#c9c528', '#55cc2a'],
    }),
  }),
)

// monitor: ecra
cena.add(
  criaRetangulo({
    x: -9.34,
    y: 1.55, // base
    z: -0.8,
    largura: 7,
    altura: 3.1,
    rotacaoYGraus: 90,
    textura: criaTexturaNuvens({ cores: ['#d8c48a', '#2d6b9c'] }),
  }),
)

// pilares
for (const pilar of [
  { x: -6.5, z: 10 },
  { x: -4.5, z: -10.5 },
  { x: 2.4, z: -11.2 },
]) {
  cena.add(
    criaCilindro({
      x: pilar.x,
      y: 0, // base
      z: pilar.z,
      raio: 0.33,
      altura: 2.6,
    }),
  )
}

cena.add(criaEsfera({ x: 1.2, y: 0.1, z: 9.5, raio: 1.5 }))

// rodas dentadas
const ELEVACAO_RODAS = 0.1 // quanto todas as rodas estao acima de onde pousariam no tabuleiro
const ESPESSURA_RODAS_DENTADAS = 0.2 // espessura de cada roda dentada, no eixo Y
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
//roda ponto vermelho
cena.add(
  criaRoda({
    x: EIXO_RODA_1_X,
    y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS, // eixo da roda dentada de cima, acima do tabuleiro
    z: EIXO_RODA_1_Z,
    dentes: 20,
    rotacaoYGraus: 90, // fase da roda, em torno do eixo vertical
    raio: 2.6, // ligeiramente menor que a terceira roda (raio 2.978)
    cor: 0xdcb04a,
    espessura: ESPESSURA_RODAS_DENTADAS,
    pontoCor: 0x98443e,
  }),
)
// roda ponto azul
cena.add(
  criaRoda({
    x: EIXO_RODA_2_X,
    y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + 0.02, // um nadinha acima das outras do mesmo plano
    z: EIXO_RODA_2_Z,
    dentes: 12,
    rotacaoYGraus: -32, // fase da roda, em torno do eixo vertical
    raio: 1.69,
    cor: 0xbebebe,
    espessura: ESPESSURA_RODAS_DENTADAS,
    pontoCor: 0x4474a7,
  }),
)
// roda de baixo, eixo abaixo do tabuleiro, roda de 24 dentes
cena.add(
  criaRoda({
    x: EIXO_COMPOSTO_X,
    y: Y_RODAS_DENTADAS_DE_BAIXO,
    z: EIXO_COMPOSTO_Z,
    dentes: 24,
    rotacaoYGraus: 22, // fase da roda, em torno do eixo vertical
    raio: 2.978,
    cor: 0xdcb04a,
    espessura: ESPESSURA_RODAS_DENTADAS,
  }),
)
// empilhada sobre a de 24: mesmo eixo, por isso rodam juntas
//roda ponto verde
cena.add(
  criaRoda({
    x: EIXO_COMPOSTO_X,
    y: Y_RODAS_DENTADAS_DE_BAIXO + ESPESSURA_RODAS_DENTADAS, // assenta na face de cima da de 24
    z: EIXO_COMPOSTO_Z,
    dentes: 16,
    rotacaoYGraus: 30, // fase da roda, em torno do eixo vertical
    raio: 1.985,
    cor: 0xdcb04a,
    pontoCor: 0x447d3b,
  }),
)
// roda ponto rosa
cena.add(
  criaRoda({
    x: EIXO_RODA_5_X,
    y: Y_RODAS_DENTADAS_DE_BAIXO,
    z: EIXO_RODA_5_Z,
    dentes: 15,
    rotacaoYGraus: 183, // fase da roda, em torno do eixo vertical
    raio: 2.09,
    cor: 0xaeaeb2,
    espessura: ESPESSURA_RODAS_DENTADAS,
    pontoCor: 0xb3569c,
    // Braco motor da roda de Genebra. Numa Genebra de 4 ranhuras o pino
    // gira a (distancia entre eixos) x sen(45), que da o mesmo valor que
    // o raio da propria Genebra: r = R = 1.6.
    // O angulo mede-se a partir da marca rosa, que esta no dente 0:
    // Esta roda tem 15 dentes, cada um vale 24 graus. O braco fica no
    // espaco entre dentes: o centro de um vale esta meio dente depois do
    // centro do dente anterior, por isso 1.5 dentes a partir da marca e o
    // vale a seguir ao dente 1, o mais longe da bola. Negativo iria para o
    // outro lado da bola.
    braco: { raioPino: 1.6, anguloGraus: (1.5 * 360) / 15 },
  }),
)

// Roda de Genebra: as ranhuras recebem o pino do braco motor da roda rosa.
// Fica a 4 unidades do eixo da rosa — distancia que o braco tera de respeitar.
const EIXO_GENEBRA_X = 1.876
const EIXO_GENEBRA_Z = -5.7
// A Genebra fica um pouco acima do plano das rodas de cima: o pilar dela
// cresce o mesmo, porque vai do tabuleiro ate a sua base.
const ALTURA_EXTRA_GENEBRA = 0.3
cena.add(
  criaGenebra({
    x: EIXO_GENEBRA_X,
    // plano de cima: o braco assenta no topo da roda rosa, e o pino
    // so alcanca as ranhuras se a genebra estiver a essa altura
    y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + ALTURA_EXTRA_GENEBRA,
    z: EIXO_GENEBRA_Z,
    espessura: ESPESSURA_RODAS_DENTADAS,
    rotacaoYGraus: 45, // fase da roda, em torno do eixo vertical
    pontoCor: 0xa37043, // laranja
  }),
)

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
    cor: 0x1a1a1a, // preto
  }),
)

// referencia de coordenadas: X vermelho, Y verde, Z azul
cena.add(criaEixos({ tamanho: 12 }))

window.addEventListener('resize', ajustaTamanho)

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
  // o aspect nao muda, por isso nao e preciso updateProjectionMatrix()
}

renderer.setAnimationLoop(() => {
  renderer.render(cena, camara)
})

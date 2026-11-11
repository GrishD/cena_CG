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

// =============================================================================
// CONSTANTES
// Todas as distancias em unidades da cena. 1 unidade = 1 casa do xadrez do chao.
// =============================================================================

const FUNDO_COR = 0x202030

// --- tabuleiro ---
const TABULEIRO_LARGURA_U = 12.7
const TABULEIRO_PROFUNDIDADE_U = 19.5
const TABULEIRO_ESPESSURA_U = 0.3
const TABULEIRO_COR = 0x3d2a18

// --- monitor: moldura, ecra e faixa do espetro ---
// Dimensoes estimadas por medicao em pixeis sobre a imagem de referencia,
// usando a espessura do tabuleiro (0.3) como escala. Proporcao medida 1.49.
const MONITOR_X_U = -10
const MONITOR_ESPESSURA_U = 0.3
const MONITOR_ALTURA_U = 5
const MONITOR_LARGURA_U = 7.5 // vai no eixo Z: a moldura olha para +X
const MONITOR_BASE_Y_U = 0
const MONITOR_Y_U = MONITOR_BASE_Y_U + MONITOR_ALTURA_U / 2
const MONITOR_COR = 0x1a110a

// os paineis assentam na face +X da moldura, afastados o minimo para nao
// disputarem o mesmo pixel (z-fighting)
const FOLGA_ANTI_ZFIGHTING_U = 0.01
const PAINEL_X_U =
  MONITOR_X_U + MONITOR_ESPESSURA_U / 2 + FOLGA_ANTI_ZFIGHTING_U

// Na imagem, o ecra e a faixa alinham pelas mesmas arestas esquerda e direita:
// e uma borda de moldura uniforme, nao duas larguras diferentes.
const MONITOR_MARGEM_U = MONITOR_LARGURA_U * 0.06
const PAINEL_LARGURA_U = MONITOR_LARGURA_U - MONITOR_MARGEM_U * 2

const ECRA_ALTURA_U = MONITOR_ALTURA_U * 0.62
const ECRA_Y_U = MONITOR_Y_U + MONITOR_ALTURA_U * 0.12 // acima do centro da moldura
// [fundo, nuvem] — estimadas por amostragem visual da imagem de referencia
const ECRA_CORES = ['#d8c48a', '#2d6b9c']

const FAIXA_ALTURA_U = MONITOR_ALTURA_U * 0.11
const FAIXA_Y_U = MONITOR_Y_U - MONITOR_ALTURA_U * 0.41 // junto ao fundo da moldura
const FAIXA_CORES = ['#e4541f', '#e89a20', '#c9c528', '#55cc2a']

// --- pilares ---
// Medido na imagem: altura ~4x o diametro, altura ~2.6 unidades.
const PILAR_ALTURA_U = 2.6
const PILAR_RAIO_U = 0.33
const PILAR_Y_U = PILAR_ALTURA_U / 2 // centrado: assenta no chao
const PILAR_1 = { x: -6.5, z: 10.5 }
const PILAR_2 = { x: -3.5, z: -10.5 }
const PILAR_3 = { x: 4, z: -12.5 }

// --- esfera ---
const ESFERA_DIAMETRO_U = 2
// esta fora do tabuleiro, por isso assenta no chao: centro a um raio de altura
const ESFERA_POS = { x: 3.5, y: ESFERA_DIAMETRO_U / 2, z: 11 }

// --- rodas dentadas ---
const RODA_DENTES = 20
const RODA_RAIO_U = 3
const RODA_ESPESSURA_U = 0.4
const RODA_COR = 0xc9a227 // dourado
const RODA_1 = { x: -0.5, z: 6.5 }

// --- auxiliares de desenvolvimento ---
const EIXOS_TAMANHO_U = 12

// --- imagem ---
const PROPORCAO = 16 / 9 // fixa, como pedido no enunciado
const PIXEL_RATIO_MAX = 2 // teto da densidade de pixeis, por custo de render

// =============================================================================

const cena = new THREE.Scene()
cena.background = new THREE.Color(FUNDO_COR)

const camara = criaCamara({ proporcao: PROPORCAO })

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, PIXEL_RATIO_MAX))
// sombras: desligadas por omissao. PCFSoft suaviza os contornos.
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)
ajustaTamanho()

// montagem da cena
cena.add(criaLuz())
cena.add(criaPainel({ renderer }))

// tabuleiro
cena.add(
  criaParalelepipedo({
    x: 0,
    y: TABULEIRO_ESPESSURA_U / 2,
    z: 0,
    largura: TABULEIRO_LARGURA_U,
    altura: TABULEIRO_ESPESSURA_U,
    profundidade: TABULEIRO_PROFUNDIDADE_U,
    cor: TABULEIRO_COR,
  }),
)

// monitor: moldura
cena.add(
  criaParalelepipedo({
    x: MONITOR_X_U,
    y: MONITOR_Y_U,
    z: 1,
    largura: MONITOR_ESPESSURA_U,
    altura: MONITOR_ALTURA_U,
    profundidade: MONITOR_LARGURA_U, // a largura vista cai no eixo Z
    cor: MONITOR_COR,
  }),
)

// monitor: faixa do espetro de cor
cena.add(
  criaRetangulo({
    x: PAINEL_X_U,
    y: FAIXA_Y_U,
    z: 1,
    largura: PAINEL_LARGURA_U,
    altura: FAIXA_ALTURA_U,
    rotacaoY: Math.PI / 2,
    textura: criaTexturaDegrade({ cores: FAIXA_CORES }),
  }),
)

// monitor: ecra
cena.add(
  criaRetangulo({
    x: PAINEL_X_U,
    y: ECRA_Y_U,
    z: 1,
    largura: PAINEL_LARGURA_U,
    altura: ECRA_ALTURA_U,
    rotacaoY: Math.PI / 2,
    textura: criaTexturaNuvens({ cores: ECRA_CORES }),
  }),
)

// pilares
// pilares
for (const pilar of [PILAR_1, PILAR_2, PILAR_3]) {
  cena.add(
    criaCilindro({
      x: pilar.x,
      y: PILAR_Y_U,
      z: pilar.z,
      raio: PILAR_RAIO_U,
      altura: PILAR_ALTURA_U,
    }),
  )
}

cena.add(criaEsfera({ ...ESFERA_POS, diametro: ESFERA_DIAMETRO_U }))

// rodas dentadas
cena.add(
  criaRoda({
    x: RODA_1.x,
    y: TABULEIRO_ESPESSURA_U, // assente na superficie do tabuleiro
    z: RODA_1.z,
    dentes: RODA_DENTES,
    raio: RODA_RAIO_U,
    espessura: RODA_ESPESSURA_U,
    cor: RODA_COR,
  }),
)

// referencia de coordenadas: X vermelho, Y verde, Z azul
cena.add(criaEixos({ tamanho: EIXOS_TAMANHO_U }))

window.addEventListener('resize', ajustaTamanho)

// Desenha sempre num retangulo 16:9 — o maior que caiba na janela.
// Sobra fica preta a volta, como as barras de um filme. Assim o
// enquadramento da cena e identico em qualquer ecra ou janela.
function ajustaTamanho() {
  let largura = window.innerWidth
  let altura = largura / PROPORCAO

  if (altura > window.innerHeight) {
    // janela mais alta do que larga: manda a altura
    altura = window.innerHeight
    largura = altura * PROPORCAO
  }

  renderer.setSize(largura, altura)
  // o aspect nao muda, por isso nao e preciso updateProjectionMatrix()
}

renderer.setAnimationLoop(() => {
  renderer.render(cena, camara)
})

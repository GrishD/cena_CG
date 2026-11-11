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
const MONITOR_X_U = -9
const MONITOR_ESPESSURA_U = 0.3
const MONITOR_ALTURA_U = 10
const MONITOR_PROFUNDIDADE_U = 8.3
const MONITOR_COR = 0x1a110a

// os paineis assentam na face +X da moldura, afastados o minimo para nao
// disputarem o mesmo pixel (z-fighting)
const FOLGA_ANTI_ZFIGHTING_U = 0.01
const PAINEL_X_U =
  MONITOR_X_U + MONITOR_ESPESSURA_U / 2 + FOLGA_ANTI_ZFIGHTING_U

const ECRA_Y_U = 3.4
const ECRA_LARGURA_U = 7
const ECRA_ALTURA_U = 3
// [fundo, nuvem] — estimadas por amostragem visual da imagem de referencia
const ECRA_CORES = ['#d8c48a', '#2d6b9c']

const FAIXA_Y_U = 0.7
const FAIXA_LARGURA_U = 7
const FAIXA_ALTURA_U = 0.8
const FAIXA_CORES = ['#e4541f', '#e89a20', '#c9c528', '#55cc2a']

// --- pilares ---
const PILAR_1 = { x: -6.5, z: 10.5 }
const PILAR_2 = { x: -3.5, z: -10.5 }
const PILAR_3 = { x: 4, z: -12, raio: 0.6, altura: 4 }

// --- esfera ---
const ESFERA_POS = { x: 3.5, y: 2, z: 11 }

// --- auxiliares de desenvolvimento ---
const EIXOS_TAMANHO_U = 12

// =============================================================================

const cena = new THREE.Scene()
cena.background = new THREE.Color(FUNDO_COR)

const camara = criaCamara()

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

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
    y: 0,
    z: 0,
    largura: MONITOR_ESPESSURA_U,
    altura: MONITOR_ALTURA_U,
    profundidade: MONITOR_PROFUNDIDADE_U,
    cor: MONITOR_COR,
  }),
)

// monitor: faixa do espetro de cor
cena.add(
  criaRetangulo({
    x: PAINEL_X_U,
    y: FAIXA_Y_U,
    z: 0,
    largura: FAIXA_LARGURA_U,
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
    z: 0,
    largura: ECRA_LARGURA_U,
    altura: ECRA_ALTURA_U,
    rotacaoY: Math.PI / 2,
    textura: criaTexturaNuvens({ cores: ECRA_CORES }),
  }),
)

// pilares
cena.add(criaCilindro(PILAR_1))
cena.add(criaCilindro(PILAR_2))
cena.add(criaCilindro(PILAR_3))

cena.add(criaEsfera(ESFERA_POS))

// referencia de coordenadas: X vermelho, Y verde, Z azul
cena.add(criaEixos({ tamanho: EIXOS_TAMANHO_U }))

window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight
  camara.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  renderer.render(cena, camara)
})

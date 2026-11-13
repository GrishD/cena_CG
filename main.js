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
const alturaTabuleiro = 0.3
cena.add(
  criaParalelepipedo({
    x: 0,
    y: 0, // base
    z: 0,
    largura: 12.6,
    altura: alturaTabuleiro,
    profundidade: 19.3,
    cor: 0x3d2a18,
  }),
)

// monitor: moldura
cena.add(
  criaParalelepipedo({
    x: -10,
    y: 0, // base
    z: 1,
    largura: 0.3,
    altura: 5,
    profundidade: 7.5, // a largura vista cai no eixo Z
    cor: 0x1a110a,
  }),
)

// monitor: faixa do espetro de cor
cena.add(
  criaRetangulo({
    x: -9.84,
    y: 0.175, // base
    z: 1,
    largura: 6.6,
    altura: 0.55,
    rotacaoY: Math.PI / 2,
    textura: criaTexturaDegrade({
      cores: ['#e4541f', '#e89a20', '#c9c528', '#55cc2a'],
    }),
  }),
)

// monitor: ecra
cena.add(
  criaRetangulo({
    x: -9.84,
    y: 1.55, // base
    z: 1,
    largura: 6.6,
    altura: 3.1,
    rotacaoY: Math.PI / 2,
    textura: criaTexturaNuvens({ cores: ['#d8c48a', '#2d6b9c'] }),
  }),
)

// pilares
for (const pilar of [
  { x: -6.5, z: 10.5 },
  { x: -3.5, z: -10.5 },
  { x: 4, z: -12.5 },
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

cena.add(criaEsfera({ x: 2.5, y: 0, z: 9.5, diametro: 2 }))

// rodas dentadas
const yRodasDentadasDeCima = 0.3 // eixo das rodas dentadas, acima do tabuleiro
const espessuraRodasDentadas = 0.3 // espessura de cada roda dentada, no eixo Y
const yRodasDentadasDeBaixo = espessuraRodasDentadas / 2 + alturaTabuleiro / 2 // eixo da roda dentada de baixo, abaixo do tabuleiro
//roda ponto vermelho
cena.add(
  criaRoda({
    x: -0.5,
    y: yRodasDentadasDeCima + espessuraRodasDentadas, // eixo da roda dentada de cima, acima do tabuleiro
    z: 6,
    dentes: 20,
    raio: 2.5,
    cor: 0xc9a227,
    espessura: espessuraRodasDentadas,
  }),
)
// roda ponto azul
cena.add(
  criaRoda({
    x: -2.632,
    y: yRodasDentadasDeCima + espessuraRodasDentadas, // eixo da roda dentada de cima, acima do tabuleiro
    z: 3.034,
    dentes: 12,
    raio: 1.5,
    cor: 0xb8b8bc,
    espessura: espessuraRodasDentadas,
  }),
)
// Eixo partilhado pelas rodas de 24 e de 16: as duas leem daqui, por isso
// nao e possivel desalinha-las por engano.
const eixoComposto = { x: -0.221, z: 0.315 }

// roda de baixo, eixo abaixo do tabuleiro, roda de 24 dentes
cena.add(
  criaRoda({
    x: eixoComposto.x,
    y: yRodasDentadasDeBaixo,
    z: eixoComposto.z,
    dentes: 24,
    raio: 3, // mesmo modulo das outras: 0.125 por dente
    cor: 0xc9a227,
    espessura: espessuraRodasDentadas,
  }),
)
// empilhada sobre a de 24: mesmo eixo, por isso rodam juntas
//roda ponto verde
cena.add(
  criaRoda({
    x: eixoComposto.x,
    y: yRodasDentadasDeCima + yRodasDentadasDeBaixo,  // 0.3 + 0.25: assenta na face de cima da de 24
    z: eixoComposto.z,
    dentes: 16,
    raio: 2,
    cor: 0xc9a227,
  }),
)
// roda ponto rosa
cena.add(
  criaRoda({
    x: 3,
    y: yRodasDentadasDeBaixo,
    z: -2.35,
    dentes: 16,
    raio: 2, // mesmo modulo das outras: 0.15 por dente
    cor: 0xb8b8bc,
    espessura: espessuraRodasDentadas,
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

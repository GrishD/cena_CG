import * as THREE from 'three'
import { calculaRaioRoda } from './roda.js'

// O disco e um pouco menor que a roda dentada que o aciona, para os
// dentes dela nao roçarem a periferia. Derivado, nao escrito a mao.
const DENTES_DA_RODA_MOTORA = 16
const FRACAO_DA_RODA = 0.8

const RANHURAS = 4 // ranhuras radiais, a 90 graus
const FRACAO_LARGURA = 0.16 // largura da ranhura, em fracao do raio
const FRACAO_FUNDO = 0.414 // onde a ranhura acaba: ate onde o pino consegue descer
const FRACAO_FURO = 0.08 // furo do eixo

// Ponto de marca: filho da roda, por isso acompanha-a ao mover e ao girar.
// A 45 graus para cair entre duas ranhuras, nao dentro de uma.
const PONTO_ESPESSURA = 0.06
const PONTO_FRACAO_RAIO = 0.7
const PONTO_ANGULO = Math.PI / 4

const BRILHO_COR = 0x1e1e1e // mate, como as rodas dentadas
const BRILHO = 8

// Roda de Genebra: disco com ranhuras radiais abertas na periferia.
// Um pino do braco motor entra numa ranhura, roda o disco um quarto de
// volta e sai — e o que transforma rotacao continua em passos.
export function criaGenebra({
  x,
  y,
  z,
  raio = calculaRaioRoda({ dentes: DENTES_DA_RODA_MOTORA }) * FRACAO_DA_RODA,
  espessura = 0.3,
  cor = 0xc0c0c0,
  pontoCor,
}) {
  const genebra = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilGenebra({ raio }), {
      depth: espessura,
      bevelEnabled: false,
    }),
    new THREE.MeshPhongMaterial({
      color: cor,
      specular: BRILHO_COR,
      shininess: BRILHO,
    }),
  )

  genebra.rotation.x = -Math.PI / 2 // deitar: a espessura cresce em Y
  genebra.position.set(x, y, z)
  genebra.castShadow = true
  genebra.receiveShadow = true

  if (pontoCor !== undefined) {
    genebra.add(criaPonto({ raio, espessura, cor: pontoCor }))
  }

  return genebra
}

// Raio do furo do eixo. Serve de bitola para o ponto de cor.
export function calculaRaioFuroGenebra({ raio }) {
  return raio * FRACAO_FURO
}

// No referencial da roda o plano e o XY e a espessura cresce em Z: o
// cilindro leva rotacao em X para o eixo dele ficar em Z.
function criaPonto({ raio, espessura, cor }) {
  const raioPonto = raio * FRACAO_FURO
  const ponto = new THREE.Mesh(
    new THREE.CylinderGeometry(raioPonto, raioPonto, PONTO_ESPESSURA, 16),
    new THREE.MeshPhongMaterial({ color: cor, specular: BRILHO_COR, shininess: BRILHO }),
  )
  ponto.rotation.x = Math.PI / 2
  ponto.position.set(
    Math.cos(PONTO_ANGULO) * raio * PONTO_FRACAO_RAIO,
    Math.sin(PONTO_ANGULO) * raio * PONTO_FRACAO_RAIO,
    espessura + PONTO_ESPESSURA / 2,
  )
  ponto.castShadow = true
  return ponto
}

// Contorno fechado: arco da periferia, mergulho numa ranhura, arco, etc.
// As paredes da ranhura sao paralelas ao raio, afastadas meia largura.
function desenhaPerfilGenebra({ raio }) {
  const perfil = new THREE.Shape()
  const passo = (Math.PI * 2) / RANHURAS
  const meiaLargura = (raio * FRACAO_LARGURA) / 2
  const raioFundo = raio * FRACAO_FUNDO

  // angulos a que as paredes cortam a periferia e o fundo
  const naPeriferia = Math.asin(meiaLargura / raio)
  const noFundo = Math.atan(meiaLargura / raioFundo)
  const raioCanto = Math.hypot(raioFundo, meiaLargura)

  for (let i = 0; i < RANHURAS; i++) {
    const centro = i * passo
    // periferia, desde a saida da ranhura anterior ate a entrada desta
    perfil.absarc(0, 0, raio, centro - passo + naPeriferia, centro - naPeriferia, false)
    // desce por uma parede, atravessa o fundo, e o arco seguinte sobe pela outra
    juntaPonto({ perfil, raio: raioCanto, angulo: centro - noFundo })
    juntaPonto({ perfil, raio: raioCanto, angulo: centro + noFundo })
  }
  perfil.closePath()

  // furo do eixo, em sentido contrario para o three o ler como buraco
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

function juntaPonto({ perfil, raio, angulo }) {
  perfil.lineTo(Math.cos(angulo) * raio, Math.sin(angulo) * raio)
}

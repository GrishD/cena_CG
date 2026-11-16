import * as THREE from 'three'
import {
  ACO_METALICO,
  ACO_RUGOSIDADE,
  COR_RODAS_PRATEADAS,
  ESPESSURA_RODAS_DENTADAS,
  GENEBRA_RAIO,
  GENEBRA_RANHURAS,
  MARCA_ESPESSURA,
  MARCA_FRACAO_LUZ,
  MARCA_RAIO,
  RODA_FRACAO_EMISSIVA,
} from '../cena.js'

const GENEBRA_FRACAO_LARGURA = 0.16 // largura da ranhura, em fração do raio
const GENEBRA_FRACAO_FUNDO = 0.414 // onde a ranhura acaba: até onde o pino consegue descer
const GENEBRA_FRACAO_FURO = 0.08 // furo do eixo
// ponto de marca, filho da roda; a 45 graus, entre duas ranhuras
const GENEBRA_PONTO_FRACAO_RAIO = 0.7
const GENEBRA_PONTO_ANGULO_GRAUS = 45

/*
 * roda de genebra: disco com ranhuras radiais. o pino do braço motor entra numa, roda o disco um
 * quarto de volta e sai.
 */
export function criaRodaDeGenebra({
  x,
  y,
  z,
  pontoCor,
  rotacaoYGraus,
}) {
  const raio = GENEBRA_RAIO
  const espessura = ESPESSURA_RODAS_DENTADAS
  const genebra = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilRodaDeGenebra({ raio }), {
      depth: espessura,
      bevelEnabled: false,
    }),
    // a extrusão tem dois grupos: as faces de cima e de baixo, e as paredes
    [
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(COR_RODAS_PRATEADAS).multiplyScalar(1 - RODA_FRACAO_EMISSIVA),
        emissive: new THREE.Color(COR_RODAS_PRATEADAS).multiplyScalar(RODA_FRACAO_EMISSIVA),
        metalness: ACO_METALICO,
        roughness: ACO_RUGOSIDADE,
      }),
      new THREE.MeshStandardMaterial({
        color: COR_RODAS_PRATEADAS,
        metalness: ACO_METALICO,
        roughness: ACO_RUGOSIDADE,
      }),
    ],
  )

  // o que fica vertical depois de deitar; a ordem xyz aplica o z primeiro
  genebra.rotation.x = -Math.PI / 2
  genebra.rotation.z = (rotacaoYGraus * Math.PI) / 180 // o three usa radianos
  genebra.position.set(x, y, z)
  genebra.userData = { raio, fase: genebra.rotation.z } // para a animação

  if (pontoCor !== undefined) {
    genebra.add(criaPontoRodaDeGenebra({ raio, espessura, cor: pontoCor }))
  }

  return genebra
}

// no referencial da roda a espessura cresce em z: o cilindro roda em x
function criaPontoRodaDeGenebra({ raio, espessura, cor }) {
  const ponto = new THREE.Mesh(
    new THREE.CylinderGeometry(MARCA_RAIO, MARCA_RAIO, MARCA_ESPESSURA, 16),
    new THREE.MeshLambertMaterial({
      color: new THREE.Color(cor).multiplyScalar(MARCA_FRACAO_LUZ),
      emissive: new THREE.Color(cor).multiplyScalar(1 - MARCA_FRACAO_LUZ),
    }),
  )
  const anguloPonto = (GENEBRA_PONTO_ANGULO_GRAUS * Math.PI) / 180 // o three usa radianos
  ponto.rotation.x = Math.PI / 2
  ponto.position.set(
    Math.cos(anguloPonto) * raio * GENEBRA_PONTO_FRACAO_RAIO,
    Math.sin(anguloPonto) * raio * GENEBRA_PONTO_FRACAO_RAIO,
    espessura + MARCA_ESPESSURA / 2,
  )
  return ponto
}

// contorno fechado: arco da periferia, mergulho numa ranhura, arco, etc.
function desenhaPerfilRodaDeGenebra({ raio }) {
  const perfil = new THREE.Shape()
  const passo = (Math.PI * 2) / GENEBRA_RANHURAS
  const meiaLargura = (raio * GENEBRA_FRACAO_LARGURA) / 2
  const raioFundo = raio * GENEBRA_FRACAO_FUNDO

  // ângulos a que as paredes cortam a periferia e o fundo
  const naPeriferia = Math.asin(meiaLargura / raio)
  const noFundo = Math.atan(meiaLargura / raioFundo)
  const raioCanto = Math.hypot(raioFundo, meiaLargura)

  for (let i = 0; i < GENEBRA_RANHURAS; i++) {
    const centro = i * passo
    // periferia, desde a saida da ranhura anterior até a entrada desta
    perfil.absarc(0, 0, raio, centro - passo + naPeriferia, centro - naPeriferia, false)
    // desce por uma parede, atravessa o fundo, e o arco seguinte sobe pela outra
    juntaPontoRodaDeGenebra({ perfil, raio: raioCanto, angulo: centro - noFundo })
    juntaPontoRodaDeGenebra({ perfil, raio: raioCanto, angulo: centro + noFundo })
  }
  perfil.closePath()

  // furo do eixo, em sentido contrário para o three o ler como buraco
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * GENEBRA_FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

function juntaPontoRodaDeGenebra({ perfil, raio, angulo }) {
  perfil.lineTo(Math.cos(angulo) * raio, Math.sin(angulo) * raio)
}

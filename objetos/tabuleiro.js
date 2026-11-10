import * as THREE from 'three'

const LARGURA = 12.7
const PROFUNDIDADE = 19.5
const ESPESSURA = 0.3

export function criaTabuleiro() {
  const tabuleiro = new THREE.Mesh(
    new THREE.BoxGeometry(LARGURA, ESPESSURA, PROFUNDIDADE),
    new THREE.MeshBasicMaterial({ color: 0x8b5e34 })
  )
  tabuleiro.position.y = ESPESSURA / 2 // assente por cima do chao
  return tabuleiro
}

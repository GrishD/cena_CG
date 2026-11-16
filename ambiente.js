import * as THREE from 'three'

/*
 * mapa de ambiente para os metais terem o que refletir: uma sala cinzenta com
 * painéis luminosos, fotografada para um cubo com o PMREMGenerator. só conta
 * para as peças standard (latão, aço, tabuleiro).
 */
const SALA_TAMANHO = 20
const SALA_COR_PAREDES = 0x808088
const SALA_BRILHO_PAINEIS = 5 // acima de 1: o cubo guarda valores altos

export function criaAmbiente({ renderer }) {
  const sala = new THREE.Scene()

  const paredes = new THREE.Mesh(
    new THREE.BoxGeometry(SALA_TAMANHO, SALA_TAMANHO, SALA_TAMANHO),
    new THREE.MeshBasicMaterial({ color: SALA_COR_PAREDES, side: THREE.BackSide }),
  )
  sala.add(paredes)

  const luminoso = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1, 1, 1).multiplyScalar(SALA_BRILHO_PAINEIS),
    side: THREE.DoubleSide,
  })
  // x, y, z, largura, altura, rotação em x, rotação em y (um painel no teto e dois de lado)
  for (const [x, y, z, l, a, rx, ry] of [
    [0, 9.8, 0, 8, 8, Math.PI / 2, 0],
    [-9.8, 3, 0, 6, 6, 0, Math.PI / 2],
    [9.8, 3, -4, 6, 6, 0, -Math.PI / 2],
  ]) {
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(l, a), luminoso)
    painel.position.set(x, y, z)
    painel.rotation.set(rx, ry, 0)
    sala.add(painel)
  }

  return new THREE.PMREMGenerator(renderer).fromScene(sala, 0.04).texture
}

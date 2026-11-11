import * as THREE from 'three'

export function criaParalelepipedo({
  x,
  z,
  largura,
  altura,
  profundidade
}) {
  const paralelepipedo = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, profundidade),
    new THREE.MeshBasicMaterial({ color: 0x3d2a18 })
  )
  paralelepipedo.position.set(x, altura / 2, z) // assente por cima do chao
  return paralelepipedo
}
